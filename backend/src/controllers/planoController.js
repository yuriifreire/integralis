const { Plano, Aluno } = require('../models');
const { Op } = require('sequelize');

/**
 * List all plans with filters
 */
const listarPlanos = async (req, res) => {
    try {
        const { ativo, frequencia } = req.query;

        const where = {};

        if (ativo !== undefined) {
            where.ativo = ativo === 'true';
        }

        if (frequencia) {
            where.frequencia = frequencia;
        }

        const planos = await Plano.findAll({
            where,
            order: [['valor', 'ASC']]
        });

        res.json({ planos });
    } catch (error) {
        console.error('Error in listarPlanos:', error);
        res.status(500).json({ error: { message: 'Erro ao listar planos' } });
    }
};

/**
 * Get plan by ID
 */
const obterPlano = async (req, res) => {
    try {
        const { id } = req.params;

        const plano = await Plano.findByPk(id, {
            include: [{
                model: Aluno,
                as: 'alunos',
                where: { ativo: true },
                required: false
            }]
        });

        if (!plano) {
            return res.status(404).json({ error: { message: 'Plano não encontrado' } });
        }

        res.json({ plano });
    } catch (error) {
        console.error('Error in obterPlano:', error);
        res.status(500).json({ error: { message: 'Erro ao buscar plano' } });
    }
};

/**
 * Create new plan
 */
const criarPlano = async (req, res) => {
    try {
        const { nome, valor, descricao, frequencia } = req.body;

        // Validate required fields
        if (!nome || !valor) {
            return res.status(400).json({
                error: { message: 'Nome e valor são obrigatórios' }
            });
        }

        // Validate value
        if (valor <= 0) {
            return res.status(400).json({
                error: { message: 'Valor deve ser maior que zero' }
            });
        }

        // Create plan
        const plano = await Plano.create({
            nome,
            valor,
            descricao,
            frequencia: frequencia || 'mensal'
        });

        res.status(201).json({
            message: 'Plano criado com sucesso',
            plano
        });
    } catch (error) {
        console.error('Error in criarPlano:', error);
        res.status(500).json({ error: { message: 'Erro ao criar plano' } });
    }
};

/**
 * Update plan
 */
const atualizarPlano = async (req, res) => {
    try {
        const { id } = req.params;
        const { nome, valor, descricao, frequencia, ativo } = req.body;

        const plano = await Plano.findByPk(id);
        if (!plano) {
            return res.status(404).json({ error: { message: 'Plano não encontrado' } });
        }

        // Validate value if provided
        if (valor !== undefined && valor <= 0) {
            return res.status(400).json({
                error: { message: 'Valor deve ser maior que zero' }
            });
        }

        // Update plan
        await plano.update({
            nome: nome || plano.nome,
            valor: valor !== undefined ? valor : plano.valor,
            descricao: descricao !== undefined ? descricao : plano.descricao,
            frequencia: frequencia || plano.frequencia,
            ativo: ativo !== undefined ? ativo : plano.ativo
        });

        res.json({
            message: 'Plano atualizado com sucesso',
            plano
        });
    } catch (error) {
        console.error('Error in atualizarPlano:', error);
        res.status(500).json({ error: { message: 'Erro ao atualizar plano' } });
    }
};

/**
 * Delete plan
 */
const deletarPlano = async (req, res) => {
    try {
        const { id } = req.params;

        const plano = await Plano.findByPk(id);
        if (!plano) {
            return res.status(404).json({ error: { message: 'Plano não encontrado' } });
        }

        // Check if plan has active students
        const alunosAtivos = await Aluno.count({
            where: { plano_id: id, ativo: true }
        });

        if (alunosAtivos > 0) {
            return res.status(400).json({
                error: {
                    message: `Não é possível deletar. Há ${alunosAtivos} aluno(s) ativo(s) neste plano.`
                }
            });
        }

        await plano.destroy();

        res.json({ message: 'Plano deletado com sucesso' });
    } catch (error) {
        console.error('Error in deletarPlano:', error);
        res.status(500).json({ error: { message: 'Erro ao deletar plano' } });
    }
};

module.exports = {
    listarPlanos,
    obterPlano,
    criarPlano,
    atualizarPlano,
    deletarPlano
};
