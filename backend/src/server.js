import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import session from 'express-session';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import pool from './db.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const port = Number(process.env.PORT || 4000);
const uploadDir = path.resolve(__dirname, '..', 'uploads');

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const upload = multer({ dest: uploadDir });

app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session({
  secret: process.env.SESSION_SECRET || 'co2nect-secret',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: false
  }
}));
app.use('/uploads', express.static(uploadDir));
app.use('/static', express.static(path.resolve(__dirname, '..', '..', 'static')));

const CREDIT_PRICE = Number(process.env.CREDIT_PRICE || 800);

function requireRole(role) {
  return (req, res, next) => {
    if (!req.session.user || req.session.user.role !== role) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    next();
  };
}

function safeNumber(value, fallback = 0) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

async function getFarmerStockSummary(farmerId) {
  const [growthRows] = await pool.query(
    'SELECT COALESCE(SUM(algae_kg), 0) AS totalBiomass FROM algaegrowth WHERE farmer_id = ? AND COALESCE(is_verified, 0) = 1',
    [farmerId]
  );

  const [productRows] = await pool.query(
    `SELECT
       COALESCE(SUM(CASE WHEN COALESCE(is_sold, 0) = 0 THEN quantity ELSE 0 END), 0) AS listedQuantity,
       COALESCE(SUM(CASE WHEN COALESCE(is_sold, 0) = 1 THEN quantity ELSE 0 END), 0) AS soldQuantity
     FROM products
     WHERE farmer_id = ?`,
    [farmerId]
  );

  const totalBiomass = Number(growthRows[0]?.totalBiomass || 0);
  const alreadyListed = Number(productRows[0]?.listedQuantity || 0);
  const alreadySold = Number(productRows[0]?.soldQuantity || 0);
  const availableToList = Math.max(totalBiomass - alreadyListed - alreadySold, 0);

  return {
    totalBiomass,
    alreadyListed,
    alreadySold,
    availableToList
  };
}

async function appendSaleChainEvent({ farmerId, eventType, quantityKg, referenceTable, referenceId, metadata }) {
  const [rows] = await pool.query(
    'SELECT current_hash FROM algae_sale_chain WHERE farmer_id = ? ORDER BY id DESC LIMIT 1',
    [farmerId]
  );

  const previousHash = rows.length ? rows[0].current_hash : 'GENESIS';
  const metadataJson = JSON.stringify(metadata || {});
  const hashPayload = [previousHash, eventType, quantityKg, referenceTable, referenceId, metadataJson].join('|');
  const currentHash = crypto.createHash('sha256').update(hashPayload).digest('hex');

  await pool.query(
    `INSERT INTO algae_sale_chain
     (farmer_id, event_type, quantity_kg, reference_table, reference_id, previous_hash, current_hash, metadata_json)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)` ,
    [farmerId, eventType, quantityKg, referenceTable, referenceId, previousHash, currentHash, metadataJson]
  );
}

async function getUserByCredentials(table, email, password) {
  const [rows] = await pool.query(`SELECT * FROM ${table} WHERE email = ? AND password = ? LIMIT 1`, [email, password]);
  return rows[0] || null;
}

app.get('/api/health', (req, res) => {
  res.json({ ok: true, service: 'co2nect-api' });
});

app.get('/api/overview', async (req, res) => {
  const [creditsRow] = await pool.query('SELECT COALESCE(SUM(credits), 0) AS totalCredits FROM transactions');
  const [populationRow] = await pool.query(
    'SELECT COALESCE(SUM(predicted_population), 0) AS totalPopulation FROM algaegrowth'
  );
  res.json({
    totalCredits: Number(creditsRow[0]?.totalCredits || 0),
    totalPopulation: Number(populationRow[0]?.totalPopulation || 0)
  });
});

app.post('/api/auth/:role/login', async (req, res) => {
  const { role } = req.params;
  const { email, password } = req.body;
  const tableMap = { farmer: 'farmer', industrial: 'industrial', consumer: 'consumer' };
  const sessionMap = { farmer: 'farmer', industrial: 'industrial', consumer: 'consumer' };
  const displayNameMap = { farmer: 'name', industrial: 'company_name', consumer: 'name' };
  const table = tableMap[role];

  if (!table) {
    return res.status(400).json({ message: 'Invalid role' });
  }

  const user = await getUserByCredentials(table, email, password);
  if (!user) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  req.session.user = {
    role,
    id: user.id,
    name: user[displayNameMap[role]] || user.name || user.company_name || email,
    email: user.email
  };

  res.json({ message: 'Login successful', user: req.session.user });
});

app.post('/api/auth/:role/signup', async (req, res) => {
  const { role } = req.params;
  const allowed = new Set(['farmer', 'industrial', 'consumer']);
  if (!allowed.has(role)) {
    return res.status(400).json({ message: 'Invalid role' });
  }

  const fields = req.body;
  const table = role;
  const nameField = role === 'industrial' ? 'company_name' : 'name';
  const nameValue = fields[nameField] || fields.name || fields.company_name;
  const email = fields.email;
  const phone = fields.phone;
  const city = fields.city;
  const address = fields.address;
  const password = fields.password;

  if (!email || !phone || !city || !address || !password || !nameValue) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  const [existingEmail] = await pool.query(`SELECT id FROM ${table} WHERE email = ? LIMIT 1`, [email]);
  if (existingEmail.length) {
    return res.status(409).json({ message: 'Email already exists' });
  }

  const [existingPhone] = await pool.query(`SELECT id FROM ${table} WHERE phone = ? LIMIT 1`, [phone]);
  if (existingPhone.length) {
    return res.status(409).json({ message: 'Phone number already exists' });
  }

  await pool.query(
    `INSERT INTO ${table} (${nameField}, email, phone, city, address, password) VALUES (?, ?, ?, ?, ?, ?)`,
    [nameValue, email, phone, city, address, password]
  );

  res.status(201).json({ message: `${role} created` });
});

app.post('/api/logout', (req, res) => {
  req.session.destroy(() => res.json({ message: 'Logged out' }));
});

app.get('/api/me', (req, res) => {
  if (!req.session.user) {
    return res.json({ user: null });
  }
  res.json({ user: req.session.user });
});

app.get('/api/farmer/dashboard', requireRole('farmer'), async (req, res) => {
  const farmerId = req.session.user.id;
  const [growthRows] = await pool.query(
    `SELECT *, COALESCE(credits - credits_at_listing, credits) AS credits_delta
     FROM algaegrowth WHERE farmer_id = ? ORDER BY created_at DESC`,
    [farmerId]
  );
  const [productRows] = await pool.query('SELECT * FROM products WHERE farmer_id = ? ORDER BY created_at DESC', [farmerId]);
  const [totalCredits] = await pool.query('SELECT COALESCE(SUM(credits), 0) AS totalCredits FROM algaegrowth WHERE farmer_id = ?', [farmerId]);
  const [listedRows] = await pool.query('SELECT COUNT(*) AS totalListed FROM algaegrowth WHERE farmer_id = ? AND COALESCE(is_listed_for_sale, 0) = 1', [farmerId]);
  const [verifiedRows] = await pool.query('SELECT COUNT(*) AS totalVerified FROM algaegrowth WHERE farmer_id = ? AND COALESCE(is_verified, 0) = 1', [farmerId]);
  const stockSummary = await getFarmerStockSummary(farmerId);

  res.json({
    farmer: req.session.user,
    totalCredits: Number(totalCredits[0]?.totalCredits || 0),
    totalListed: Number(listedRows[0]?.totalListed || 0),
    totalVerified: Number(verifiedRows[0]?.totalVerified || 0),
    stockSummary,
    growthRows,
    products: productRows
  });
});

// Return total credits already sold (sum of transactions) for the farmer
app.get('/api/farmer/sold-credits', requireRole('farmer'), async (req, res) => {
  const farmerId = req.session.user.id;
  const [row] = await pool.query('SELECT COALESCE(SUM(credits), 0) AS soldCredits FROM transactions WHERE farmer_id = ?', [farmerId]);
  res.json({ soldCredits: Number(row[0]?.soldCredits || 0) });
});

app.get('/api/farmer/profile', requireRole('farmer'), async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM farmer WHERE id = ? LIMIT 1', [req.session.user.id]);
  res.json({ profile: rows[0] || null });
});

app.put('/api/farmer/profile', requireRole('farmer'), async (req, res) => {
  const { name, email, phone, city, address, password } = req.body;

  const [emailRows] = await pool.query('SELECT id FROM farmer WHERE email = ? AND id <> ? LIMIT 1', [email, req.session.user.id]);
  if (emailRows.length) {
    return res.status(409).json({ message: 'Email already exists' });
  }

  const [phoneRows] = await pool.query('SELECT id FROM farmer WHERE phone = ? AND id <> ? LIMIT 1', [phone, req.session.user.id]);
  if (phoneRows.length) {
    return res.status(409).json({ message: 'Phone number already exists' });
  }

  await pool.query(
    'UPDATE farmer SET name = ?, email = ?, phone = ?, city = ?, address = ?, password = ? WHERE id = ?',
    [name, email, phone, city, address, password, req.session.user.id]
  );

  req.session.user.name = name;
  req.session.user.email = email;
  res.json({ message: 'Profile updated' });
});

app.post('/api/farmer/growth', requireRole('farmer'), async (req, res) => {
  const {
    algae_kg,
    co2_tons,
    credits,
    light,
    nitrate,
    iron,
    phosphate,
    temperature,
    ph_level,
    co2_level,
    predicted_population,
    risk_level,
    recommendation,
    processed_at,
    is_saturated,
    entry_source,
    entry_slot,
    entry_signature,
    is_verified,
    verification_note,
    is_listed_for_sale,
    listed_for_sale_at
  } = req.body;

  const columns = [
    'farmer_id',
    'algae_kg',
    'co2_tons',
    'credits',
    'light',
    'nitrate',
    'iron',
    'phosphate',
    'temperature',
    'ph_level',
    'co2_level',
    'predicted_population',
    'risk_level',
    'recommendation',
    'processed_at',
    'is_saturated',
    'entry_source',
    'entry_slot',
    'entry_signature',
    'is_verified',
    'verification_note',
    'is_listed_for_sale',
    'listed_for_sale_at'
  ];

  const values = [
    req.session.user.id,
    algae_kg ?? null,
    co2_tons ?? null,
    credits ?? null,
    light ?? null,
    nitrate ?? null,
    iron ?? null,
    phosphate ?? null,
    temperature ?? null,
    ph_level ?? null,
    co2_level ?? null,
    predicted_population ?? null,
    risk_level ?? null,
    recommendation ?? null,
    processed_at ?? null,
    is_saturated ?? 0,
    entry_source ?? 'manual',
    entry_slot ?? null,
    entry_signature ?? null,
    is_verified ?? 0,
    verification_note ?? null,
    is_listed_for_sale ?? 0,
    listed_for_sale_at ?? null
  ];

  const placeholders = columns.map(() => '?').join(', ');
  await pool.query(
    `INSERT INTO algaegrowth (${columns.join(', ')}) VALUES (${placeholders})`,
    values
  );
  res.status(201).json({ message: 'Growth data added' });
});

app.get('/api/farmer/growth', requireRole('farmer'), async (req, res) => {
  const [rows] = await pool.query(
    `SELECT *,
            COALESCE(credits - credits_at_listing, credits) AS credits_delta
     FROM algaegrowth
     WHERE farmer_id = ?
     ORDER BY created_at DESC`,
    [req.session.user.id]
  );
  res.json({ rows });
});

app.post('/api/farmer/growth/:id/list', requireRole('farmer'), async (req, res) => {
  const growthId = Number(req.params.id);
  // Ensure column for snapshot exists (MySQL >= 8.0.16 supports IF NOT EXISTS)
  try {
    await pool.query("ALTER TABLE algaegrowth ADD COLUMN IF NOT EXISTS credits_at_listing DOUBLE DEFAULT NULL");
  } catch (e) {
    // ignore errors if ALTER not supported in older MySQL; listing will still proceed without snapshot
  }

  // Record the credits snapshot when listing so we can compute delta later
  await pool.query(
    `UPDATE algaegrowth
     SET is_listed_for_sale = 1,
         listed_for_sale_at = NOW(),
         credits_at_listing = credits
     WHERE id = ? AND farmer_id = ?`,
    [growthId, req.session.user.id]
  );
  res.json({ message: 'Growth row listed' });
});

app.post('/api/farmer/growth/:id/unlist', requireRole('farmer'), async (req, res) => {
  const growthId = Number(req.params.id);
  await pool.query(
    `UPDATE algaegrowth
     SET is_listed_for_sale = 0
     WHERE id = ? AND farmer_id = ?`,
    [growthId, req.session.user.id]
  );
  res.json({ message: 'Growth row unlisted' });
});

app.post('/api/farmer/growth/:id/verify', requireRole('farmer'), async (req, res) => {
  const growthId = Number(req.params.id);
  const { verification_note } = req.body;
  await pool.query(
    `UPDATE algaegrowth
     SET is_verified = 1,
         verification_note = ?
     WHERE id = ? AND farmer_id = ?`,
    [verification_note || null, growthId, req.session.user.id]
  );
  res.json({ message: 'Growth row verified' });
});

app.get('/api/farmer/sale-chain', requireRole('farmer'), async (req, res) => {
  const [rows] = await pool.query(
    'SELECT * FROM algae_sale_chain WHERE farmer_id = ? ORDER BY created_at DESC',
    [req.session.user.id]
  );
  res.json({ rows });
});

app.get('/api/farmer/products', requireRole('farmer'), async (req, res) => {
  const [rows] = await pool.query(
    `SELECT p.*,
            CASE
              WHEN COALESCE(p.is_sold, 0) = 1 THEN 1
              WHEN EXISTS (SELECT 1 FROM purchases pu WHERE pu.product_id = p.id) THEN 1
              WHEN COALESCE(p.quantity, 0) = 0 THEN 1
              ELSE 0
            END AS effective_is_sold
     FROM products p
     WHERE p.farmer_id = ?
     ORDER BY p.created_at DESC`,
    [req.session.user.id]
  );
  res.json({ products: rows });
});

app.post('/api/farmer/products', requireRole('farmer'), upload.single('image'), async (req, res) => {
  const { product_name, quantity, price } = req.body;
  const image = req.file ? req.file.filename : null;
  const requestedQuantity = safeNumber(quantity);

  if (requestedQuantity <= 0) {
    return res.status(400).json({ message: 'Quantity must be greater than zero' });
  }

  const stockSummary = await getFarmerStockSummary(req.session.user.id);
  if (requestedQuantity > stockSummary.availableToList) {
    return res.status(409).json({
      message: `Only ${stockSummary.availableToList} kg is available to list`
    });
  }

  // If a product with the same name already exists for this farmer and is not sold out,
  // merge the listing by increasing its quantity and updating the price/image if provided.
  const [existing] = await pool.query(
    'SELECT id, quantity FROM products WHERE farmer_id = ? AND LOWER(product_name) = LOWER(?) AND COALESCE(is_sold, 0) = 0 LIMIT 1',
    [req.session.user.id, product_name]
  );

  if (existing.length) {
    const prod = existing[0];
    const newQty = Number(prod.quantity || 0) + requestedQuantity;
    await pool.query(
      'UPDATE products SET quantity = ?, price = COALESCE(?, price), image = COALESCE(?, image) WHERE id = ? AND farmer_id = ?',
      [newQty, price || null, image || null, prod.id, req.session.user.id]
    );
    return res.status(200).json({ message: 'Existing product updated', productId: prod.id });
  }

  await pool.query('INSERT INTO products (farmer_id, product_name, quantity, price, image) VALUES (?, ?, ?, ?, ?)', [req.session.user.id, product_name, requestedQuantity, price, image]);
  res.status(201).json({ message: 'Product added' });
});

// Admin: consolidate duplicate product rows for all farmers.
// Protected by ADMIN_KEY environment variable passed as query param: ?key=YOUR_KEY
app.post('/api/_admin/merge-products', async (req, res) => {
  const key = req.query.key;
  if (!process.env.ADMIN_KEY || key !== process.env.ADMIN_KEY) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  // Find duplicates grouped by farmer_id and lowercased product_name
  const [groups] = await pool.query(
    `SELECT farmer_id, LOWER(product_name) AS name, GROUP_CONCAT(id ORDER BY created_at SEPARATOR ',') AS ids, SUM(COALESCE(quantity,0)) AS totalQuantity
     FROM products
     GROUP BY farmer_id, LOWER(product_name)
     HAVING COUNT(*) > 1`
  );

  const results = [];
  for (const g of groups) {
    const ids = (g.ids || '').split(',').map((s) => Number(s));
    if (ids.length < 2) continue;

    // Choose the earliest created id to keep (first in ordered list)
    const keepId = ids[0];
    const removeIds = ids.slice(1);

    // Get latest non-null price/image for the group (prefer most recent)
    const [metaRows] = await pool.query(
      'SELECT price, image FROM products WHERE id IN (?) ORDER BY created_at DESC',
      [ids]
    );
    const price = metaRows.find(r => r.price != null)?.price || null;
    const image = metaRows.find(r => r.image != null)?.image || null;

    // Update keepId with summed quantity and maybe price/image
    await pool.query('UPDATE products SET quantity = ?, price = COALESCE(?, price), image = COALESCE(?, image) WHERE id = ?', [g.totalQuantity, price, image, keepId]);

    // Delete the other duplicate rows
    await pool.query('DELETE FROM products WHERE id IN (?)', [removeIds]);

    results.push({ farmer_id: g.farmer_id, name: g.name, kept: keepId, removed: removeIds, totalQuantity: g.totalQuantity });
  }

  res.json({ merged: results.length, details: results });
});

app.delete('/api/farmer/products/:id', requireRole('farmer'), async (req, res) => {
  await pool.query('DELETE FROM products WHERE id = ? AND farmer_id = ?', [req.params.id, req.session.user.id]);
  res.json({ message: 'Product deleted' });
});

app.get('/api/industrial/dashboard', requireRole('industrial'), async (req, res) => {
  const industrialId = req.session.user.id;
  const [creditsRow] = await pool.query('SELECT COALESCE(SUM(credits), 0) AS totalCredits FROM transactions WHERE industrialist_id = ?', [industrialId]);
  res.json({
    industrial: req.session.user,
    totalCredits: Number(creditsRow[0]?.totalCredits || 0)
  });
});

app.get('/api/industrial/profile', requireRole('industrial'), async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM industrial WHERE id = ? LIMIT 1', [req.session.user.id]);
  res.json({ profile: rows[0] || null });
});

app.put('/api/industrial/profile', requireRole('industrial'), async (req, res) => {
  const { company_name, email, phone, city, address, password } = req.body;

  const [emailRows] = await pool.query('SELECT id FROM industrial WHERE email = ? AND id <> ? LIMIT 1', [email, req.session.user.id]);
  if (emailRows.length) {
    return res.status(409).json({ message: 'Email already exists' });
  }

  const [phoneRows] = await pool.query('SELECT id FROM industrial WHERE phone = ? AND id <> ? LIMIT 1', [phone, req.session.user.id]);
  if (phoneRows.length) {
    return res.status(409).json({ message: 'Phone number already exists' });
  }

  await pool.query(
    'UPDATE industrial SET company_name = ?, email = ?, phone = ?, city = ?, address = ?, password = ? WHERE id = ?',
    [company_name, email, phone, city, address, password, req.session.user.id]
  );

  req.session.user.name = company_name;
  req.session.user.email = email;
  res.json({ message: 'Profile updated' });
});

app.get('/api/industrial/marketplace', requireRole('industrial'), async (req, res) => {
  const [profile] = await pool.query('SELECT city FROM industrial WHERE id = ? LIMIT 1', [req.session.user.id]);
  const city = (profile[0]?.city || '').trim().toLowerCase();

  const [rows] = await pool.query(
    `SELECT a.id AS algaegrowth_id, a.farmer_id, a.algae_kg, a.co2_tons, a.credits, a.created_at,
            a.risk_level, a.predicted_population, a.is_saturated,
            f.name AS farmer_name, f.city AS farmer_city
     FROM algaegrowth a
     JOIN farmer f ON a.farmer_id = f.id
     WHERE LOWER(TRIM(f.city)) = ?
       AND COALESCE(a.is_listed_for_sale, 0) = 1
       AND COALESCE(a.is_verified, 0) = 1
       AND a.claimed_at IS NULL
     ORDER BY a.created_at DESC`,
    [city]
  );

  res.json({ rows });
});

app.post('/api/industrial/pay/:id', requireRole('industrial'), async (req, res) => {
  const [rows] = await pool.query(
    `SELECT a.*, f.name AS farmer_name, f.city AS farmer_city
     FROM algaegrowth a
     JOIN farmer f ON a.farmer_id = f.id
     WHERE a.id = ? LIMIT 1`,
    [req.params.id]
  );

  const record = rows[0];
  if (!record) {
    return res.status(404).json({ message: 'Record not found' });
  }

  if (!record.is_listed_for_sale || record.claimed_at) {
    return res.status(409).json({ message: 'Credit lot is not available' });
  }

  const credits = safeNumber(req.body.credits, record.credits || 0);
  const amount = Number((credits * CREDIT_PRICE).toFixed(2));
  const transactionType = req.body.payment_type || 'card';

  const [result] = await pool.query(
    `INSERT INTO transactions (industrialist_id, farmer_id, algaegrowth_id, credits, amount, transaction_type)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [req.session.user.id, record.farmer_id, record.id, credits, amount, transactionType]
  );

  const transactionId = result.insertId;
  await pool.query(
    'UPDATE algaegrowth SET claimed_at = NOW(), claimed_by_transaction_id = ?, is_listed_for_sale = 0 WHERE id = ?',
    [transactionId, record.id]
  );

  res.json({ message: 'Payment successful', amount, credits, farmer_name: record.farmer_name });
});

app.get('/api/industrial/transactions', requireRole('industrial'), async (req, res) => {
  const [rows] = await pool.query(
    `SELECT t.*, f.name AS farmer_name, f.phone AS farmer_phone, f.email AS farmer_email
     FROM transactions t
     JOIN farmer f ON t.farmer_id = f.id
     WHERE t.industrialist_id = ?
     ORDER BY t.created_at DESC`,
    [req.session.user.id]
  );

  res.json({ transactions: rows });
});

app.get('/api/customer/profile', requireRole('consumer'), async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM consumer WHERE id = ? LIMIT 1', [req.session.user.id]);
  res.json({ profile: rows[0] || null });
});

app.put('/api/customer/profile', requireRole('consumer'), async (req, res) => {
  const { name, email, phone, city, address, password } = req.body;

  const [emailRows] = await pool.query('SELECT id FROM consumer WHERE email = ? AND id <> ? LIMIT 1', [email, req.session.user.id]);
  if (emailRows.length) {
    return res.status(409).json({ message: 'Email already exists' });
  }

  const [phoneRows] = await pool.query('SELECT id FROM consumer WHERE phone = ? AND id <> ? LIMIT 1', [phone, req.session.user.id]);
  if (phoneRows.length) {
    return res.status(409).json({ message: 'Phone number already exists' });
  }

  await pool.query(
    'UPDATE consumer SET name = ?, email = ?, phone = ?, city = ?, address = ?, password = ? WHERE id = ?',
    [name, email, phone, city, address, password, req.session.user.id]
  );

  req.session.user.name = name;
  req.session.user.email = email;
  res.json({ message: 'Profile updated' });
});

app.get('/api/customer/products', requireRole('consumer'), async (req, res) => {
  const [rows] = await pool.query(
    `SELECT p.*
     FROM products p
     WHERE COALESCE(p.quantity, 0) > 0
       AND COALESCE(p.is_sold, 0) = 0
     ORDER BY p.created_at DESC`
  );
  res.json({ products: rows });
});

app.get('/api/customer/cart', requireRole('consumer'), async (req, res) => {
  const [rows] = await pool.query(
    `SELECT c.id AS cart_id, p.id AS product_id, p.product_name, p.quantity, p.price, p.image, p.is_sold
     FROM cart c
     JOIN products p ON c.product_id = p.id
      WHERE c.customer_id = ? AND COALESCE(p.quantity, 0) > 0 AND COALESCE(p.is_sold, 0) = 0
     ORDER BY c.created_at DESC`,
    [req.session.user.id]
  );
  const total = rows.reduce((sum, item) => sum + Number(item.price || 0), 0);
  res.json({ items: rows, total: Number(total.toFixed(2)) });
});

app.post('/api/customer/cart/:id', requireRole('consumer'), async (req, res) => {
  const [available] = await pool.query(
    `SELECT id
     FROM products
     WHERE id = ?
       AND COALESCE(quantity, 0) > 0
       AND COALESCE(is_sold, 0) = 0
     LIMIT 1`,
    [req.params.id]
  );
  if (!available.length) {
    return res.status(409).json({ message: 'Product is no longer available' });
  }

  const [existing] = await pool.query('SELECT id FROM cart WHERE customer_id = ? AND product_id = ? LIMIT 1', [req.session.user.id, req.params.id]);
  if (existing.length) {
    return res.status(409).json({ message: 'Already added to cart' });
  }
  await pool.query('INSERT INTO cart (customer_id, product_id) VALUES (?, ?)', [req.session.user.id, req.params.id]);
  res.status(201).json({ message: 'Added to cart' });
});

app.delete('/api/customer/cart/:id', requireRole('consumer'), async (req, res) => {
  await pool.query('DELETE FROM cart WHERE id = ? AND customer_id = ?', [req.params.id, req.session.user.id]);
  res.json({ message: 'Removed from cart' });
});

app.post('/api/customer/checkout', requireRole('consumer'), async (req, res) => {
  const { card_number, cvv } = req.body;

  if (!card_number || !cvv) {
    return res.status(400).json({ message: 'Card details are required' });
  }

  const [items] = await pool.query(
    `SELECT c.id AS cart_id, p.id AS product_id, p.price, p.quantity, p.farmer_id, p.product_name
     FROM cart c
     JOIN products p ON c.product_id = p.id
     WHERE c.customer_id = ? AND COALESCE(p.quantity, 0) > 0 AND COALESCE(p.is_sold, 0) = 0`,
    [req.session.user.id]
  );

  const total = items.reduce((sum, item) => sum + Number(item.price || 0), 0);

  for (const item of items) {
    const [purchaseResult] = await pool.query(
      'INSERT INTO purchases (customer_id, product_id, price) VALUES (?, ?, ?)',
      [req.session.user.id, item.product_id, item.price]
    );

    const purchaseId = purchaseResult.insertId;
    await pool.query(
      `UPDATE products
       SET quantity = 0,
           is_sold = 1,
           sold_at = NOW(),
           sold_to_consumer_id = ?,
           sold_purchase_id = ?
       WHERE id = ?`,
      [req.session.user.id, purchaseId, item.product_id]
    );

    await appendSaleChainEvent({
      farmerId: item.farmer_id,
      eventType: 'PRODUCT_SOLD',
      quantityKg: Number(item.quantity ?? 0) || 0,
      referenceTable: 'purchases',
      referenceId: purchaseId,
      metadata: {
        cart_id: item.cart_id,
        customer_id: req.session.user.id,
        product_id: item.product_id,
        product_name: item.product_name
      }
    });

    await pool.query('DELETE FROM cart WHERE id = ?', [item.cart_id]);
  }

  res.json({ message: 'Checkout complete', total: Number(total.toFixed(2)) });
});

app.get('/api/customer/purchases', requireRole('consumer'), async (req, res) => {
  const [rows] = await pool.query(
    `SELECT pu.id AS purchase_id, pu.price, pu.created_at,
            p.product_name, p.image
     FROM purchases pu
     JOIN products p ON pu.product_id = p.id
     WHERE pu.customer_id = ?
     ORDER BY pu.created_at DESC`,
    [req.session.user.id]
  );
  res.json({ purchases: rows });
});

app.post('/api/ai/predict-growth', async (req, res) => {
  const aiBaseUrl = process.env.AI_SERVICE_URL || 'http://localhost:5000';
  const response = await fetch(`${aiBaseUrl}/predict/growth`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(req.body)
  });

  if (!response.ok) {
    const text = await response.text();
    return res.status(response.status).json({ message: text });
  }

  const data = await response.json();
  res.json(data);
});

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Sensor Simulator
const SENSOR_SIMULATION_INTERVAL_SECONDS = Number(process.env.SENSOR_SIMULATION_INTERVAL_SECONDS || 3600); // 1 hour default
const SENSOR_SIMULATION_ENABLED = String(process.env.SENSOR_SIMULATION_ENABLED || 'false').toLowerCase() === 'true';
const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:5000';
const RECOMMENDATION_BACKFILL_DAYS = Math.max(1, Math.floor(Number(process.env.RECOMMENDATION_BACKFILL_DAYS || 30)));

function addNoise(value, percentVariation = 5) {
  const variation = (Math.random() - 0.5) * 2 * (percentVariation / 100);
  return Math.max(0, value * (1 + variation));
}

function percentAdjustment(current, target) {
  const safeCurrent = Math.max(Number(current) || 0, 0.0001);
  const pct = Math.abs(((target - safeCurrent) / safeCurrent) * 100);
  return Math.min(Math.max(pct, 5), 40).toFixed(1);
}

function buildGrowthRecommendation(readings, riskLevel) {
  const rules = [
    { key: 'light', label: 'Light', min: 900, max: 1300 },
    { key: 'nitrate', label: 'Nitrate', min: 3.0, max: 5.0 },
    { key: 'iron', label: 'Iron', min: 0.08, max: 0.18 },
    { key: 'phosphate', label: 'Phosphate', min: 0.08, max: 0.16 },
    { key: 'temperature', label: 'Temperature', min: 20, max: 26 },
    { key: 'ph', label: 'pH', min: 7.0, max: 7.6 },
    { key: 'co2', label: 'CO2', min: 4.0, max: 8.0 }
  ];

  const adjustments = [];
  for (const rule of rules) {
    const value = Number(readings[rule.key]);
    if (!Number.isFinite(value)) continue;

    if (value < rule.min) {
      adjustments.push(`Increase ${rule.label} by about ${percentAdjustment(value, rule.min)}%`);
    } else if (value > rule.max) {
      adjustments.push(`Decrease ${rule.label} by about ${percentAdjustment(value, rule.max)}%`);
    }
  }

  if (!adjustments.length) {
    return `Growth level is ${riskLevel.toLowerCase()}. Conditions are within the target bands. Maintain current settings and continue hourly monitoring.`;
  }

  const tuning = adjustments.slice(0, 3).join('; ');
  return `Growth level is ${riskLevel.toLowerCase()}. Apply targeted adjustments to move toward stable high growth while keeping conditions controlled. Suggested tuning: ${tuning}.`;
}

async function backfillSensorRecommendations() {
  try {
    const [rows] = await pool.query(
      `SELECT id, light, nitrate, iron, phosphate, temperature, ph_level AS ph, co2_level AS co2, risk_level
       FROM algaegrowth
       WHERE entry_source = 'sensor_sim'
         AND created_at >= DATE_SUB(NOW(), INTERVAL ${RECOMMENDATION_BACKFILL_DAYS} DAY)
       ORDER BY created_at DESC`
    );

    if (!rows.length) {
      console.log('ℹ No recent sensor rows found for recommendation backfill.');
      return;
    }

    for (const row of rows) {
      const recommendation = buildGrowthRecommendation(
        {
          light: row.light,
          nitrate: row.nitrate,
          iron: row.iron,
          phosphate: row.phosphate,
          temperature: row.temperature,
          ph: row.ph,
          co2: row.co2
        },
        row.risk_level || 'Low'
      );

      await pool.query(
        'UPDATE algaegrowth SET recommendation = ? WHERE id = ?',
        [recommendation, row.id]
      );
    }

    console.log(`✓ Backfilled recommendations for ${rows.length} recent sensor rows (${RECOMMENDATION_BACKFILL_DAYS} days).`);
  } catch (error) {
    console.error('Recommendation backfill error:', error.message);
  }
}

async function generateSensorReadingsForFarmer(farmerId) {
  try {
    // Get last growth reading for this farmer to seed drift
    const [lastReadingRows] = await pool.query(
      `SELECT light, nitrate, iron, phosphate, temperature, ph_level AS ph, co2_level AS co2 
       FROM algaegrowth WHERE farmer_id = ? ORDER BY created_at DESC LIMIT 1`,
      [farmerId]
    );

    let readings;
    if (lastReadingRows.length > 0) {
      // Apply drift with noise to last reading
      const last = lastReadingRows[0];
      readings = {
        light: addNoise(last.light || 1000, 10),
        nitrate: addNoise(last.nitrate || 2, 8),
        iron: addNoise(last.iron || 0.1, 15),
        phosphate: addNoise(last.phosphate || 0.1, 12),
        temperature: addNoise(last.temperature || 22, 5),
        ph: addNoise(last.ph || 7.5, 3),
        co2: addNoise(last.co2 || 6, 15)
      };
    } else {
      // Generate realistic random readings within typical algae ranges
      readings = {
        light: 500 + Math.random() * 1500,
        nitrate: 0.5 + Math.random() * 5,
        iron: 0.05 + Math.random() * 0.2,
        phosphate: 0.02 + Math.random() * 0.15,
        temperature: 18 + Math.random() * 12,
        ph: 7 + Math.random() * 1,
        co2: 3 + Math.random() * 10
      };
    }

    // Call AI service to predict population
    const aiResponse = await fetch(`${AI_SERVICE_URL}/predict/growth`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        light: readings.light,
        nitrate: readings.nitrate,
        iron: readings.iron,
        phosphate: readings.phosphate,
        temperature: readings.temperature,
        ph: readings.ph,
        co2: readings.co2
      })
    });

    if (!aiResponse.ok) {
      console.error(`AI prediction failed for farmer ${farmerId}: ${aiResponse.status}`);
      return null;
    }

    const prediction = await aiResponse.json();
    const predictedPopulation = prediction.prediction || 0;
    const algaeKg = Math.max(prediction.algae_kg || 0, 0);
    const co2Tons = Math.max(prediction.co2_tons || 0, 0);
    const credits = Math.max(prediction.credits || 0, 0);

    // Determine risk level based on population
    let riskLevel = 'Low';
    if (predictedPopulation > 4500) riskLevel = 'High';
    else if (predictedPopulation > 3500) riskLevel = 'Moderate';

    // Generate recommendation
    const recommendation = buildGrowthRecommendation(readings, riskLevel);

    // Create signature for transparency
    const signaturePayload = `${farmerId}|${readings.light}|${readings.nitrate}|${readings.iron}|${readings.phosphate}|${readings.temperature}|${readings.ph}|${readings.co2}`;
    const entrySignature = crypto.createHash('sha256').update(signaturePayload).digest('hex');

    // If there is an existing open (unlisted, unclaimed) sensor-derived row for
    // this farmer, update it so credits grow cumulatively on the same lot.
    // Otherwise insert a new growth row. This makes credits increase over time
    // as new sensor readings arrive, and when a farmer lists/sells the lot a
    // new lot will start from zero on the next reading.
    const [openRows] = await pool.query(
      `SELECT id, credits FROM algaegrowth
       WHERE farmer_id = ? AND COALESCE(is_listed_for_sale, 0) = 0 AND claimed_at IS NULL
       ORDER BY created_at DESC LIMIT 1`,
      [farmerId]
    );

    if (openRows.length > 0) {
      const openRow = openRows[0];
      await pool.query(
        `UPDATE algaegrowth SET
           light = ?, nitrate = ?, iron = ?, phosphate = ?, temperature = ?, ph_level = ?, co2_level = ?,
           algae_kg = ?, co2_tons = ?, credits = ?, predicted_population = ?, risk_level = ?, recommendation = ?,
           entry_signature = ?, entry_source = 'sensor_sim', is_verified = 1, created_at = NOW()
         WHERE id = ?`,
        [
          readings.light,
          readings.nitrate,
          readings.iron,
          readings.phosphate,
          readings.temperature,
          readings.ph,
          readings.co2,
          algaeKg,
          co2Tons,
          credits,
          predictedPopulation,
          riskLevel,
          recommendation,
          entrySignature,
          openRow.id
        ]
      );
    } else {
      await pool.query(
        `INSERT INTO algaegrowth (
          farmer_id, light, nitrate, iron, phosphate, temperature, ph_level, co2_level,
          algae_kg, co2_tons, credits, predicted_population, risk_level, recommendation,
          entry_source, entry_signature, is_verified, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
        [
          farmerId,
          readings.light,
          readings.nitrate,
          readings.iron,
          readings.phosphate,
          readings.temperature,
          readings.ph,
          readings.co2,
          algaeKg,
          co2Tons,
          credits,
          predictedPopulation,
          riskLevel,
          recommendation,
          'sensor_sim',
          entrySignature,
          1 // is_verified = true
        ]
      );
    }

    console.log(`✓ Sensor data generated for farmer ${farmerId}: pop=${predictedPopulation.toFixed(2)}, risk=${riskLevel}`);
    return true;
  } catch (error) {
    console.error(`Error generating sensor readings for farmer ${farmerId}:`, error.message);
    return false;
  }
}

async function runSensorSimulation() {
  try {
    const [farmers] = await pool.query('SELECT id FROM farmer LIMIT 100');
    console.log(`🔄 Running sensor simulation for ${farmers.length} farmers...`);

    for (const { id: farmerId } of farmers) {
      await generateSensorReadingsForFarmer(farmerId);
    }

    console.log(`✓ Sensor simulation cycle complete`);
  } catch (error) {
    console.error('Sensor simulation error:', error.message);
  }
}

// Ensure database schema is up-to-date
async function runMigrations() {
  try {
    // Add credits_at_listing column if it doesn't exist (for delta tracking)
    await pool.query(`
      ALTER TABLE algaegrowth
      ADD COLUMN credits_at_listing DOUBLE DEFAULT NULL
    `);
    console.log(`✓ Added credits_at_listing column`);
  } catch (error) {
    if (error.code === 'ER_DUP_FIELDNAME') {
      // Column already exists, skip
      console.log(`✓ credits_at_listing column already exists`);
    } else {
      console.error('Migration error:', error.message);
    }
  }
}

// Start sensor simulator only when explicitly enabled.
if (SENSOR_SIMULATION_ENABLED) {
  setTimeout(async () => {
    console.log(`📊 Starting sensor simulator (interval: ${SENSOR_SIMULATION_INTERVAL_SECONDS}s)`);
    await backfillSensorRecommendations();
    await runSensorSimulation(); // Run once immediately
    setInterval(runSensorSimulation, SENSOR_SIMULATION_INTERVAL_SECONDS * 1000);
  }, 5000);
} else {
  console.log('📊 Sensor simulator disabled (set SENSOR_SIMULATION_ENABLED=true to enable)');
}

app.listen(port, async () => {
  console.log(`CO2NECT API running on http://localhost:${port}`);
  await runMigrations();
});
