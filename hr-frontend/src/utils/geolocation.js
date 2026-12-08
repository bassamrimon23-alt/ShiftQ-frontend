import { makeAppError } from '../api/errors';

// بترجّع { lat, lng, accuracy } أو ترمي AppError
// ملحوظة: الـ Backend هو اللي بيقرر لو الـ accuracy ضعيفة (LOW_ACCURACY)
export function getCurrentLocation({ timeout = 15000 } = {}) {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(makeAppError('GPS_UNSUPPORTED'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        resolve({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
        }),
      (err) => {
        const code = err.code === 1 ? 'GPS_DENIED' : err.code === 3 ? 'GPS_TIMEOUT' : 'GPS_UNAVAILABLE';
        reject(makeAppError(code));
      },
      { enableHighAccuracy: true, timeout, maximumAge: 0 }
    );
  });
}
