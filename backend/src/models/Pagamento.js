const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Pagamento = sequelize.define('Pagamento', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    mensalidade_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'mensalidades',
            key: 'id'
        }
    },
    metodo: {
        type: DataTypes.ENUM('cartao', 'pix', 'dinheiro', 'transferencia'),
        defaultValue: 'pix'
    },
    valor: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        validate: {
            min: 0
        }
    },
    data_pagamento: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    },
    transacao_id: {
        type: DataTypes.STRING(255),
        allowNull: true
    },
    observacoes: {
        type: DataTypes.TEXT,
        allowNull: true
    }
}, {
    tableName: 'pagamentos',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false
});

module.exports = Pagamento;
