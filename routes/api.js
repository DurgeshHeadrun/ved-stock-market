const express = require('express');
const router = express.Router();
const nodemailer = require('nodemailer');
const https = require('https');

// Helper: Indian market hours check (IST = UTC+5:30)
function getMarketStatus() {
  const now = new Date();
  const ist = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
  const day = ist.getDay(); // 0=Sun, 6=Sat
  const hours = ist.getHours();
  const minutes = ist.getMinutes();
  const timeInMin = hours * 60 + minutes;

  const open = 9 * 60 + 15;   // 9:15 AM
  const close = 15 * 60 + 30; // 3:30 PM
  const preOpen = 9 * 60;     // 9:00 AM

  if (day === 0 || day === 6) {
    return { status: 'closed', message: 'Market closed (Weekend)', color: 'red' };
  }
  if (timeInMin >= preOpen && timeInMin < open) {
    return { status: 'pre-open', message: 'Pre-Open Session', color: 'orange' };
  }
  if (timeInMin >= open && timeInMin <= close) {
    return { status: 'open', message: 'Market Open', color: 'green' };
  }
  return { status: 'closed', message: 'Market Closed', color: 'red' };
}

// GET /api/market-status
router.get('/market-status', (req, res) => {
  res.json(getMarketStatus());
});

// Live market data — NSE India (NIFTY/VIX) + Yahoo Finance v8 (SENSEX)
let _mktCache = { data: null, ts: 0 };

function httpsGet(url, headers) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers }, (r) => {
      let d = '';
      r.on('data', c => d += c);
      r.on('end', () => { try { resolve(JSON.parse(d)); } catch (e) { reject(e); } });
    }).on('error', reject);
  });
}

router.get('/market-data', async (req, res) => {
  const now = Date.now();
  if (_mktCache.data && now - _mktCache.ts < 30000) {
    return res.json(_mktCache.data);
  }

  try {
    const fmt = (v) => v != null ? parseFloat(v).toFixed(2) : null;

    const [nseData, sensexData] = await Promise.all([
      httpsGet('https://www.nseindia.com/api/allIndices', {
        'User-Agent': 'Mozilla/5.0',
        'Accept': 'application/json',
        'Referer': 'https://www.nseindia.com/'
      }),
      httpsGet('https://query2.finance.yahoo.com/v8/finance/chart/%5EBSESN?interval=1m&range=1d', {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': '*/*'
      })
    ]);

    const indices = nseData.data || [];
    const idx = (name) => indices.find(i => i.indexSymbol === name);

    const n50  = idx('NIFTY 50');
    const nbnk = idx('NIFTY BANK');
    const vix  = idx('INDIA VIX');
    const smeta = sensexData.chart?.result?.[0]?.meta;
    const sensexChg = smeta ? smeta.regularMarketPrice - smeta.previousClose : null;

    const result = {
      nifty:     { price: fmt(n50?.last),  change: fmt(n50?.variation),  pct: fmt(n50?.percentChange)  },
      banknifty: { price: fmt(nbnk?.last), change: fmt(nbnk?.variation), pct: fmt(nbnk?.percentChange) },
      sensex:    { price: fmt(smeta?.regularMarketPrice), change: fmt(sensexChg), pct: fmt(sensexChg && smeta?.previousClose ? (sensexChg / smeta.previousClose) * 100 : null) },
      vix:       { price: fmt(vix?.last),  change: fmt(vix?.variation),  pct: fmt(vix?.percentChange)  },
    };

    _mktCache = { data: result, ts: now };
    res.json(result);
  } catch (_) {
    if (_mktCache.data) return res.json(_mktCache.data);
    res.status(500).json({ error: 'fetch_failed' });
  }
});

// GET /api/whatsapp?msg=...
router.get('/whatsapp', (req, res) => {
  const number = process.env.WHATSAPP_NUMBER || '918726364329';
  const defaultMsg = 'Namaste Ved Sir, I am interested in your trading courses. Please guide me.';
  const msg = encodeURIComponent(req.query.msg || defaultMsg);
  res.redirect(`https://wa.me/${number}?text=${msg}`);
});

// POST /api/contact
router.post('/contact', async (req, res) => {
  const { name, email, phone, message, subject } = req.body;

  if (!name || !phone || !message) {
    return res.status(400).json({ success: false, message: 'Name, phone and message are required.' });
  }

  // Send email if credentials exist
  if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    try {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
      });

      await transporter.sendMail({
        from: `"VSME Website" <${process.env.EMAIL_USER}>`,
        to: process.env.EMAIL_TO || process.env.EMAIL_USER,
        subject: `New Inquiry: ${subject || 'General'} - ${name}`,
        html: `
          <h2>New Contact Inquiry - VSME Website</h2>
          <table style="border-collapse:collapse;width:100%">
            <tr><td style="padding:8px;border:1px solid #ddd"><strong>Name</strong></td><td style="padding:8px;border:1px solid #ddd">${name}</td></tr>
            <tr><td style="padding:8px;border:1px solid #ddd"><strong>Email</strong></td><td style="padding:8px;border:1px solid #ddd">${email || 'Not provided'}</td></tr>
            <tr><td style="padding:8px;border:1px solid #ddd"><strong>Phone</strong></td><td style="padding:8px;border:1px solid #ddd">${phone}</td></tr>
            <tr><td style="padding:8px;border:1px solid #ddd"><strong>Subject</strong></td><td style="padding:8px;border:1px solid #ddd">${subject || 'General Inquiry'}</td></tr>
            <tr><td style="padding:8px;border:1px solid #ddd"><strong>Message</strong></td><td style="padding:8px;border:1px solid #ddd">${message}</td></tr>
          </table>
        `
      });
    } catch (err) {
      console.error('Email error:', err.message);
    }
  }

  res.json({ success: true, message: 'Your inquiry has been received. We will contact you within 24 hours.' });
});

// POST /api/enroll
router.post('/enroll', async (req, res) => {
  const { name, phone, email, course, experience } = req.body;

  if (!name || !phone || !course) {
    return res.status(400).json({ success: false, message: 'Name, phone and course are required.' });
  }

  if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    try {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
      });

      await transporter.sendMail({
        from: `"VSME Website" <${process.env.EMAIL_USER}>`,
        to: process.env.EMAIL_TO || process.env.EMAIL_USER,
        subject: `Course Enrollment Request: ${course} - ${name}`,
        html: `
          <h2>New Course Enrollment - VSME</h2>
          <table style="border-collapse:collapse;width:100%">
            <tr><td style="padding:8px;border:1px solid #ddd"><strong>Name</strong></td><td style="padding:8px;border:1px solid #ddd">${name}</td></tr>
            <tr><td style="padding:8px;border:1px solid #ddd"><strong>Phone</strong></td><td style="padding:8px;border:1px solid #ddd">${phone}</td></tr>
            <tr><td style="padding:8px;border:1px solid #ddd"><strong>Email</strong></td><td style="padding:8px;border:1px solid #ddd">${email || 'Not provided'}</td></tr>
            <tr><td style="padding:8px;border:1px solid #ddd"><strong>Course</strong></td><td style="padding:8px;border:1px solid #ddd">${course}</td></tr>
            <tr><td style="padding:8px;border:1px solid #ddd"><strong>Experience</strong></td><td style="padding:8px;border:1px solid #ddd">${experience || 'Beginner'}</td></tr>
          </table>
        `
      });
    } catch (err) {
      console.error('Email error:', err.message);
    }
  }

  res.json({ success: true, message: 'Enrollment request received! We will call you within 24 hours to confirm your seat.' });
});

// POST /api/newsletter
router.post('/newsletter', (req, res) => {
  const { email } = req.body;
  if (!email || !email.includes('@')) {
    return res.status(400).json({ success: false, message: 'Valid email required.' });
  }
  // In production: store to database or email marketing service
  res.json({ success: true, message: 'You have been subscribed to VSME daily market updates.' });
});

module.exports = router;
