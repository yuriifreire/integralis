const express = require('express');
const router = express.Router();
const {
    getEstatisticas,
    getReceitaMensal,
    getAlunosPorPlano,
    getInadimplencia
} = require('../controllers/dashboardController');
const { auth } = require('../middleware/auth');

// All routes are protected
router.use(auth);

router.get('/estatisticas', getEstatisticas);
router.get('/receita-mensal', getReceitaMensal);
router.get('/alunos-por-plano', getAlunosPorPlano);
router.get('/inadimplencia', getInadimplencia);

module.exports = router;
