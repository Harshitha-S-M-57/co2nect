import crypto from 'crypto';
import pool from '../src/db.js';

function hash(value) {
  return crypto.createHash('sha256').update(value).digest('hex');
}

async function main() {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    await conn.query('SET FOREIGN_KEY_CHECKS = 0');
    await conn.query('TRUNCATE TABLE algae_sale_chain');
    await conn.query('TRUNCATE TABLE transactions');
    await conn.query('TRUNCATE TABLE purchases');
    await conn.query('TRUNCATE TABLE cart');
    await conn.query('TRUNCATE TABLE products');
    await conn.query('TRUNCATE TABLE algaegrowth');
    await conn.query('TRUNCATE TABLE industrial');
    await conn.query('TRUNCATE TABLE consumer');
    await conn.query('TRUNCATE TABLE farmer');
    await conn.query('SET FOREIGN_KEY_CHECKS = 1');

    await conn.query(
      `INSERT INTO farmer (name, email, phone, city, address, password) VALUES
      ('Ravi Hegde', 'ravi.hegde@co2nect.in', '9001002001', 'Mysore', 'Hebbal Industrial Area', 'pass123'),
      ('Meena Patil', 'meena.patil@co2nect.in', '9001002002', 'Bengaluru', 'Yelahanka, North Bengaluru', 'pass123'),
      ('Arun Das', 'arun.das@co2nect.in', '9001002003', 'Mangalore', 'Surathkal Coastal Farm', 'pass123')`
    );

    await conn.query(
      `INSERT INTO consumer (name, email, phone, city, address, password) VALUES
      ('Asha Nair', 'asha.nair@co2nect.in', '9100003001', 'Mysore', 'VV Mohalla', 'cust123'),
      ('Nikhil Rao', 'nikhil.rao@co2nect.in', '9100003002', 'Bengaluru', 'Jayanagar 4th Block', 'cust123'),
      ('Priya Sen', 'priya.sen@co2nect.in', '9100003003', 'Mangalore', 'Kadri Hills', 'cust123')`
    );

    await conn.query(
      `INSERT INTO industrial (company_name, email, phone, city, address, password) VALUES
      ('GreenForge Cement Ltd', 'ops@greenforge.in', '9200004001', 'Mysore', 'Plot 18, Nanjangud Industrial Zone', 'ind123'),
      ('CarbonWeave Textiles', 'purchase@carbonweave.in', '9200004002', 'Bengaluru', 'Peenya Industrial Estate', 'ind123')`
    );

    // Algae growth records (mix of verified/listed/claimed states)
    await conn.query(
      `INSERT INTO algaegrowth
      (farmer_id, algae_kg, co2_tons, credits, created_at, light, nitrate, iron, phosphate, temperature, ph_level, co2_level, predicted_population, risk_level, recommendation, processed_at, is_saturated, entry_source, entry_slot, entry_signature, is_verified, verification_note, claimed_at, claimed_by_transaction_id, is_listed_for_sale, listed_for_sale_at, credits_at_listing)
      VALUES
      (1, 4200, 7.69, 7.69, NOW() - INTERVAL 18 DAY, 620, 3.2, 0.8, 0.5, 27.1, 7.2, 460, 0.88, 'low', 'Maintain nutrient mix', NOW() - INTERVAL 18 DAY, 0, 'manual', 101, 'sig-101', 1, 'Quality verified', NULL, NULL, 1, NOW() - INTERVAL 17 DAY, 7.69),
      (1, 3800, 6.95, 6.95, NOW() - INTERVAL 11 DAY, 590, 3.0, 0.7, 0.45, 26.8, 7.1, 455, 0.81, 'low', 'Stable profile', NOW() - INTERVAL 11 DAY, 0, 'sensor', 102, 'sig-102', 1, 'Verified', NOW() - INTERVAL 6 DAY, 1, 0, NOW() - INTERVAL 10 DAY, 6.95),
      (2, 5100, 9.34, 9.34, NOW() - INTERVAL 16 DAY, 640, 3.4, 0.9, 0.6, 28.2, 7.0, 470, 0.90, 'medium', 'Increase aeration', NOW() - INTERVAL 16 DAY, 0, 'manual', 201, 'sig-201', 1, 'Verified', NULL, NULL, 1, NOW() - INTERVAL 15 DAY, 9.34),
      (2, 2900, 5.30, 5.30, NOW() - INTERVAL 4 DAY, 550, 2.8, 0.6, 0.42, 26.1, 6.9, 440, 0.72, 'low', 'Monitor pH drift', NOW() - INTERVAL 4 DAY, 0, 'sensor', 202, 'sig-202', 1, 'Verified', NULL, NULL, 0, NULL, NULL),
      (3, 4600, 8.42, 8.42, NOW() - INTERVAL 9 DAY, 610, 3.1, 0.75, 0.48, 27.4, 7.3, 465, 0.86, 'low', 'Healthy growth', NOW() - INTERVAL 9 DAY, 0, 'manual', 301, 'sig-301', 1, 'Verified', NOW() - INTERVAL 3 DAY, 2, 0, NOW() - INTERVAL 8 DAY, 8.42)`
    );

    // Products: active and sold-out rows for a realistic dashboard.
    await conn.query(
      `INSERT INTO products
      (farmer_id, product_name, quantity, price, image, created_at, is_sold, sold_at, sold_to_consumer_id, sold_purchase_id)
      VALUES
      (1, 'Spirulina Powder 500g', 24, 780, 'spirulina500.jpg', NOW() - INTERVAL 12 DAY, 0, NULL, NULL, NULL),
      (1, 'Algae Biofertilizer 1L', 40, 240, 'biofert1l.jpg', NOW() - INTERVAL 10 DAY, 0, NULL, NULL, NULL),
      (2, 'Dry Algae Meal 2kg', 18, 520, 'meal2kg.jpg', NOW() - INTERVAL 8 DAY, 0, NULL, NULL, NULL),
      (2, 'Algae Feed Additive 5kg', 0, 1450, 'feed5kg.jpg', NOW() - INTERVAL 14 DAY, 1, NOW() - INTERVAL 6 DAY, 2, 2),
      (3, 'Fresh Algae Paste 1kg', 12, 360, 'paste1kg.jpg', NOW() - INTERVAL 7 DAY, 0, NULL, NULL, NULL),
      (3, 'Spirulina Tablets 120s', 0, 620, 'tabs120.jpg', NOW() - INTERVAL 9 DAY, 1, NOW() - INTERVAL 3 DAY, 1, 1)`
    );

    // Consumer purchases mapped to sold product rows.
    await conn.query(
      `INSERT INTO purchases (customer_id, product_id, price, created_at) VALUES
      (1, 6, 620, NOW() - INTERVAL 3 DAY),
      (2, 4, 1450, NOW() - INTERVAL 6 DAY)`
    );

    // Keep sold purchase references consistent.
    await conn.query(
      `UPDATE products p
       JOIN purchases pu ON pu.product_id = p.id
       SET p.sold_purchase_id = pu.id
       WHERE p.id IN (4, 6)`
    );

    // Active cart entries for users still shopping.
    await conn.query(
      `INSERT INTO cart (customer_id, product_id, created_at) VALUES
      (1, 1, NOW() - INTERVAL 2 HOUR),
      (1, 3, NOW() - INTERVAL 90 MINUTE),
      (3, 5, NOW() - INTERVAL 1 HOUR)`
    );

    // Industrial transactions against listed and claimed growth rows.
    await conn.query(
      `INSERT INTO transactions (industrialist_id, farmer_id, algaegrowth_id, credits, amount, transaction_type, created_at) VALUES
      (1, 1, 2, 6.95, 5560, 'card', NOW() - INTERVAL 6 DAY),
      (2, 3, 5, 8.42, 6736, 'card', NOW() - INTERVAL 3 DAY)`
    );

    // Ensure claimed transaction references align with inserted transaction ids.
    await conn.query(
      `UPDATE algaegrowth a
       JOIN transactions t ON t.algaegrowth_id = a.id
       SET a.claimed_by_transaction_id = t.id,
           a.claimed_at = t.created_at,
           a.is_listed_for_sale = 0
       WHERE a.id IN (2, 5)`
    );

    // Build a simple sale-chain history per farmer.
    const [farmers] = await conn.query('SELECT id FROM farmer ORDER BY id');
    for (const farmer of farmers) {
      let previousHash = 'GENESIS';
      const events = [
        { type: 'GROWTH_VERIFIED', qty: 1000 + farmer.id * 100, refTable: 'algaegrowth', refId: farmer.id, meta: { source: 'qa-seed' } },
        { type: 'PRODUCT_LISTED', qty: 200 + farmer.id * 20, refTable: 'products', refId: farmer.id, meta: { channel: 'farmer-module' } },
        { type: 'PRODUCT_SOLD', qty: 80 + farmer.id * 10, refTable: 'purchases', refId: farmer.id, meta: { channel: 'consumer-module' } }
      ];

      for (const [index, event] of events.entries()) {
        const metadataJson = JSON.stringify(event.meta);
        const payload = `${previousHash}|${event.type}|${event.qty}|${event.refTable}|${event.refId}|${metadataJson}`;
        const currentHash = hash(payload);

        await conn.query(
          `INSERT INTO algae_sale_chain
          (farmer_id, event_type, quantity_kg, reference_table, reference_id, previous_hash, current_hash, metadata_json, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW() - INTERVAL ? DAY)`,
          [farmer.id, event.type, event.qty, event.refTable, event.refId, previousHash, currentHash, metadataJson, (events.length - index) * 2]
        );

        previousHash = currentHash;
      }
    }

    await conn.commit();

    const tables = ['farmer', 'consumer', 'industrial', 'algaegrowth', 'products', 'cart', 'purchases', 'transactions', 'algae_sale_chain'];
    for (const table of tables) {
      const [rows] = await conn.query(`SELECT COUNT(*) AS count FROM ${table}`);
      console.log(`${table}: ${rows[0].count}`);
    }

    console.log('Database reset and realistic seed completed.');
  } catch (error) {
    await conn.rollback();
    console.error('Seed failed:', error.message);
    process.exitCode = 1;
  } finally {
    conn.release();
    await pool.end();
  }
}

main();
