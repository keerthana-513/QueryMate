// history and favourites stay in this browser only (no login yet)
export function load(key: string): string[] {
  try {
    const list = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function save(key: string, list: string[]) {
  try {
    localStorage.setItem(key, JSON.stringify(list));
  } catch {
    // storage full or blocked: the app still works
  }
}

// star / unstar a question
export function toggle(list: string[], item: string) {
  return list.includes(item) ? list.filter((q) => q !== item) : [item, ...list];
}
