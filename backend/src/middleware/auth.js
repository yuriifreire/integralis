const jwt = require('jsonwebtoken');
const { Usuario } = require('../models');

const auth = async (req, res, next) => {
    try {
        // Get token from header
        const token = req.header('Authorization')?.replace('Bearer ', '');

        if (!token) {
            return res.status(401).json({ error: { message: 'Acesso negado. Token não fornecido.' } });
        }

        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Find user
        const usuario = await Usuario.findByPk(decoded.id);

        if (!usuario || !usuario.ativo) {
            return res.status(401).json({ error: { message: 'Token inválido ou usuário inativo.' } });
        }

        // Attach user to request
        req.usuario = {
            id: usuario.id,
            nome: usuario.nome,
            email: usuario.email,
            role: usuario.role
        };

        next();
    } catch (error) {
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({ error: { message: 'Token inválido.' } });
        }
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ error: { message: 'Token expirado.' } });
        }
        res.status(500).json({ error: { message: 'Erro ao autenticar.' } });
    }
};

// Middleware to check if user is admin
const isAdmin = (req, res, next) => {
    if (req.usuario.role !== 'admin') {
        return res.status(403).json({ error: { message: 'Acesso negado. Apenas administradores.' } });
    }
    next();
};

module.exports = { auth, isAdmin };
