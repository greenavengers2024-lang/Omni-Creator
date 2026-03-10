const express = require('express');
const { generateContent, getGenerations } = require('../controllers/ai');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/generate', protect, generateContent);
router.get('/generations', protect, getGenerations);

module.exports = router;
