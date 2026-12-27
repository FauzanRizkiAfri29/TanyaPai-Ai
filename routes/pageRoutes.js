const express = require('express');
const pageController = require('../controllers/pageController');
const chatController = require('../controllers/chatController');
const materiController = require('../controllers/materiController');
const soalController = require('../controllers/soalController');
const riwayatController = require('../controllers/riwayatController');
const kuisController = require('../controllers/kuisController');

const router = express.Router();

router.get('/', pageController.home);
router.get('/chat', chatController.renderChatPage);
router.get('/guru/materi', materiController.renderMateriPage);
router.get('/guru/soal', soalController.renderSoalPage);
router.get('/guru/riwayat', riwayatController.renderRiwayatPage);
router.get('/kuis', kuisController.renderKuisPage);
router.get('/demo/escaping', pageController.demoEscaping);

module.exports = router;