import pool from '../src/db.js';

async function run() {
  try {
    const [rows] = await pool.query('SELECT id, farmer_id, product_name, quantity, is_sold, created_at FROM products ORDER BY farmer_id, LOWER(product_name), id');
    console.log(`Found ${rows.length} products:`);
    for (const r of rows) {
      console.log(`${r.id} | farmer ${r.farmer_id} | ${r.product_name} | qty:${r.quantity} | sold:${r.is_sold} | ${r.created_at}`);
    }
    process.exit(0);
  } catch (err) {
    console.error('Error listing products:', err);
    process.exit(2);
  }
}

run();
