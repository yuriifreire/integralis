const express = require('express');
const router = express.Router();

const authRoutes = require('./auth');
const alunoRoutes = require('./alunos');
const planoRoutes = require('./planos');
const mensalidadeRoutes = require('./mensalidades');
const pagamentoRoutes = require('./pagamentos');
const dashboardRoutes = require('./dashboard');

// Mount routes
router.use('/auth', authRoutes);
router.use('/alunos', alunoRoutes);
router.use('/planos', planoRoutes);
router.use('/mensalidades', mensalidadeRoutes);
router.use('/pagamentos', pagamentoRoutes);
router.use('/dashboard', dashboardRoutes);

// API info endpoint
router.get('/', (req, res) => {
    res.json({
        message: 'Integralis API',
        version: '1.0.0',
        endpoints: {
            auth: '/api/auth',
            alunos: '/api/alunos',
            planos: '/api/planos',
            mensalidades: '/api/mensalidades',
            pagamentos: '/api/pagamentos',
            dashboard: '/api/dashboard'
        }
    });
});

module.exports = router;
