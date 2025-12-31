-- Clínica Integralis - Database Schema
-- MariaDB initialization script

-- Create database if not exists (should be created by docker-compose)
CREATE DATABASE IF NOT EXISTS integralis CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE integralis;

-- Table: usuarios (for authentication)
CREATE TABLE IF NOT EXISTS usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    senha VARCHAR(255) NOT NULL,
    role ENUM('admin', 'staff') DEFAULT 'staff',
    ativo BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: planos
CREATE TABLE IF NOT EXISTS planos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    valor DECIMAL(10,2) NOT NULL,
    descricao TEXT,
    frequencia ENUM('mensal', 'trimestral', 'anual') DEFAULT 'mensal',
    ativo BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_frequencia (frequencia),
    INDEX idx_ativo (ativo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: alunos
CREATE TABLE IF NOT EXISTS alunos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    telefone VARCHAR(20),
    cpf VARCHAR(14) UNIQUE,
    data_nascimento DATE,
    endereco TEXT,
    plano_id INT,
    ativo BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (plano_id) REFERENCES planos(id) ON DELETE SET NULL,
    INDEX idx_email (email),
    INDEX idx_cpf (cpf),
    INDEX idx_plano (plano_id),
    INDEX idx_ativo (ativo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: mensalidades
CREATE TABLE IF NOT EXISTS mensalidades (
    id INT AUTO_INCREMENT PRIMARY KEY,
    aluno_id INT NOT NULL,
    plano_id INT NOT NULL,
    valor DECIMAL(10,2) NOT NULL,
    vencimento DATE NOT NULL,
    status ENUM('pago', 'pendente', 'atrasado') DEFAULT 'pendente',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (aluno_id) REFERENCES alunos(id) ON DELETE CASCADE,
    FOREIGN KEY (plano_id) REFERENCES planos(id) ON DELETE RESTRICT,
    INDEX idx_aluno (aluno_id),
    INDEX idx_plano (plano_id),
    INDEX idx_vencimento (vencimento),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: pagamentos
CREATE TABLE IF NOT EXISTS pagamentos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    mensalidade_id INT NOT NULL,
    metodo ENUM('cartao', 'pix', 'dinheiro', 'transferencia') DEFAULT 'pix',
    valor DECIMAL(10,2) NOT NULL,
    data_pagamento TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    transacao_id VARCHAR(255),
    observacoes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (mensalidade_id) REFERENCES mensalidades(id) ON DELETE CASCADE,
    INDEX idx_mensalidade (mensalidade_id),
    INDEX idx_metodo (metodo),
    INDEX idx_transacao (transacao_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- SEED DATA - Initial data for the system
-- ============================================

-- Insert default admin user
-- Password: admin123 (hashed with bcrypt, cost factor 10)
INSERT INTO usuarios (nome, email, senha, role) VALUES
('Administrador', 'admin@integralis.com', '$2b$10$3zA7ysOdLqwU4x/EWMAWT.VN/4y5trht2vVtOEPGb8vkHb/8jARqO', 'admin');
-- Password hash is for: admin123

-- Insert default plans
INSERT INTO planos (nome, valor, descricao, frequencia) VALUES
('Plano Mensal', 150.00, 'Acesso ilimitado às aulas de yoga por 1 mês', 'mensal'),
('Plano Trimestral', 400.00, 'Acesso ilimitado às aulas de yoga por 3 meses com desconto', 'trimestral'),
('Plano Anual', 1500.00, 'Acesso ilimitado às aulas de yoga por 12 meses com melhor desconto', 'anual');

-- Sample student data (optional, can be commented out)
INSERT INTO alunos (nome, email, telefone, cpf, data_nascimento, endereco, plano_id, ativo) VALUES
('Maria Silva', 'maria.silva@example.com', '(11) 98765-4321', '123.456.789-00', '1990-05-15', 'Rua das Flores, 123 - São Paulo, SP', 1, true),
('João Santos', 'joao.santos@example.com', '(11) 98765-4322', '987.654.321-00', '1985-08-20', 'Av. Paulista, 456 - São Paulo, SP', 2, true);

-- Sample mensalidades for the demo students
INSERT INTO mensalidades (aluno_id, plano_id, valor, vencimento, status) VALUES
(1, 1, 150.00, DATE_ADD(CURDATE(), INTERVAL 5 DAY), 'pendente'),
(2, 2, 400.00, DATE_ADD(CURDATE(), INTERVAL 10 DAY), 'pendente');

-- ============================================
-- VIEWS - Helpful views for queries
-- ============================================

-- View: Active students with plan information
CREATE OR REPLACE VIEW vw_alunos_ativos AS
SELECT 
    a.id,
    a.nome,
    a.email,
    a.telefone,
    a.cpf,
    p.nome AS plano_nome,
    p.valor AS plano_valor,
    p.frequencia AS plano_frequencia
FROM alunos a
LEFT JOIN planos p ON a.plano_id = p.id
WHERE a.ativo = true;

-- View: Overdue payments
CREATE OR REPLACE VIEW vw_mensalidades_atrasadas AS
SELECT 
    m.id,
    a.nome AS aluno_nome,
    a.email AS aluno_email,
    m.valor,
    m.vencimento,
    DATEDIFF(CURDATE(), m.vencimento) AS dias_atraso
FROM mensalidades m
INNER JOIN alunos a ON m.aluno_id = a.id
WHERE m.status = 'atrasado' AND a.ativo = true
ORDER BY m.vencimento ASC;

-- ============================================
-- TRIGGERS - Automatic business logic
-- ============================================

-- Trigger: Update mensalidade status to 'atrasado' when payment is overdue
DELIMITER $$

CREATE TRIGGER trg_check_mensalidade_status_before_update
BEFORE UPDATE ON mensalidades
FOR EACH ROW
BEGIN
    IF NEW.vencimento < CURDATE() AND NEW.status = 'pendente' THEN
        SET NEW.status = 'atrasado';
    END IF;
END$$

DELIMITER ;

-- Grant permissions
GRANT ALL PRIVILEGES ON integralis.* TO 'integralis'@'%';
FLUSH PRIVILEGES;
