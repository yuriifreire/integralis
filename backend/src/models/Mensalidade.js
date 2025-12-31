const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Mensalidade = sequelize.define('Mensalidade', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    aluno_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'alunos',
            key: 'id'
        }
    },
    plano_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'planos',
            key: 'id'
        }
    },
    valor: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        validate: {
            min: 0
        }
    },
    vencimento: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },
    status: {
        type: DataTypes.ENUM('pago', 'pendente', 'atrasado'),
        defaultValue: 'pendente'
    }
}, {
    tableName: 'mensalidades',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
});

module.exports = Mensalidade;
