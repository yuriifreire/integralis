const { Mensalidade, Aluno, Plano } = require('../models');
const { Op } = require('sequelize');

/**
 * Create initial mensalidade when student is assigned to a plan
 */
/**
 * Create initial mensalidade when student is assigned to a plan
 */
const criarMensalidadeInicial = async (alunoId, planoId) => {
    try {
        const plano = await Plano.findByPk(planoId);
        if (!plano) {
            throw new Error('Plano não encontrado');
        }

        const aluno = await Aluno.findByPk(alunoId);
        if (!aluno) {
            throw new Error('Aluno não encontrado');
        }

        // Calculate due date based on entry date (data_matricula)
        const dataMatricula = new Date(aluno.data_matricula || new Date());
        let vencimento = new Date(dataMatricula);

        // Add days based on frequency (Pay at end of period logic as requested)
        switch (plano.frequencia) {
            case 'mensal':
                vencimento.setDate(vencimento.getDate() + 30);
                break;
            case 'trimestral':
                vencimento.setDate(vencimento.getDate() + 90);
                break;
            case 'anual':
                vencimento.setDate(vencimento.getDate() + 365);
                break;
            default:
                vencimento.setDate(vencimento.getDate() + 30);
        }

        const mensalidade = await Mensalidade.create({
            aluno_id: alunoId,
            plano_id: planoId,
            valor: plano.valor,
            vencimento: vencimento,
            status: 'pendente'
        });

        return mensalidade;
    } catch (error) {
        console.error('Erro ao criar mensalidade inicial:', error);
        throw error;
    }
};

/**
 * Create next mensalidade after payment
 */
const criarProximaMensalidade = async (mensalidadeAtual) => {
    try {
        const mensalidade = await Mensalidade.findByPk(mensalidadeAtual.id, {
            include: [{ model: Plano, as: 'plano' }]
        });

        if (!mensalidade) {
            throw new Error('Mensalidade não encontrada');
        }

        const { plano } = mensalidade;
        const vencimentoAtual = new Date(mensalidade.vencimento);
        let proximoVencimento;

        // Calculate next due date based on plan frequency
        switch (plano.frequencia) {
            case 'mensal':
                proximoVencimento = new Date(vencimentoAtual.setMonth(vencimentoAtual.getMonth() + 1));
                break;
            case 'trimestral':
                proximoVencimento = new Date(vencimentoAtual.setMonth(vencimentoAtual.getMonth() + 3));
                break;
            case 'anual':
                proximoVencimento = new Date(vencimentoAtual.setFullYear(vencimentoAtual.getFullYear() + 1));
                break;
            default:
                proximoVencimento = new Date(vencimentoAtual.setMonth(vencimentoAtual.getMonth() + 1));
        }

        const novaMensalidade = await Mensalidade.create({
            aluno_id: mensalidade.aluno_id,
            plano_id: mensalidade.plano_id,
            valor: plano.valor,
            vencimento: proximoVencimento,
            status: 'pendente'
        });

        return novaMensalidade;
    } catch (error) {
        console.error('Erro ao criar próxima mensalidade:', error);
        throw error;
    }
};

/**
 * Update overdue mensalidades status
 */
const atualizarMensalidadesAtrasadas = async () => {
    try {
        const hoje = new Date();
        hoje.setHours(0, 0, 0, 0);

        const result = await Mensalidade.update(
            { status: 'atrasado' },
            {
                where: {
                    vencimento: { [Op.lt]: hoje },
                    status: 'pendente'
                }
            }
        );

        console.log(`✅ ${result[0]} mensalidades atualizadas para 'atrasado'`);
        return result[0];
    } catch (error) {
        console.error('Erro ao atualizar mensalidades atrasadas:', error);
        throw error;
    }
};

module.exports = {
    criarMensalidadeInicial,
    criarProximaMensalidade,
    atualizarMensalidadesAtrasadas
};
