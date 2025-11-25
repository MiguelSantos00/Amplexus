const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'data.json');

function ensureFile() {
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, '[]', 'utf8');
  }
}

function readAll() {
  ensureFile();
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error reading DB file', err);
    return [];
  }
}

function writeAll(arr) {
  fs.writeFileSync(DB_PATH, JSON.stringify(arr, null, 2), 'utf8');
}

module.exports = {
  insertApplicant: (data) => {
    const items = readAll();
    const record = Object.assign({}, data, {
      id: Date.now(),
      created_at: new Date().toISOString(),
    });
    items.unshift(record);
    writeAll(items);
    return record;
  },
  getApplicants: () => readAll(),
  deleteApplicant: (id) => {
    const items = readAll();
    const filtered = items.filter(i => String(i.id) !== String(id));
    writeAll(filtered);
    return true;
  },
};
