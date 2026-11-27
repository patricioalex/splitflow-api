# 💸 SplitFlow API

API RESTful de gestão financeira pessoal e rateio inteligente de despesas em grupo, desenvolvida com **Bun**, **TypeScript**, **Express**, **Prisma ORM** e **PostgreSQL**.

Projetada com foco em arquitetura em camadas, segurança, precisão monetária (cálculos inteiros em centavos) e transações atômicas para garantir consistência de dados financeiros.

---

## 🚀 Tecnologias & Arquitetura

- **Runtime & Linguagem:** Bun + TypeScript (Strict Mode)
- **Framework Web:** Express
- **Banco de Dados & ORM:** PostgreSQL + Prisma ORM (Migrations & Transações Atômicas)
- **Validação & Contratos:** Zod (Schemas de entrada e variáveis de ambiente)
- **Autenticação:** JWT (JSON Web Tokens) + Bcrypt
- **Testes:** Vitest (Testes unitários de regras de negócio e cálculos financeiros)
- **Infraestrutura:** Docker & Docker Compose

### Estrutura Modular

```text
src/
├── config/          # Validação de ambiente (Zod) e singleton do PrismaClient
├── errors/          # Tratamento centralizado de exceções HTTP (AppError)
├── middlewares/     # Autenticação JWT e Error Handler global
├── modules/
│   ├── auth/        # Registro, login e geração de tokens
│   ├── transactions/# Controle de receitas/despesas pessoais e resumo de saldo
│   ├── groups/      # Criação de grupos e gerenciamento de membros
│   └── splits/      # Motor de rateio (Igual, Percentual, Exato) + Transações atômicas
├── routes/          # Roteamento centralizado (/api/v1)
├── app.ts           # Configuração do Express e middlewares
└── server.ts        # Entrypoint da aplicação
```

---

## ⚙️ Decisões Técnicas de Destaque

1. **Precisão Monetária (`amountInCents`):** Todos os valores financeiros são armazenados e calculados como números inteiros em centavos, eliminando falhas clássicas de ponto flutuante (`IEEE 754`).
2. **Distribuição Exata de Resto:** No rateio igualitário (`EQUAL`), eventuais centavos residuais da divisão (ex: `R$ 10,00 / 3`) são distribuídos automaticamente (`334`, `333`, `333`), garantindo que a soma das cotas corresponda a 100% do valor original.
3. **Atomicidade com `prisma.$transaction`:** A criação de uma despesa compartilhada e de todas as suas respectivas cotas (`ExpenseSplit`) ocorre dentro de uma única transação no PostgreSQL, evitando registros inconsistentes em caso de falha.

---

## 🛠️ Como Executar o Projeto

### Pré-requisitos
- [Bun](https://bun.sh/) (v1.1+)
- [Docker](https://www.docker.com/) & Docker Compose

### Passo a passo

```bash
# 1. Clone o repositório
git clone https://github.com/patricioascaetano/splitflow-api.git
cd splitflow-api

# 2. Instale as dependências
bun install

# 3. Configure as variáveis de ambiente
cp .env.example .env

# 4. Suba o banco de dados PostgreSQL via Docker
docker compose up -d

# 5. Execute as migrations e gere o Prisma Client
bunx prisma migrate dev

# 6. Inicie o servidor em modo de desenvolvimento
bun run dev
```

A API estará disponível em `http://localhost:3333`.

---

## 🧪 Executando os Testes

```bash
# Rodar suíte de testes unitários com Vitest
bun run test
```

---

## 📌 Documentação das Rotas

> **Base URL:** `http://localhost:3333/api/v1`  
> **Autenticação:** Nas rotas protegidas, envie o header `Authorization: Bearer <seu_token_jwt>`.

---

### 🩺 1. Health Check

#### `GET /health` *(Raiz do servidor: `http://localhost:3333/health`)*
Verifica se a API está online.

**Response (`200 OK`):**
```json
{
  "status": "ok",
  "timestamp": "2026-11-27T20:00:00.000Z"
}
```

---

### 🔐 2. Autenticação (`/auth`)

#### `POST /api/v1/auth/register`
Cria uma nova conta de usuário e retorna o token JWT.

**Request Body:**
```json
{
  "name": "Patrício Caetano",
  "email": "patricio@email.com",
  "password": "123456"
}
```

**Response (`201 Created`):**
```json
{
  "user": {
    "id": "b7f8c3e1-4d2a-4c9b-8f1a-123456789abc",
    "name": "Patrício Caetano",
    "email": "patricio@email.com",
    "createdAt": "2026-11-27T20:05:00.000Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

#### `POST /api/v1/auth/login`
Autentica um usuário existente e retorna o token JWT.

**Request Body:**
```json
{
  "email": "patricio@email.com",
  "password": "123456"
}
```

**Response (`200 OK`):**
```json
{
  "user": {
    "id": "b7f8c3e1-4d2a-4c9b-8f1a-123456789abc",
    "name": "Patrício Caetano",
    "email": "patricio@email.com"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

### 💰 3. Transações Pessoais (`/transactions`) 🔒

#### `POST /api/v1/transactions`
Registra uma nova receita (`INCOME`) ou despesa (`EXPENSE`) para o usuário autenticado.

**Request Body:**
```json
{
  "title": "Salário Mensal",
  "amountInCents": 850000,
  "type": "INCOME",
  "category": "Trabalho",
  "date": "2026-11-27T12:00:00.000Z"
}
```

**Response (`201 Created`):**
```json
{
  "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "title": "Salário Mensal",
  "amountInCents": 850000,
  "type": "INCOME",
  "category": "Trabalho",
  "date": "2026-11-27T12:00:00.000Z",
  "userId": "b7f8c3e1-4d2a-4c9b-8f1a-123456789abc"
}
```

---

#### `GET /api/v1/transactions`
Lista todas as transações do usuário autenticado. Aceita query params opcionais:
- `?type=INCOME` ou `?type=EXPENSE`
- `?category=Trabalho`

**Response (`200 OK`):**
```json
[
  {
    "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "title": "Salário Mensal",
    "amountInCents": 850000,
    "type": "INCOME",
    "category": "Trabalho",
    "date": "2026-11-27T12:00:00.000Z",
    "userId": "b7f8c3e1-4d2a-4c9b-8f1a-123456789abc"
  }
]
```

---

#### `GET /api/v1/transactions/summary`
Calcula diretamente no banco de dados o total de entradas, saídas e o saldo consolidado (em centavos).

**Response (`200 OK`):**
```json
{
  "totalIncomeInCents": 850000,
  "totalExpenseInCents": 180000,
  "balanceInCents": 670000
}
```

---

#### `DELETE /api/v1/transactions/:id`
Remove uma transação pertencente ao usuário autenticado.

**Response:** `204 No Content`

---

### 👥 4. Grupos (`/groups`) 🔒

#### `POST /api/v1/groups`
Cria um novo grupo de despesas e adiciona automaticamente o criador como membro.

**Request Body:**
```json
{
  "name": "Churrasco Fim de Semana",
  "description": "Rateio de carnes, bebidas e carvão"
}
```

**Response (`201 Created`):**
```json
{
  "id": "9f8e7d6c-5b4a-3210-fedc-ba9876543210",
  "name": "Churrasco Fim de Semana",
  "description": "Rateio de carnes, bebidas e carvão",
  "ownerId": "b7f8c3e1-4d2a-4c9b-8f1a-123456789abc",
  "createdAt": "2026-11-27T20:15:00.000Z",
  "members": [
    {
      "id": "m1234567-89ab-cdef-0123-456789abcdef",
      "groupId": "9f8e7d6c-5b4a-3210-fedc-ba9876543210",
      "userId": "b7f8c3e1-4d2a-4c9b-8f1a-123456789abc",
      "joinedAt": "2026-11-27T20:15:00.000Z",
      "user": {
        "id": "b7f8c3e1-4d2a-4c9b-8f1a-123456789abc",
        "name": "Patrício Caetano",
        "email": "patricio@email.com"
      }
    }
  ]
}
```

---

#### `GET /api/v1/groups`
Lista todos os grupos em que o usuário autenticado participa, com contagem de membros e despesas.

**Response (`200 OK`):**
```json
[
  {
    "id": "9f8e7d6c-5b4a-3210-fedc-ba9876543210",
    "name": "Churrasco Fim de Semana",
    "description": "Rateio de carnes, bebidas e carvão",
    "ownerId": "b7f8c3e1-4d2a-4c9b-8f1a-123456789abc",
    "createdAt": "2026-11-27T20:15:00.000Z",
    "_count": {
      "members": 2,
      "expenses": 1
    }
  }
]
```

---

#### `POST /api/v1/groups/:groupId/members`
Adiciona um novo participante ao grupo através do e-mail cadastrado.

**Request Body:**
```json
{
  "email": "amigo@email.com"
}
```

**Response (`201 Created`):**
```json
{
  "id": "m9876543-21ab-cdef-0123-456789abcdef",
  "groupId": "9f8e7d6c-5b4a-3210-fedc-ba9876543210",
  "userId": "c9d8e7f6-1a2b-3c4d-5e6f-0987654321ab",
  "joinedAt": "2026-11-27T20:20:00.000Z",
  "user": {
    "id": "c9d8e7f6-1a2b-3c4d-5e6f-0987654321ab",
    "name": "Carlos Silva",
    "email": "amigo@email.com"
  }
}
```

---

### ⚖️ 5. Rateio de Despesas (`/splits`) 🔒

#### `POST /api/v1/splits`
Registra uma despesa compartilhada no grupo e gera atomicamente as cotas de cada participante.

**Modos de `splitType` suportados:**
- `EQUAL`: Divide igualmente (distribui centavos de resto automaticamente). `value` é opcional.
- `PERCENTAGE`: Divide por percentual (`value` de cada participante deve somar `100`).
- `EXACT`: Divide por valores fixos em centavos (`value` de cada participante deve somar `totalInCents`).

**Request Body (Exemplo `EQUAL`):**
```json
{
  "groupId": "9f8e7d6c-5b4a-3210-fedc-ba9876543210",
  "description": "Carnes e Bebidas",
  "totalInCents": 10000,
  "splitType": "EQUAL",
  "participants": [
    { "userId": "b7f8c3e1-4d2a-4c9b-8f1a-123456789abc" },
    { "userId": "c9d8e7f6-1a2b-3c4d-5e6f-0987654321ab" }
  ]
}
```

**Request Body (Exemplo `PERCENTAGE`):**
```json
{
  "groupId": "9f8e7d6c-5b4a-3210-fedc-ba9876543210",
  "description": "Aluguel da Chácara",
  "totalInCents": 50000,
  "splitType": "PERCENTAGE",
  "participants": [
    { "userId": "b7f8c3e1-4d2a-4c9b-8f1a-123456789abc", "value": 60 },
    { "userId": "c9d8e7f6-1a2b-3c4d-5e6f-0987654321ab", "value": 40 }
  ]
}
```

**Response (`201 Created`):**
```json
{
  "id": "e1112222-3333-4444-5555-666677778888",
  "description": "Carnes e Bebidas",
  "totalInCents": 10000,
  "splitType": "EQUAL",
  "groupId": "9f8e7d6c-5b4a-3210-fedc-ba9876543210",
  "paidById": "b7f8c3e1-4d2a-4c9b-8f1a-123456789abc",
  "createdAt": "2026-11-27T20:25:00.000Z",
  "splits": [
    {
      "id": "s1111111-2222-3333-4444-555555555555",
      "expenseId": "e1112222-3333-4444-5555-666677778888",
      "userId": "b7f8c3e1-4d2a-4c9b-8f1a-123456789abc",
      "owedInCents": 5000,
      "isPaid": true,
      "user": {
        "id": "b7f8c3e1-4d2a-4c9b-8f1a-123456789abc",
        "name": "Patrício Caetano",
        "email": "patricio@email.com"
      }
    },
    {
      "id": "s9999999-8888-7777-6666-555555555555",
      "expenseId": "e1112222-3333-4444-5555-666677778888",
      "userId": "c9d8e7f6-1a2b-3c4d-5e6f-0987654321ab",
      "owedInCents": 5000,
      "isPaid": false,
      "user": {
        "id": "c9d8e7f6-1a2b-3c4d-5e6f-0987654321ab",
        "name": "Carlos Silva",
        "email": "amigo@email.com"
      }
    }
  ]
}
```

---

#### `PATCH /api/v1/splits/:splitId/settle`
Marca uma cota específica de rateio como quitada (`isPaid: true`). Pode ser acionado pelo devedor ou por quem pagou a despesa.

**Response (`200 OK`):**
```json
{
  "id": "s9999999-8888-7777-6666-555555555555",
  "expenseId": "e1112222-3333-4444-5555-666677778888",
  "userId": "c9d8e7f6-1a2b-3c4d-5e6f-0987654321ab",
  "owedInCents": 5000,
  "isPaid": true
}
```