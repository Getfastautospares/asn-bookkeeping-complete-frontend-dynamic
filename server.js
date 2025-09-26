
// server.js (ASN Pro+)
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const rateLimit = require('express-rate-limit');

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || 'changeme-super-secret';
const ALLOW_ORIGIN = process.env.ALLOW_ORIGIN || null;

app.set('trust proxy', 1);
app.use(express.json({ limit: '1mb' }));

if (ALLOW_ORIGIN) {
  app.use(cors({ origin: ALLOW_ORIGIN, methods: ['GET','POST'] }));
}

const limiter = rateLimit({ windowMs: 60 * 1000, max: 60 });
app.use(limiter);

// Data paths
const DATA_DIR = path.join(__dirname, 'data');
const ENQ_FILE = path.join(DATA_DIR, 'enquiries.json');
const CHAT_FILE = path.join(DATA_DIR, 'chat_leads.json');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(ENQ_FILE)) fs.writeFileSync(ENQ_FILE, '[]');
if (!fs.existsSync(CHAT_FILE)) fs.writeFileSync(CHAT_FILE, '[]');

const readJson = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return []; } };
const writeJson = (f, rows) => fs.writeFileSync(f, JSON.stringify(rows, null, 2));

// Health
app.get('/health', (req,res)=> res.json({ ok:true }));

// Save enquiry
app.post('/api/enquiry', (req,res)=>{
  const b = req.body || {};
  const lead = {
    id: `enq_${Date.now()}`,
    created_at: new Date().toISOString(),
    ip: req.headers['x-forwarded-for'] || req.socket.remoteAddress || '',
    name: b.name || '', email: b.email || '', phone: b.phone || '', company: b.company || '',
    message: b.message || '', volume: b.volume || '',
    services: Array.isArray(b.services) ? b.services.join('; ') : (b.services || ''),
    gclid: b.gclid || '', utm_source: b.utm_source || '', utm_campaign: b.utm_campaign || '',
    utm_medium: b.utm_medium || '', utm_term: b.utm_term || '', utm_content: b.utm_content || ''
  };
  const rows = readJson(ENQ_FILE); rows.push(lead); writeJson(ENQ_FILE, rows);
  res.json({ ok:true, id: lead.id });
});

// Save chat lead
app.post('/api/asn-chat/lead', (req,res)=>{
  const b = req.body || {};
  const row = {
    id: `chat_${Date.now()}`,
    created_at: new Date().toISOString(),
    ip: req.headers['x-forwarded-for'] || req.socket.remoteAddress || '',
    name: b.name || '', phone: b.phone || '', question: b.question || ''
  };
  const rows = readJson(CHAT_FILE); rows.push(row); writeJson(CHAT_FILE, rows);
  res.json({ ok:true, id: row.id });
});

// Admin auth
function requireAdmin(req,res,next){
  const token = req.headers['x-admin-token'] || req.query.token || '';
  if (token !== ADMIN_TOKEN) return res.status(401).json({ error: 'Unauthorized' });
  next();
}

// Admin APIs
app.get('/api/admin/enquiries', requireAdmin, (req,res)=> res.json(readJson(ENQ_FILE)));
app.get('/api/admin/chat-leads', requireAdmin, (req,res)=> res.json(readJson(CHAT_FILE)));
app.get('/api/admin/enquiries.csv', requireAdmin, (req,res)=> csvDownload(res, readJson(ENQ_FILE), 'enquiries.csv'));
app.get('/api/admin/chat-leads.csv', requireAdmin, (req,res)=> csvDownload(res, readJson(CHAT_FILE), 'chat-leads.csv'));

function csvDownload(res, rows, filename){
  const headers = rows.length ? Array.from(new Set(rows.flatMap(r => Object.keys(r)))) : ['id','created_at'];
  const esc = v => {
    if (v === null || v === undefined) return '';
    const s = String(v).replace(/"/g, '""');
    return /[",\n]/.test(s) ? `"${s}"` : s;
  };
  const csv = [headers.join(',')].concat(rows.map(r => headers.map(h => esc(r[h])).join(','))).join('\n');
  res.setHeader('Content-Type','text/csv');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.send(csv);
}

// Serve frontend + animated Admin UI
app.use(express.static(__dirname));

app.listen(PORT, ()=>{
  console.log(`✅ Server on http://localhost:${PORT}`);
  console.log(`🔐 Admin token: ${ADMIN_TOKEN}`);
});
