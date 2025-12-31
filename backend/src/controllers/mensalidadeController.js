const { Mensalidade, Aluno, Plano, Pagamento } = require('../models');
const { Op } = require('sequelize');

/**
 * List all mensalidades with filters
 */
const { atualizarMensalidadesAtrasadas } = require('../services/mensalidadeService');

/**
 * List all mensalidades with filters
 */
const listarMensalidades = async (req, res) => {
    try {
        // Trigger status update check
        await atualizarMensalidadesAtrasadas();

        const { status, aluno_id, mes, ano, page = 1, limit = 10 } = req.query;

        const where = {};

        if (status) {
            where.status = status;
        }

        if (aluno_id) {
            where.aluno_id = aluno_id;
        }

        // Filter by month and year
        if (mes && ano) {
            const startDate = new Date(ano, mes - 1, 1);
            const endDate = new Date(ano, mes, 0);
            where.vencimento = {
                [Op.between]: [startDate, endDate]
            };
        } else if (ano) {
            const startDate = new Date(ano, 0, 1);
            const endDate = new Date(ano, 11, 31);
            where.vencimento = {
                [Op.between]: [startDate, endDate]
            };
        }

        const offset = (page - 1) * limit;

        const { count, rows } = await Mensalidade.findAndCountAll({
            where,
            include: [
                { model: Aluno, as: 'aluno' },
                { model: Plano, as: 'plano' },
                { model: Pagamento, as: 'pagamentos' }
            ],
            limit: parseInt(limit),
            offset: parseInt(offset),
            order: [['vencimento', 'DESC']]
        });

        res.json({
            mensalidades: rows,
            total: count,
            page: parseInt(page),
            totalPages: Math.ceil(count / limit)
        });
    } catch (error) {
        console.error('Error in listarMensalidades:', error);
        res.status(500).json({ error: { message: 'Erro ao listar mensalidades' } });
    }
};

/**
 * Get mensalidade by ID
 */
const obterMensalidade = async (req, res) => {
    try {
        const { id } = req.params;

        const mensalidade = await Mensalidade.findByPk(id, {
            include: [
                { model: Aluno, as: 'aluno' },
                { model: Plano, as: 'plano' },
                { model: Pagamento, as: 'pagamentos' }
            ]
        });

        if (!mensalidade) {
            return res.status(404).json({ error: { message: 'Mensalidade não encontrada' } });
        }

        res.json({ mensalidade });
    } catch (error) {
        console.error('Error in obterMensalidade:', error);
        res.status(500).json({ error: { message: 'Erro ao buscar mensalidade' } });
    }
};

/**
 * Create new mensalidade
 */
const criarMensalidade = async (req, res) => {
    try {
        const { aluno_id, plano_id, valor, vencimento } = req.body;

        // Validate required fields
        if (!aluno_id || !plano_id || !valor || !vencimento) {
            return res.status(400).json({
                error: { message: 'Aluno, plano, valor e vencimento são obrigatórios' }
            });
        }

        // Verify student exists
        const aluno = await Aluno.findByPk(aluno_id);
        if (!aluno) {
            return res.status(404).json({ error: { message: 'Aluno não encontrado' } });
        }

        // Verify plan exists
        const plano = await Plano.findByPk(plano_id);
        if (!plano) {
            return res.status(404).json({ error: { message: 'Plano não encontrado' } });
        }

        // Create mensalidade
        const mensalidade = await Mensalidade.create({
            aluno_id,
            plano_id,
            valor,
            vencimento,
            status: 'pendente'
        });

        // Fetch complete data
        const mensalidadeCompleta = await Mensalidade.findByPk(mensalidade.id, {
            include: [
                { model: Aluno, as: 'aluno' },
                { model: Plano, as: 'plano' }
            ]
        });

        res.status(201).json({
            message: 'Mensalidade criada com sucesso',
            mensalidade: mensalidadeCompleta
        });
    } catch (error) {
        console.error('Error in criarMensalidade:', error);
        res.status(500).json({ error: { message: 'Erro ao criar mensalidade' } });
    }
};

/**
 * Update mensalidade status
 */
const atualizarMensalidade = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, valor, vencimento } = req.body;

        const mensalidade = await Mensalidade.findByPk(id);
        if (!mensalidade) {
            return res.status(404).json({ error: { message: 'Mensalidade não encontrada' } });
        }

        // Update mensalidade
        await mensalidade.update({
            status: status || mensalidade.status,
            valor: valor !== undefined ? valor : mensalidade.valor,
            vencimento: vencimento || mensalidade.vencimento
        });

        // Fetch updated data
        const mensalidadeAtualizada = await Mensalidade.findByPk(id, {
            include: [
                { model: Aluno, as: 'aluno' },
                { model: Plano, as: 'plano' }
            ]
        });

        res.json({
            message: 'Mensalidade atualizada com sucesso',
            mensalidade: mensalidadeAtualizada
        });
    } catch (error) {
        console.error('Error in atualizarMensalidade:', error);
        res.status(500).json({ error: { message: 'Erro ao atualizar mensalidade' } });
    }
};

/**
 * Delete mensalidade
 */
const deletarMensalidade = async (req, res) => {
    try {
        const { id } = req.params;

        const mensalidade = await Mensalidade.findByPk(id);
        if (!mensalidade) {
            return res.status(404).json({ error: { message: 'Mensalidade não encontrada' } });
        }

        // Check if mensalidade has payments
        const pagamentos = await Pagamento.count({ where: { mensalidade_id: id } });
        if (pagamentos > 0) {
            return res.status(400).json({
                error: { message: 'Não é possível deletar mensalidade com pagamentos registrados' }
            });
        }

        await mensalidade.destroy();

        res.json({ message: 'Mensalidade deletada com sucesso' });
    } catch (error) {
        console.error('Error in deletarMensalidade:', error);
        res.status(500).json({ error: { message: 'Erro ao deletar mensalidade' } });
    }
};

module.exports = {
    listarMensalidades,
    obterMensalidade,
    criarMensalidade,
    atualizarMensalidade,
    deletarMensalidade
};
