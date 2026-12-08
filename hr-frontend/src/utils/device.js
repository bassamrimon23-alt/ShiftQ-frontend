// deviceId ثابت للجهاز ده، بيتولد مرة واحدة ويتخزن محليًا
const KEY = 'device_id';

export function getDeviceId() {
  let id = localStorage.getItem(KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(KEY, id);
  }
  return id;
}
