const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const { getReport, exportCsv, exportPdf } = require('../controllers/reportController');

const router = express.Router();

router.use(protect);
router.get('/', getReport);
router.get('/export/csv', exportCsv);
router.get('/export/pdf', exportPdf);

module.exports = router;
