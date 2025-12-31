const jwt = require('jsonwebtoken');
const { Usuario } = require('../models');

/**
 * Register new user
 */
const register = async (req, res) => {
    try {
        const { nome, email, senha, role } = req.body;

        // Validate required fields
        if (!nome || !email || !senha) {
            return res.status(400).json({
                error: { message: 'Nome, email e senha são obrigatórios' }
            });
        }

        // Check if user already exists
        const existingUser = await Usuario.findOne({ where: { email } });
        if (existingUser) {
            return res.status(400).json({
                error: { message: 'Usuário já cadastrado com este email' }
            });
        }

        // Create user (password will be hashed by model hook)
        const usuario = await Usuario.create({
            nome,
            email,
            senha,
            role: role || 'staff'
        });

        // Generate token
        const token = jwt.sign(
            { id: usuario.id, email: usuario.email },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.status(201).json({
            message: 'Usuário criado com sucesso',
            usuario: {
                id: usuario.id,
                nome: usuario.nome,
                email: usuario.email,
                role: usuario.role
            },
            token
        });
    } catch (error) {
        console.error('Error in register:', error);
        res.status(500).json({ error: { message: 'Erro ao registrar usuário' } });
    }
};

/**
 * Login user
 */
const login = async (req, res) => {
    try {
        const { email, senha } = req.body;

        // Validate required fields
        if (!email || !senha) {
            return res.status(400).json({
                error: { message: 'Email e senha são obrigatórios' }
            });
        }

        // Find user
        const usuario = await Usuario.findOne({ where: { email } });
        if (!usuario) {
            return res.status(401).json({
                error: { message: 'Credenciais inválidas' }
            });
        }

        // Check if user is active
        if (!usuario.ativo) {
            return res.status(401).json({
                error: { message: 'Usuário inativo' }
            });
        }

        // Validate password
        const isValidPassword = await usuario.validarSenha(senha);
        if (!isValidPassword) {
            return res.status(401).json({
                error: { message: 'Credenciais inválidas' }
            });
        }

        // Generate token
        const token = jwt.sign(
            { id: usuario.id, email: usuario.email },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.json({
            message: 'Login realizado com sucesso',
            usuario: {
                id: usuario.id,
                nome: usuario.nome,
                email: usuario.email,
                role: usuario.role
            },
            token
        });
    } catch (error) {
        console.error('Error in login:', error);
        res.status(500).json({ error: { message: 'Erro ao fazer login' } });
    }
};

/**
 * Get current user info
 */
const me = async (req, res) => {
    try {
        const usuario = await Usuario.findByPk(req.usuario.id, {
            attributes: ['id', 'nome', 'email', 'role', 'ativo']
        });

        if (!usuario) {
            return res.status(404).json({
                error: { message: 'Usuário não encontrado' }
            });
        }

        res.json({ usuario });
    } catch (error) {
        console.error('Error in me:', error);
        res.status(500).json({ error: { message: 'Erro ao buscar usuário' } });
    }
};

module.exports = {
    register,
    login,
    me
};
