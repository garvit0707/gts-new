export const useAwbCreationGuard = () => {
  const STORAGE_KEY = 'awbTimestamps';
  const EXPIRY_MS = (parseInt(process.env.AWB_CREATION_COOLDOWN_MINUTES || '30') * 60 * 1000);

  const getRecordMap = () => {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      console.warn('Failed to read AWB timestamps from sessionStorage:', e);
      return {};
    }
  };

  const saveRecordMap = (map: Record<string, number>) => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(map));
    } catch (e) {
      console.warn('Failed to save AWB timestamps to sessionStorage:', e);
    }
  };

  const cleanupExpired = (map: Record<string, number>) => {
    const now = Date.now();
    for (const uid in map) {
      if (now - map[uid] >= EXPIRY_MS) {
        delete map[uid];
      }
    }
  };

  const canCreateAwb = (uid: string) => {
    const records = getRecordMap();
    cleanupExpired(records);
    saveRecordMap(records);

    if (records[uid]) {
      const lastTime = records[uid];
      const elapsed = Date.now() - lastTime;
      if (elapsed < EXPIRY_MS) {
        const remainingMinutes = Math.ceil((EXPIRY_MS - elapsed) / 60000);
        return {
          allowed: false,
          remainingMinutes,
          message: `AWB for UID ${uid} was created recently. Please wait ${remainingMinutes} minute${remainingMinutes > 1 ? 's' : ''} before creating another.`
        };
      }
    }
    return { allowed: true };
  };

  const recordAwb = (uid: string) => {
    const records = getRecordMap();
    cleanupExpired(records);
    records[uid] = Date.now();
    saveRecordMap(records);
  };

  const clearForUid = (uid: string) => {
    const records = getRecordMap();
    delete records[uid];
    saveRecordMap(records);
  };

  return { canCreateAwb, recordAwb, clearForUid };
};
