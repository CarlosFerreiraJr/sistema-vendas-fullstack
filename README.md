# Sistema de Vendas — React + Node.js + Oracle

Projeto full stack para estudo e portfólio.

## Arquitetura

- Front-end: React + Vite
- Back-end: Node.js + Express
- Banco: Oracle Database Free
- Driver: node-oracledb (Thin mode)
- Autenticação: JWT
- Senhas: bcryptjs

```text
React :5173
    |
    | HTTP/JSON
    v
Node/Express :3000
    |
    | node-oracledb
    v
Oracle :1521/FREEPDB1
```

## Funcionalidades

- Login
- Dashboard
- Cadastro e listagem de clientes
- Cadastro e listagem de produtos
- Pedidos de venda com múltiplos itens
- Atualização automática de estoque ao criar pedido
- API REST
- Scripts SQL para criação e carga inicial

## Estrutura

```text
sistema-vendas-react-node-oracle/
├── backend/
├── frontend/
├── database/
└── README.md
```

## 1. Banco Oracle

Instale o Oracle Database Free e execute, como SYS/SYSTEM no PDB `FREEPDB1`:

```sql
@database/01-create-user.sql
```

Depois conecte como `VENDAS_APP` e execute:

```sql
@database/02-schema.sql
@database/03-seed.sql
```

Se estiver usando SQLcl ou SQL*Plus a partir da raiz do projeto:

```text
sql system/SUA_SENHA@localhost:1521/FREEPDB1
SQL> @database/01-create-user.sql

sql vendas_app/Vendas123@localhost:1521/FREEPDB1
SQL> @database/02-schema.sql
SQL> @database/03-seed.sql
```

> Para uso real, troque todas as senhas de exemplo.

## 2. Backend

```bash
cd backend
copy .env.example .env
npm install
npm run dev
```

API: http://localhost:3000

Teste:

```text
GET http://localhost:3000/api/health
```

## 3. Frontend

Em outro terminal:

```bash
cd frontend
copy .env.example .env
npm install
npm run dev
```

Abra:

```text
http://localhost:5173
```

Login inicial:

```text
usuario: admin
senha: Admin123!
```

## Endpoints principais

```text
POST   /api/auth/login

GET    /api/dashboard

GET    /api/clientes
POST   /api/clientes
PUT    /api/clientes/:id
DELETE /api/clientes/:id

GET    /api/produtos
POST   /api/produtos
PUT    /api/produtos/:id
DELETE /api/produtos/:id

GET    /api/pedidos
POST   /api/pedidos
GET    /api/pedidos/:id
```

## Observações de segurança

O projeto é didático. Antes de produção:

- use HTTPS;
- restrinja CORS;
- guarde segredos em um cofre/secret manager;
- use uma chave JWT longa e aleatória;
- aplique perfis de autorização;
- faça validação mais completa dos dados;
- adicione rate limiting, logs e auditoria;
- não use usuário Oracle com privilégios administrativos.
