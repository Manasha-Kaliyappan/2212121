const KEY = "shortlinks_v1";
export function loadAll() {
const raw = localStorage.getItem(KEY);
return raw ? JSON.parse(raw) : [];
}

export function saveAll(list) {
localStorage.setItem(KEY, JSON.stringify(list));


}


export function upsert(link) {
const all = loadAll();
  const idx = all.findIndex(l => l.code === link.code);
if (idx >= 0) all[idx] = link;
else all.push(link);
saveAll(all);
}


export function findByCode(code) {
return loadAll().find(l => l.code === code) || null;
}
export function codeExists(code) {
               return !!findByCode(code);
}
export function removeByCode(code) {
const all = loadAll().filter(l => l.code !== code);
            saveAll(all);
}
