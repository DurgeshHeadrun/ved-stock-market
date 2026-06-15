const express = require('express');
const router = express.Router();

const pages = [
  { path: '/',            view: 'index',       title: 'Home | Ved Stock Market Expert' },
  { path: '/about',       view: 'about',       title: 'About Ved Sir | VSME' },
  { path: '/system',      view: 'system',      title: 'VSME Trading System | No Signals, Only System' },
  { path: '/courses',     view: 'courses',     title: 'Courses | VSME Trading Academy' },
  { path: '/live-class',  view: 'live-class',  title: 'Daily Live Market Class | VSME' },
  { path: '/results',     view: 'results',     title: 'Student Results & Case Studies | VSME' },
  { path: '/social-work', view: 'social-work', title: 'Social Work | VSME' },
  { path: '/contact',     view: 'contact',     title: 'Contact & Admission | VSME' },
];

pages.forEach(({ path, view, title }) => {
  router.get(path, (req, res) => res.render(view, { title }));
});

module.exports = router;
