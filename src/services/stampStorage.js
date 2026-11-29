const STORAGE_KEY = 'detox_port_stamps_v1';

export const stampStorage = {
  getAll: () => {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (!data) return [];
      const parsed = JSON.parse(data);
      return Array.isArray(parsed) ? parsed.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)) : [];
    } catch {
      return [];
    }
  },

  add: (item) => {
    const prev = stampStorage.getAll();
    const newRecord = {
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      placeName: item.placeName || '미지정 장소',
      targetMinutes: Number(item.targetMinutes) || 0,
      todo: item.todo || '자유 집중',
      focusRate: Number(item.focusRate) || 0,
      isSuccess: Number(item.focusRate) >= 60,
      reflectionText: item.reflectionText || '',
      createdAt: new Date().toISOString()
    };
    const updated = [newRecord, ...prev];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return newRecord;
  },

  remove: (id) => {
    const prev = stampStorage.getAll();
    const updated = prev.filter((item) => item.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return updated;
  },

  getStats: () => {
    const all = stampStorage.getAll();
    const successCount = all.filter((s) => s.isSuccess).length;
    return {
      total: all.length,
      success: successCount
    };
  }
};