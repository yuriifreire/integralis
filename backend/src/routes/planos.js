const express = require('express');
const router = express.Router();
const {
    listarPlanos,
    obterPlano,
    criarPlano,
    atualizarPlano,
    deletarPlano
} = require('../controllers/planoController');
const { auth } = require('../middleware/auth');

// All routes are protected
router.use(auth);

router.get('/', listarPlanos);
router.get('/:id', obterPlano);
router.post('/', criarPlano);
router.put('/:id', atualizarPlano);
router.delete('/:id', deletarPlano);

module.exports = router;
