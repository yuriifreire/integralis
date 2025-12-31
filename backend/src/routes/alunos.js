const express = require('express');
const router = express.Router();
const {
    listarAlunos,
    obterAluno,
    criarAluno,
    atualizarAluno,
    deletarAluno
} = require('../controllers/alunoController');
const { auth } = require('../middleware/auth');

// All routes are protected
router.use(auth);

router.get('/', listarAlunos);
router.get('/:id', obterAluno);
router.post('/', criarAluno);
router.put('/:id', atualizarAluno);
router.delete('/:id', deletarAluno);

module.exports = router;
