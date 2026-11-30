const Database = require('better-sqlite3');
const db = new Database('./backend/data/etims2027.db', { readonly: true });
console.log('Tables:', db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map(t => t.name));
console.log('Delegates count:', db.prepare('SELECT COUNT(*) as count FROM delegates').get().count);
console.log('Papers count:', db.prepare('SELECT COUNT(*) as count FROM papers').get().count);
console.log('Admins count:', db.prepare('SELECT COUNT(*) as count FROM admins').get().count);
console.log('Announcements count:', db.prepare('SELECT COUNT(*) as count FROM announcements').get().count);
db.close();
