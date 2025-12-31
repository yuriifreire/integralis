const Usuario = require('./Usuario');
const Plano = require('./Plano');
const Aluno = require('./Aluno');
const Mensalidade = require('./Mensalidade');
const Pagamento = require('./Pagamento');

// Define relationships

// Aluno - Plano (Many-to-One)
Aluno.belongsTo(Plano, {
    foreignKey: 'plano_id',
    as: 'plano'
});
Plano.hasMany(Aluno, {
    foreignKey: 'plano_id',
    as: 'alunos'
});

// Mensalidade - Aluno (Many-to-One)
Mensalidade.belongsTo(Aluno, {
    foreignKey: 'aluno_id',
    as: 'aluno'
});
Aluno.hasMany(Mensalidade, {
    foreignKey: 'aluno_id',
    as: 'mensalidades'
});

// Mensalidade - Plano (Many-to-One)
Mensalidade.belongsTo(Plano, {
    foreignKey: 'plano_id',
    as: 'plano'
});
Plano.hasMany(Mensalidade, {
    foreignKey: 'plano_id',
    as: 'mensalidades'
});

// Pagamento - Mensalidade (Many-to-One)
Pagamento.belongsTo(Mensalidade, {
    foreignKey: 'mensalidade_id',
    as: 'mensalidade'
});
Mensalidade.hasMany(Pagamento, {
    foreignKey: 'mensalidade_id',
    as: 'pagamentos'
});

module.exports = {
    Usuario,
    Plano,
    Aluno,
    Mensalidade,
    Pagamento
};
