const { Aluno, Plano, Mensalidade, Pagamento } = require('../models');
const { Op } = require('sequelize');
const { sequelize } = require('../config/database');

/**
 * Get dashboard statistics
 */
const getEstatisticas = async (req, res) => {
    try {
        const hoje = new Date();
        const primeiroDiaMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
        const ultimoDiaMes = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0);

        // Active students count
        const alunosAtivos = await Aluno.count({ where: { ativo: true } });

        // Revenue of current month
        const receitaMes = await Pagamento.sum('valor', {
            where: {
                data_pagamento: {
                    [Op.between]: [primeiroDiaMes, ultimoDiaMes]
                }
            }
        }) || 0;

        // Overdue mensalidades count
        const mensalidadesAtrasadas = await Mensalidade.count({
            where: { status: 'atrasado' }
        });

        // New students in the last 30 days
        const trintaDiasAtras = new Date();
        trintaDiasAtras.setDate(trintaDiasAtras.getDate() - 30);

        const novosAlunos = await Aluno.count({
            where: {
                data_matricula: {
                    [Op.gte]: trintaDiasAtras
                }
            }
        });

        // Total pending mensalidades value
        const valoPendente = await Mensalidade.sum('valor', {
            where: { status: { [Op.in]: ['pendente', 'atrasado'] } }
        }) || 0;

        res.json({
            estatisticas: {
                alunosAtivos,
                receitaMes: parseFloat(receitaMes).toFixed(2),
                mensalidadesAtrasadas,
                novosAlunos,
                valorPendente: parseFloat(valoPendente).toFixed(2)
            }
        });
    } catch (error) {
        console.error('Error in getEstatisticas:', error);
        res.status(500).json({ error: { message: 'Erro ao buscar estatísticas' } });
    }
};

/**
 * Get monthly revenue chart data
 */
const getReceitaMensal = async (req, res) => {
    try {
        const { ano = new Date().getFullYear() } = req.query;

        // Get monthly revenue for the specified year
        const receita = await Pagamento.findAll({
            attributes: [
                [sequelize.fn('MONTH', sequelize.col('data_pagamento')), 'mes'],
                [sequelize.fn('SUM', sequelize.col('valor')), 'total']
            ],
            where: {
                data_pagamento: {
                    [Op.between]: [
                        new Date(ano, 0, 1),
                        new Date(ano, 11, 31, 23, 59, 59)
                    ]
                }
            },
            group: [sequelize.fn('MONTH', sequelize.col('data_pagamento'))],
            raw: true
        });

        // Fill all months (1-12) with data
        const meses = [
            'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
            'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'
        ];

        const dadosReceita = meses.map((nome, index) => {
            const mesData = receita.find(r => parseInt(r.mes) === index + 1);
            return {
                mes: nome,
                valor: mesData ? parseFloat(mesData.total) : 0
            };
        });

        res.json({ receita: dadosReceita });
    } catch (error) {
        console.error('Error in getReceitaMensal:', error);
        res.status(500).json({ error: { message: 'Erro ao buscar receita mensal' } });
    }
};

/**
 * Get students distribution by plan
 */
const getAlunosPorPlano = async (req, res) => {
    try {
        const distribuicao = await Aluno.findAll({
            attributes: [
                [sequelize.fn('COUNT', sequelize.col('Aluno.id')), 'total']
            ],
            include: [{
                model: Plano,
                as: 'plano',
                attributes: ['id', 'nome']
            }],
            where: { ativo: true },
            group: ['plano.id'],
            raw: true
        });

        // Also count students without plan
        const semPlano = await Aluno.count({
            where: { ativo: true, plano_id: null }
        });

        const dados = distribuicao.map(d => ({
            plano: d['plano.nome'] || 'Sem Plano',
            total: parseInt(d.total)
        }));

        if (semPlano > 0) {
            dados.push({ plano: 'Sem Plano', total: semPlano });
        }

        res.json({ distribuicao: dados });
    } catch (error) {
        console.error('Error in getAlunosPorPlano:', error);
        res.status(500).json({ error: { message: 'Erro ao buscar distribuição de alunos' } });
    }
};

/**
 * Get overdue mensalidades summary
 */
const getInadimplencia = async (req, res) => {
    try {
        const hoje = new Date();

        // Group overdue by days
        const atrasadas = await Mensalidade.findAll({
            where: {
                status: 'atrasado',
                vencimento: { [Op.lt]: hoje }
            },
            include: [
                { model: Aluno, as: 'aluno', attributes: ['nome'] },
                { model: Plano, as: 'plano', attributes: ['nome'] }
            ],
            order: [['vencimento', 'ASC']],
            limit: 10
        });

        const dados = atrasadas.map(m => {
            const diasAtraso = Math.floor((hoje - new Date(m.vencimento)) / (1000 * 60 * 60 * 24));
            return {
                id: m.id,
                aluno: m.aluno.nome,
                plano: m.plano.nome,
                valor: parseFloat(m.valor),
                vencimento: m.vencimento,
                diasAtraso
            };
        });

        res.json({ inadimplencia: dados });
    } catch (error) {
        console.error('Error in getInadimplencia:', error);
        res.status(500).json({ error: { message: 'Erro ao buscar inadimplência' } });
    }
};

module.exports = {
    getEstatisticas,
    getReceitaMensal,
    getAlunosPorPlano,
    getInadimplencia
};
