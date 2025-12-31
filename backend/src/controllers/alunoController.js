const { Aluno, Plano, Mensalidade } = require('../models');
const { isValidEmail, isValidCPF } = require('../utils/validators');
const { criarMensalidadeInicial } = require('../services/mensalidadeService');
const { Op } = require('sequelize');

/**
 * List all students with filters
 */
const listarAlunos = async (req, res) => {
    try {
        const { ativo, plano_id, search, page = 1, limit = 10 } = req.query;

        const where = {};

        if (ativo !== undefined) {
            where.ativo = ativo === 'true';
        }

        if (plano_id) {
            where.plano_id = plano_id;
        }

        if (search) {
            where[Op.or] = [
                { nome: { [Op.like]: `%${search}%` } },
                { email: { [Op.like]: `%${search}%` } },
                { cpf: { [Op.like]: `%${search}%` } }
            ];
        }

        const offset = (page - 1) * limit;

        const { count, rows } = await Aluno.findAndCountAll({
            where,
            include: [{ model: Plano, as: 'plano' }],
            limit: parseInt(limit),
            offset: parseInt(offset),
            order: [['created_at', 'DESC']]
        });

        res.json({
            alunos: rows,
            total: count,
            page: parseInt(page),
            totalPages: Math.ceil(count / limit)
        });
    } catch (error) {
        console.error('Error in listarAlunos:', error);
        res.status(500).json({ error: { message: 'Erro ao listar alunos' } });
    }
};

/**
 * Get student by ID
 */
const obterAluno = async (req, res) => {
    try {
        const { id } = req.params;

        const aluno = await Aluno.findByPk(id, {
            include: [
                { model: Plano, as: 'plano' },
                {
                    model: Mensalidade,
                    as: 'mensalidades',
                    order: [['vencimento', 'DESC']],
                    limit: 5
                }
            ]
        });

        if (!aluno) {
            return res.status(404).json({ error: { message: 'Aluno não encontrado' } });
        }

        res.json({ aluno });
    } catch (error) {
        console.error('Error in obterAluno:', error);
        res.status(500).json({ error: { message: 'Erro ao buscar aluno' } });
    }
};

/**
 * Create new student
 */
const criarAluno = async (req, res) => {
    try {
        const { nome, email, telefone, cpf, data_nascimento, endereco, plano_id, data_matricula } = req.body;

        // Validate required fields
        if (!nome || !email) {
            return res.status(400).json({
                error: { message: 'Nome e email são obrigatórios' }
            });
        }

        // Validate email
        if (!isValidEmail(email)) {
            return res.status(400).json({
                error: { message: 'Email inválido' }
            });
        }

        // Validate CPF if provided
        if (cpf && !isValidCPF(cpf)) {
            return res.status(400).json({
                error: { message: 'CPF inválido' }
            });
        }

        // Check if email already exists
        const existingAluno = await Aluno.findOne({ where: { email } });
        if (existingAluno) {
            return res.status(400).json({
                error: { message: 'Já existe um aluno cadastrado com este email' }
            });
        }

        // Create student
        const aluno = await Aluno.create({
            nome,
            email,
            telefone,
            cpf,
            data_nascimento,
            endereco,
            plano_id: plano_id || null,
            data_matricula: data_matricula || new Date()
        });

        // If plan is assigned, create initial mensalidade
        if (plano_id) {
            await criarMensalidadeInicial(aluno.id, plano_id);
        }

        // Fetch complete student data
        const alunoCompleto = await Aluno.findByPk(aluno.id, {
            include: [{ model: Plano, as: 'plano' }]
        });

        res.status(201).json({
            message: 'Aluno criado com sucesso',
            aluno: alunoCompleto
        });
    } catch (error) {
        console.error('Error in criarAluno:', error);
        res.status(500).json({ error: { message: 'Erro ao criar aluno' } });
    }
};

/**
 * Update student
 */
const atualizarAluno = async (req, res) => {
    try {
        const { id } = req.params;
        const { nome, email, telefone, cpf, data_nascimento, endereco, plano_id, ativo, data_matricula } = req.body;

        const aluno = await Aluno.findByPk(id);
        if (!aluno) {
            return res.status(404).json({ error: { message: 'Aluno não encontrado' } });
        }

        // Validate email if changed
        if (email && email !== aluno.email && !isValidEmail(email)) {
            return res.status(400).json({ error: { message: 'Email inválido' } });
        }

        // Validate CPF if provided
        if (cpf && cpf !== aluno.cpf && !isValidCPF(cpf)) {
            return res.status(400).json({ error: { message: 'CPF inválido' } });
        }

        // Check if plan changed
        const planChanged = plano_id && plano_id !== aluno.plano_id;

        // Update student
        await aluno.update({
            nome: nome || aluno.nome,
            email: email || aluno.email,
            telefone: telefone !== undefined ? telefone : aluno.telefone,
            cpf: cpf !== undefined ? cpf : aluno.cpf,
            data_nascimento: data_nascimento !== undefined ? data_nascimento : aluno.data_nascimento,
            endereco: endereco !== undefined ? endereco : aluno.endereco,
            plano_id: plano_id !== undefined ? plano_id : aluno.plano_id,
            ativo: ativo !== undefined ? ativo : aluno.ativo,
            data_matricula: data_matricula !== undefined ? data_matricula : aluno.data_matricula
        });

        // If plan changed, create new mensalidade
        if (planChanged) {
            await criarMensalidadeInicial(aluno.id, plano_id);
        }

        // Fetch updated student
        const alunoAtualizado = await Aluno.findByPk(id, {
            include: [{ model: Plano, as: 'plano' }]
        });

        res.json({
            message: 'Aluno atualizado com sucesso',
            aluno: alunoAtualizado
        });
    } catch (error) {
        console.error('Error in atualizarAluno:', error);
        res.status(500).json({ error: { message: 'Erro ao atualizar aluno' } });
    }
};

/**
 * Delete student
 */
const deletarAluno = async (req, res) => {
    try {
        const { id } = req.params;

        const aluno = await Aluno.findByPk(id);
        if (!aluno) {
            return res.status(404).json({ error: { message: 'Aluno não encontrado' } });
        }

        await aluno.destroy();

        res.json({ message: 'Aluno deletado com sucesso' });
    } catch (error) {
        console.error('Error in deletarAluno:', error);
        res.status(500).json({ error: { message: 'Erro ao deletar aluno' } });
    }
};

module.exports = {
    listarAlunos,
    obterAluno,
    criarAluno,
    atualizarAluno,
    deletarAluno
};
