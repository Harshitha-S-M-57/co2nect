import dotenv from 'dotenv';
import pool from '../src/db.js';

// Usage: set ADMIN_KEY in env or pass as first arg: node merge-products.mjs <admin_key>
dotenv.config();
const providedKey = process.argv[2] || process.env.ADMIN_KEY;
if (!providedKey) {
  console.error('ADMIN_KEY must be provided as env var or first argument.');
  process.exit(1);
}
if (!process.env.ADMIN_KEY || providedKey !== process.env.ADMIN_KEY) {
  console.error('Provided key does not match ADMIN_KEY in .env');
  process.exit(1);
}

async function run() {
  try {
    const [groups] = await pool.query(
      `SELECT farmer_id, LOWER(product_name) AS name, GROUP_CONCAT(id ORDER BY created_at SEPARATOR ',') AS ids, SUM(COALESCE(quantity,0)) AS totalQuantity
       FROM products
       GROUP BY farmer_id, LOWER(product_name)
       HAVING COUNT(*) > 1`
    );

    const results = [];
    for (const g of groups) {
      const ids = String(g.ids || '').split(',').map((s) => Number(s));
      if (ids.length < 2) continue;
      const keepId = ids[0];
      const removeIds = ids.slice(1);

      const [metaRows] = await pool.query(
        'SELECT price, image FROM products WHERE id IN (?) ORDER BY created_at DESC',
        [ids]
      );
      const price = metaRows.find(r => r.price != null)?.price || null;
      const image = metaRows.find(r => r.image != null)?.image || null;

      await pool.query('UPDATE products SET quantity = ?, price = COALESCE(?, price), image = COALESCE(?, image) WHERE id = ?', [g.totalQuantity, price, image, keepId]);
      await pool.query('DELETE FROM products WHERE id IN (?)', [removeIds]);

      results.push({ farmer_id: g.farmer_id, name: g.name, kept: keepId, removed: removeIds, totalQuantity: g.totalQuantity });
    }

    console.log(`Merged ${results.length} product groups.`);
    if (results.length) console.log('Details:', results);
    process.exit(0);
  } catch (err) {
    console.error('Error merging products:', err);
    process.exit(2);
  }
}

run();
