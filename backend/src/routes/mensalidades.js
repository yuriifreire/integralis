const express = require('express');
const router = express.Router();
const {
    listarMensalidades,
    obterMensalidade,
    criarMensalidade,
    atualizarMensalidade,
    deletarMensalidade
} = require('../controllers/mensalidadeController');
const { auth } = require('../middleware/auth');

// All routes are protected
router.use(auth);

router.get('/', listarMensalidades);
router.get('/:id', obterMensalidade);
router.post('/', criarMensalidade);
router.put('/:id', atualizarMensalidade);
router.delete('/:id', deletarMensalidade);

module.exports = router;
