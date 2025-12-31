const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Plano = sequelize.define('Plano', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    nome: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    valor: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        validate: {
            min: 0
        }
    },
    descricao: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    frequencia: {
        type: DataTypes.ENUM('mensal', 'trimestral', 'anual'),
        defaultValue: 'mensal'
    },
    ativo: {
        type: DataTypes.BOOLEAN,
        defaultValue: true
    }
}, {
    tableName: 'planos',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
});

module.exports = Plano;
