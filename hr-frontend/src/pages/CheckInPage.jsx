import { useState } from 'react';
import { Link } from 'react-router-dom';
import { attendanceService } from '../api/attendanceService';
import { makeAppError, toAppError } from '../api/errors';
import { getCurrentLocation } from '../utils/geolocation';
import { getDeviceId } from '../utils/device';
import ErrorBanner from '../components/ErrorBanner.jsx';

// خطوات الـ Wizard (نفس الـ Flow في الدوكيومنت)
const STEPS = [
  { key: 'device', label: 'Device verification' },
  { key: 'gps', label: 'Get GPS location' },
  { key: 'geofence', label: 'Location check' },
  { key: 'qr', label: 'Scan QR' },
  { key: 'submit', label: 'Submit' },
];

// الصفحة بتخدم Check-in و Check-out: <CheckInPage mode="in" /> أو mode="out"
export default function CheckInPage({ mode }) {
  const isIn = mode === 'in';
  const [step, setStep] = useState('start'); // start | device | gps | geofence | qr | submit | result
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [location, setLocation] = useState(null);
  const [qr, setQr] = useState('');
  const [result, setResult] = useState(null);

  // الخطوات 1-3: جهاز ← GPS ← geofence
  async function startVerification() {
    setError(null);
    setLoading(true);
    try {
      setStep('device');
      await attendanceService.verifyDevice(getDeviceId());

      setStep('gps');
      const loc = await getCurrentLocation();
      setLocation(loc);

      setStep('geofence');
      await attendanceService.validateLocation(loc);

      setStep('qr');
    } catch (e) {
      setError(toAppError(e)); // الـ step بيفضل واقف عند الخطوة اللي فشلت
    } finally {
      setLoading(false);
    }
  }

  // الخطوات 4-5: QR ← Submit
  async function submit() {
    setError(null);
    if (!qr.trim()) {
      setError(makeAppError('VALIDATION_ERROR', { message: 'Please enter the QR code.' }));
      return;
    }
    setLoading(true);
    try {
      setStep('submit');
      await attendanceService.validateQr(qr.trim());
      const payload = { deviceId: getDeviceId(), location, qrToken: qr.trim() };
      const record = isIn ? await attendanceService.checkIn(payload) : await attendanceService.checkOut(payload);
      setResult(record);
      setStep('result');
    } catch (e) {
      setError(toAppError(e));
      setStep('qr'); // نرجّع لخطوة الـ QR عشان يجرب تاني
    } finally {
      setLoading(false);
    }
  }

  const stepIndex = STEPS.findIndex((s) => s.key === step);
  const failedInVerification = error && ['device', 'gps', 'geofence'].includes(step);

  return (
    <div className="card">
      <h1>{isIn ? 'Check-in' : 'Check-out'}</h1>

      {step !== 'result' && step !== 'start' && (
        <ul className="steps">
          {STEPS.map((s, i) => (
            <li key={s.key} className={i < stepIndex ? 'done' : i === stepIndex ? 'current' : ''}>
              {s.label}
            </li>
          ))}
        </ul>
      )}

      {step === 'start' && (
        <>
          <p className="muted">We'll verify your device and location, then you'll scan the QR code.</p>
          <button onClick={startVerification} disabled={loading}>Start</button>
        </>
      )}

      {step === 'qr' && (
        <>
          <label htmlFor="qr">QR code</label>
          {/* لسه: هنستبدلها بسكانر الكاميرا. للتجربة في الـ Mock: اكتب أي حاجة، أو EXPIRED / INVALID */}
          <input id="qr" value={qr} onChange={(e) => setQr(e.target.value)} placeholder="Paste / type QR code" />
          <button onClick={submit} disabled={loading}>
            {loading ? 'Submitting...' : isIn ? 'Confirm check-in' : 'Confirm check-out'}
          </button>
        </>
      )}

      {step === 'submit' && <p className="muted">Submitting...</p>}

      {step === 'result' && result && (
        <>
          <p>
            {isIn ? 'Checked in' : 'Checked out'} successfully ✓{' '}
            <span className={`badge ${result.status}`}>{result.status}</span>
          </p>
          <p className="muted">
            In: {result.checkInTime ? new Date(result.checkInTime).toLocaleTimeString() : '—'}
            {!isIn && (
              <>
                {' '}· Out: {new Date(result.checkOutTime).toLocaleTimeString()}
                {' '}· Worked: {result.workingDurationMinutes} min
              </>
            )}
          </p>
        </>
      )}

      <ErrorBanner error={error} onRetry={failedInVerification ? startVerification : undefined} />

      <div className="row">
        <Link to="/"><button className="secondary">Back to dashboard</button></Link>
      </div>
    </div>
  );
}
