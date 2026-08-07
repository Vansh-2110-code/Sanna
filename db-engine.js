/**
 * Sanna CMS — Persistent Server Database Engine
 * Atomic JSON-backed multi-table database store
 * Preserved inside /data/sanna_cms_db.json
 */
const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'sanna_cms_db.json');
const LEGACY_CMS_FILE = path.join(__dirname, 'js', 'cms-data.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

function initDB() {
  if (!fs.existsSync(DB_FILE)) {
    let initialData = {
      seo: {},
      blogs: [],
      testimonials: [],
      caseStudies: [],
      portfolio: [],
      pricing: {}
    };

    // Migrate existing cms-data.json if present
    if (fs.existsSync(LEGACY_CMS_FILE)) {
      try {
        const legacy = JSON.parse(fs.readFileSync(LEGACY_CMS_FILE, 'utf-8'));
        initialData = {
          seo: legacy.seo || initialData.seo,
          blogs: legacy.blogs || initialData.blogs,
          testimonials: legacy.testimonials || initialData.testimonials,
          caseStudies: legacy.caseStudies || initialData.caseStudies,
          portfolio: legacy.portfolio || initialData.portfolio,
          pricing: legacy.pricing || initialData.pricing
        };
      } catch (e) {
        console.error('Error reading legacy cms-data.json:', e);
      }
    }

    saveDB(initialData);
  }
}

function readDB() {
  initDB();
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (e) {
    console.error('Error reading DB_FILE:', e);
    return { seo: {}, blogs: [], testimonials: [], caseStudies: [], portfolio: [], pricing: {} };
  }
}

function saveDB(data) {
  try {
    const tmpFile = DB_FILE + '.tmp';
    fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), 'utf-8');
    fs.renameSync(tmpFile, DB_FILE); // Atomic swap to guarantee zero file corruption

    // Mirror to legacy cms-data.json for backwards compatibility
    try {
      fs.writeFileSync(LEGACY_CMS_FILE, JSON.stringify(data, null, 2), 'utf-8');
    } catch (err) {}

    return true;
  } catch (e) {
    console.error('Error saving DB:', e);
    return false;
  }
}

const db = {
  getAll() {
    return readDB();
  },
  getTable(table) {
    const data = readDB();
    return data[table] || (Array.isArray(data[table]) ? [] : {});
  },
  insertItem(table, item) {
    const data = readDB();
    if (!Array.isArray(data[table])) data[table] = [];
    data[table].unshift(item);
    saveDB(data);
    return item;
  },
  updateItem(table, id, updates) {
    const data = readDB();
    if (!Array.isArray(data[table])) return null;
    const idx = data[table].findIndex(x => x.id === id);
    if (idx === -1) return null;
    data[table][idx] = { ...data[table][idx], ...updates, updatedAt: new Date().toISOString() };
    saveDB(data);
    return data[table][idx];
  },
  deleteItem(table, id) {
    const data = readDB();
    if (!Array.isArray(data[table])) return false;
    data[table] = data[table].filter(x => x.id !== id);
    saveDB(data);
    return true;
  },
  setTable(table, payload) {
    const data = readDB();
    // Prevent accidental bulk wipe if payload is empty array while database has records
    if (Array.isArray(data[table]) && data[table].length > 0 && Array.isArray(payload) && payload.length === 0) {
      console.warn(`[SAFEGUARD ACTIVE] Blocked accidental wipe of table "${table}". Existing records preserved!`);
      return data[table];
    }
    data[table] = payload;
    saveDB(data);
    return data[table];
  }
};

module.exports = db;
