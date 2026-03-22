export interface DiffItem {
  path: string;
  value?: any;
}

export interface ChangedItem {
  path: string;
  oldValue: any;
  newValue: any;
}

export interface DiffResult {
  added: DiffItem[];
  removed: DiffItem[];
  changed: ChangedItem[];
}

export function diffJson(a: any, b: any, opts: { strict?: boolean } = {}): DiffResult {
  const { strict = false } = opts;
  const added: DiffItem[] = [];
  const removed: DiffItem[] = [];
  const changed: ChangedItem[] = [];

  function compare(path: string, valA: any, valB: any): void {
    if (valA === valB) return;
    if (strict) {
      if (Number.isNaN(valA) && Number.isNaN(valB)) return;
      if (valA === 0 && valB === -0) return;
    }

    if (valA === null || valB === null) {
      changed.push({ path, oldValue: valA, newValue: valB });
      return;
    }

    const typeA = typeof valA;
    const typeB = typeof valB;

    if (typeA !== typeB) {
      changed.push({ path, oldValue: valA, newValue: valB });
      return;
    }

    if (Array.isArray(valA) && Array.isArray(valB)) {
      const maxLen = Math.max(valA.length, valB.length);
      for (let i = 0; i < maxLen; i++) {
        if (i >= valA.length) {
          added.push({ path: `${path}[${i}]`, value: valB[i] });
        } else if (i >= valB.length) {
          removed.push({ path: `${path}[${i}]`, value: valA[i] });
        } else {
          compare(`${path}[${i}]`, valA[i], valB[i]);
        }
      }
      return;
    }

    if (typeA === 'object' && !Array.isArray(valA) && !Array.isArray(valB)) {
      const allKeys = new Set([...Object.keys(valA ?? {}), ...Object.keys(valB ?? {})]);
      for (const key of allKeys) {
        const newPath = path ? `${path}.${key}` : key;
        if (!(key in valA)) {
          added.push({ path: newPath, value: valB[key] });
        } else if (!(key in valB)) {
          removed.push({ path: newPath, value: valA[key] });
        } else {
          compare(newPath, valA[key], valB[key]);
        }
      }
      return;
    }

    changed.push({ path, oldValue: valA, newValue: valB });
  }

  compare('', a, b);
  return { added, removed, changed };
}
