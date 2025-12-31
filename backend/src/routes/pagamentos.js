const express = require('express');
const router = express.Router();
const {
    listarPagamentos,
    gerarPix,
    gerarCartao,
    registrarPagamento,
    webhookPagamento
} = require('../controllers/pagamentoController');
const { auth } = require('../middleware/auth');

// Webhook is public (called by payment gateway)
router.post('/webhook', webhookPagamento);

// All other routes are protected
router.use(auth);

router.get('/', listarPagamentos);
router.post('/gerar-pix', gerarPix);
router.post('/gerar-cartao', gerarCartao);
router.post('/registrar', registrarPagamento);

module.exports = router;
