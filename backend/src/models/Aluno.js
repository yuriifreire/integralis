const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Aluno = sequelize.define('Aluno', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    nome: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    email: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true,
        validate: {
            isEmail: true
        }
    },
    telefone: {
        type: DataTypes.STRING(20),
        allowNull: true
    },
    cpf: {
        type: DataTypes.STRING(14),
        allowNull: true,
        unique: true
    },
    data_nascimento: {
        type: DataTypes.DATEONLY,
        allowNull: true
    },
    endereco: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    plano_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: 'planos',
            key: 'id'
        }
    },
    data_matricula: {
        type: DataTypes.DATEONLY,
        allowNull: true,
        defaultValue: DataTypes.NOW
    },
    ativo: {
        type: DataTypes.BOOLEAN,
        defaultValue: true
    }
}, {
    tableName: 'alunos',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
});

module.exports = Aluno;
