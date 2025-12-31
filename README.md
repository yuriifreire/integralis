# Integralis - Sistema de Gestão para Estúdio de Yoga

Sistema completo de gerenciamento para estúdio de yoga, totalmente containerizado com Docker, incluindo frontend moderno em React, backend Node.js com Express, banco de dados MariaDB, autenticação JWT, e integração com gateways de pagamento.

## 🎯 Funcionalidades

- ✅ **Autenticação JWT** com bcrypt
- ✅ **Dashboard** com estatísticas e gráficos
- ✅ **Gestão de Alunos** (CRUD completo)
- ✅ **Gestão de Planos** (Mensal, Trimestral, Anual)
- ✅ **Gestão de Mensalidades** com status automático
- ✅ **Registro de Pagamentos** (Pix, Cartão, Dinheiro, Transferência)
- ✅ **Geração automática** de mensalidades
- ✅ **Cron job diário** para verificar inadimplência
- ✅ **Exportação CSV** de dados
- ✅ **Dark Mode** completo
- ✅ **Design responsivo** mobile-first

## 🐳 Arquitetura Docker

O projeto é totalmente containerizado com 3 serviços:

- **frontend**: React + Vite (porta 5173)
- **backend**: Node.js + Express (porta 3000)
- **database**: MariaDB 10.11 (porta 3306)

## 🚀 Como Rodar

### Pré-requisitos

- Docker
- Docker Compose

### Instalação

1. Clone o repositório (ou já está na pasta correta)

2. **IMPORTANTE**: Copie os arquivos de ambiente

```bash
cd /home/yurii/.gemini/antigravity/scratch/integralis
cp .env.example .env
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

3. Inicie os containers

```bash
docker compose up --build
```

4. Aguarde até todos os serviços estarem prontos (aproximadamente 1-2 minutos)

5. Acesse o sistema

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000

### Credenciais Padrão

```
Email: admin@integralis.com
Senha: admin123
```

## 📁 Estrutura do Projeto

```
integralis/
├── backend/
│   ├── src/
│   │   ├── controllers/      # Controladores da API
│   │   ├── models/            # Modelos Sequelize
│   │   ├── routes/            # Rotas da API
│   │   ├── services/          # Serviços e lógica de negócio
│   │   ├── middleware/        # Middleware de autenticação
│   │   ├── utils/             # Utilitários e validadores
│   │   └── server.js          # Servidor Express
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/        # Componentes React
│   │   ├── pages/             # Páginas da aplicação
│   │   ├── lib/               # API, auth, utils
│   │   ├── App.jsx            # Componente principal
│   │   └── main.jsx           # Entry point
│   ├── Dockerfile
│   └── package.json
├── database/
│   └── init.sql               # Schema e seed inicial
└── docker-compose.yml
```

## 🔌 API Endpoints

### Autenticação
- `POST /api/auth/login` - Login
- `POST /api/auth/register` - Registro
- `GET /api/auth/me` - Usuário atual

### Alunos
- `GET /api/alunos` - Listar alunos
- `GET /api/alunos/:id` - Obter aluno
- `POST /api/alunos` - Criar aluno
- `PUT /api/alunos/:id` - Atualizar aluno
- `DELETE /api/alunos/:id` - Deletar aluno

### Planos
- `GET /api/planos` - Listar planos
- `GET /api/planos/:id` - Obter plano
- `POST /api/planos` - Criar plano
- `PUT /api/planos/:id` - Atualizar plano
- `DELETE /api/planos/:id` - Deletar plano

### Mensalidades
- `GET /api/mensalidades` - Listar mensalidades
- `GET /api/mensalidades/:id` - Obter mensalidade
- `POST /api/mensalidades` - Criar mensalidade
- `PUT /api/mensalidades/:id` - Atualizar mensalidade
- `DELETE /api/mensalidades/:id` - Deletar mensalidade

### Pagamentos
- `GET /api/pagamentos` - Listar pagamentos
- `POST /api/pagamentos/gerar-pix` - Gerar pagamento Pix
- `POST /api/pagamentos/gerar-cartao` - Gerar pagamento cartão
- `POST /api/pagamentos/registrar` - Registrar pagamento
- `POST /api/pagamentos/webhook` - Webhook de confirmação

### Dashboard
- `GET /api/dashboard/estatisticas` - Estatísticas gerais
- `GET /api/dashboard/receita-mensal` - Receita mensal
- `GET /api/dashboard/alunos-por-plano` - Distribuição de alunos
- `GET /api/dashboard/inadimplencia` - Pagamentos atrasados

## 💳 Integração de Pagamentos

O sistema inclui estrutura para integração com gateways de pagamento:

### Pix (Efi Pay / Mercado Pago)
1. Obtenha credenciais da API em https://sejaefi.com.br ou https://www.mercadopago.com.br
2. Configure no arquivo `.env`:
```env
EFI_CLIENT_ID=seu_client_id
EFI_CLIENT_SECRET=seu_client_secret
EFI_SANDBOX=true
```

### Cartão de Crédito (Stripe)
1. Obtenha credenciais em https://stripe.com
2. Configure no arquivo `.env`:
```env
STRIPE_SECRET_KEY=sua_secret_key
STRIPE_PUBLISHABLE_KEY=sua_publishable_key
```

**Nota**: Atualmente o sistema opera em modo de desenvolvimento com respostas mockadas. Para ativar pagamentos reais, implemente as integrações em `backend/src/services/paymentService.js`.

## 🔧 Desenvolvimento

### Comandos úteis

```bash
# Ver logs de todos os serviços
docker compose logs -f

# Ver logs de um serviço específico
docker compose logs -f backend
docker compose logs -f frontend
docker compose logs -f database

# Parar os containers
docker compose down

# Parar e remover volumes (apaga dados do banco)
docker compose down -v

# Rebuild apenas um serviço
docker compose up --build backend

# Acessar container do backend
docker compose exec backend sh

# Acessar banco de dados
docker compose exec database mysql -u integralis -pintegralis integralis
```

### Hot Reload

Ambos frontend e backend possuem hot reload configurado:
- **Frontend**: Vite detecta mudanças automaticamente
- **Backend**: Volumes mapeados permitem edições ao vivo

## 📊 Banco de Dados

O banco de dados é inicializado automaticamente com:

- ✅ Schema completo (5 tabelas)
- ✅ Usuário admin padrão
- ✅ 3 planos de exemplo
- ✅ 2 alunos de demonstração
- ✅ Mensalidades de exemplo

### Tabelas

1. **usuarios** - Usuários do sistema
2. **planos** - Planos de assinatura
3. **alunos** - Cadastro de alunos
4. **mensalidades** - Cobranças mensais
5. **pagamentos** - Registro de pagamentos

## 🎨 Design

O sistema utiliza uma paleta de cores inspirada em yoga:

- **Primary (Verde)**: #22c55e - Representa natureza e bem-estar
- **Secondary (Lilás)**: #a855f7 - Representa espiritualidade
- **Dark Mode**: Totalmente suportado

Componentes baseados em:
- Tailwind CSS
- Shadcn UI patterns
- Lucide React icons
- Recharts para gráficos

## 🔐 Segurança

- ✅ Senhas hasheadas com bcrypt (cost factor 10)
- ✅ JWT com expiração de 7 dias
- ✅ CORS configurado
- ✅ Validação de inputs
- ✅ SQL Injection protection (Sequelize ORM)
- ✅ Middleware de autenticação

## 🐛 Troubleshooting

### Erro: "Cannot connect to database"
```bash
# Aguarde o banco estar pronto (verificar healthcheck)
docker compose ps

# Reinicie apenas o backend
docker compose restart backend
```

### Erro: "Port already in use"
```bash
# Encontre processos usando as portas
lsof -i :3000
lsof -i :5173
lsof -i :3306

# Ou mude as portas no docker-compose.yml
```

### Frontend não carrega
```bash
# Reconstrua o container
docker compose up --build frontend

# Verifique os logs
docker compose logs -f frontend
```

### Banco de dados não inicializa
```bash
# Remove volumes e recria
docker compose down -v
docker compose up --build
```

## 📝 Próximos Passos (Sugestões)

- [ ] Implementar CRUD completo de usuários
- [ ] Adicionar upload de fotos de perfil
- [ ] Implementar relatórios em PDF
- [ ] Adicionar notificações por email
- [ ] Criar app mobile com React Native
- [ ] Adicionar calendário de aulas
- [ ] Sistema de presença
- [ ] Integração com WhatsApp

## 📄 Licença

Este projeto é fornecido como está para fins educacionais e de demonstração.

## 👨‍💻 Suporte

Para questões ou problemas, verifique:
1. Logs do Docker (`docker compose logs`)
2. Variáveis de ambiente (.env corretamente configurado)
3. Portas disponíveis (3000, 3306, 5173)

---

Desenvolvido com ❤️ para Clínica Integralis
