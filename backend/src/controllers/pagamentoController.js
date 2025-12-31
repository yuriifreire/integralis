const { Pagamento, Mensalidade, Aluno, Plano } = require('../models');
const { gerarPagamentoPix, gerarPagamentoCartao } = require('../services/paymentService');
const { criarProximaMensalidade } = require('../services/mensalidadeService');

/**
 * List all payments with filters
 */
const listarPagamentos = async (req, res) => {
    try {
        const { metodo, mensalidade_id, page = 1, limit = 10 } = req.query;

        const where = {};

        if (metodo) {
            where.metodo = metodo;
        }

        if (mensalidade_id) {
            where.mensalidade_id = mensalidade_id;
        }

        const offset = (page - 1) * limit;

        const { count, rows } = await Pagamento.findAndCountAll({
            where,
            include: [{
                model: Mensalidade,
                as: 'mensalidade',
                include: [
                    { model: Aluno, as: 'aluno' },
                    { model: Plano, as: 'plano' }
                ]
            }],
            limit: parseInt(limit),
            offset: parseInt(offset),
            order: [['data_pagamento', 'DESC']]
        });

        res.json({
            pagamentos: rows,
            total: count,
            page: parseInt(page),
            totalPages: Math.ceil(count / limit)
        });
    } catch (error) {
        console.error('Error in listarPagamentos:', error);
        res.status(500).json({ error: { message: 'Erro ao listar pagamentos' } });
    }
};

/**
 * Generate Pix payment
 */
const gerarPix = async (req, res) => {
    try {
        const { mensalidade_id } = req.body;

        // Validate mensalidade
        const mensalidade = await Mensalidade.findByPk(mensalidade_id, {
            include: [
                { model: Aluno, as: 'aluno' },
                { model: Plano, as: 'plano' }
            ]
        });

        if (!mensalidade) {
            return res.status(404).json({ error: { message: 'Mensalidade não encontrada' } });
        }

        if (mensalidade.status === 'pago') {
            return res.status(400).json({ error: { message: 'Mensalidade já foi paga' } });
        }

        // Generate Pix payment
        const pixData = await gerarPagamentoPix({
            valor: parseFloat(mensalidade.valor),
            descricao: `Mensalidade ${mensalidade.plano.nome} - ${mensalidade.aluno.nome}`,
            mensalidadeId: mensalidade_id
        });

        res.json({
            message: 'Pagamento Pix gerado com sucesso',
            pix: pixData
        });
    } catch (error) {
        console.error('Error in gerarPix:', error);
        res.status(500).json({ error: { message: 'Erro ao gerar pagamento Pix' } });
    }
};

/**
 * Generate Credit Card payment
 */
const gerarCartao = async (req, res) => {
    try {
        const { mensalidade_id } = req.body;

        // Validate mensalidade
        const mensalidade = await Mensalidade.findByPk(mensalidade_id, {
            include: [
                { model: Aluno, as: 'aluno' },
                { model: Plano, as: 'plano' }
            ]
        });

        if (!mensalidade) {
            return res.status(404).json({ error: { message: 'Mensalidade não encontrada' } });
        }

        if (mensalidade.status === 'pago') {
            return res.status(400).json({ error: { message: 'Mensalidade já foi paga' } });
        }

        // Generate card payment
        const cardData = await gerarPagamentoCartao({
            valor: parseFloat(mensalidade.valor),
            descricao: `Mensalidade ${mensalidade.plano.nome} - ${mensalidade.aluno.nome}`,
            mensalidadeId: mensalidade_id
        });

        res.json({
            message: 'Pagamento com cartão gerado com sucesso',
            payment: cardData
        });
    } catch (error) {
        console.error('Error in gerarCartao:', error);
        res.status(500).json({ error: { message: 'Erro ao gerar pagamento com cartão' } });
    }
};

/**
 * Register a payment
 */
const registrarPagamento = async (req, res) => {
    try {
        const { mensalidade_id, metodo, valor, transacao_id, observacoes } = req.body;

        // Validate required fields
        if (!mensalidade_id || !metodo || !valor) {
            return res.status(400).json({
                error: { message: 'Mensalidade, método e valor são obrigatórios' }
            });
        }

        // Validate mensalidade
        const mensalidade = await Mensalidade.findByPk(mensalidade_id);
        if (!mensalidade) {
            return res.status(404).json({ error: { message: 'Mensalidade não encontrada' } });
        }

        // Create payment
        const pagamento = await Pagamento.create({
            mensalidade_id,
            metodo,
            valor,
            transacao_id,
            observacoes,
            data_pagamento: new Date()
        });

        // Update mensalidade status to 'pago'
        await mensalidade.update({ status: 'pago' });

        // Create next mensalidade
        try {
            await criarProximaMensalidade(mensalidade);
        } catch (error) {
            console.error('Error creating next mensalidade:', error);
            // Don't fail the payment if next mensalidade creation fails
        }

        // Fetch complete payment data
        const pagamentoCompleto = await Pagamento.findByPk(pagamento.id, {
            include: [{
                model: Mensalidade,
                as: 'mensalidade',
                include: [
                    { model: Aluno, as: 'aluno' },
                    { model: Plano, as: 'plano' }
                ]
            }]
        });

        res.status(201).json({
            message: 'Pagamento registrado com sucesso',
            pagamento: pagamentoCompleto
        });
    } catch (error) {
        console.error('Error in registrarPagamento:', error);
        res.status(500).json({ error: { message: 'Erro ao registrar pagamento' } });
    }
};

/**
 * Webhook to receive payment confirmation
 */
const webhookPagamento = async (req, res) => {
    try {
        // This endpoint receives payment confirmation from payment gateways
        // Implementation depends on the specific gateway (Efi Pay, Stripe, etc.)

        const { transacao_id, status, mensalidade_id } = req.body;

        if (status === 'approved' || status === 'paid') {
            // Find mensalidade
            const mensalidade = await Mensalidade.findByPk(mensalidade_id);

            if (mensalidade && mensalidade.status !== 'pago') {
                // Register payment automatically
                await Pagamento.create({
                    mensalidade_id,
                    metodo: 'pix', // or determine from webhook data
                    valor: mensalidade.valor,
                    transacao_id,
                    observacoes: 'Pagamento confirmado via webhook',
                    data_pagamento: new Date()
                });

                // Update mensalidade
                await mensalidade.update({ status: 'pago' });

                // Create next mensalidade
                await criarProximaMensalidade(mensalidade);
            }
        }

        res.json({ received: true });
    } catch (error) {
        console.error('Error in webhookPagamento:', error);
        res.status(500).json({ error: { message: 'Erro ao processar webhook' } });
    }
};

module.exports = {
    listarPagamentos,
    gerarPix,
    gerarCartao,
    registrarPagamento,
    webhookPagamento
};
