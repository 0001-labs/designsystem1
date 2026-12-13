const preferences = new Map<string, string>();
Object.defineProperty(window, 'localStorage', {
  value: {
    get length() { return preferences.size; },
    key: (index: number) => [...preferences.keys()][index] ?? null,
    getItem: (key: string) => preferences.get(String(key)) ?? null,
    setItem: (key: string, value: string) => { preferences.set(String(key), String(value)); },
    removeItem: (key: string) => { preferences.delete(String(key)); },
    clear: () => { preferences.clear(); },
  } satisfies Storage,
});
window.DS_ONE_I18N = { autoLoad: false, persist: false };
