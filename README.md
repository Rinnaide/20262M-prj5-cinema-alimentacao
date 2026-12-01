# Microserviço de Alimentação

Este é o microserviço responsável por gerenciar o domínio de alimentação (bomboniere/lanchonete) do sistema de cinema.

## Stack Tecnológica

- **Backend:** Node.js com NestJS
- **Banco de Dados:** MySQL
- **ORM:** Prisma
- **Mensageria:** RabbitMQ (integração pendente)
- **Containers:** Docker

## Setup do Ambiente de Desenvolvimento

1.  **Clone o repositório:**
    ```bash
    git clone <url-do-repositorio>
    cd microservicoalimentacao
    ```

2.  **Crie o arquivo `.env`:**
    Copie o arquivo `.env.example` para um novo arquivo chamado `.env` e preencha as variáveis de ambiente.
    ```bash
    cp .env.example .env
    ```

3.  **Instale as dependências:**
    ```bash
    npm install
    ```

4.  **Execute os containers Docker:**
    O `docker-compose.yml` subirá a aplicação e o banco de dados (se configurado).
    ```bash
    docker-compose up -d
    ```

5.  **Execute as migrações do Prisma (se aplicável):**
    *Nota: Neste projeto, o schema é gerenciado pelo Prisma, mas as migrações não são geradas automaticamente. O schema reflete um banco de dados existente.*

## Variáveis de Ambiente (Infisical)

As seguintes variáveis devem ser configuradas no Infisical e injetadas no ambiente de execução:

| Variável         | Descrição                                           |
| ---------------- | --------------------------------------------------- |
| `PORT`           | Porta em que a aplicação irá rodar (ex: `7513`).      |
| `DATABASE_URL`   | URL de conexão completa para o banco de dados MySQL.  |
| `RABBITMQ_URL`   | URL de conexão para o servidor RabbitMQ.            |
| `REDIS_URL`      | URL de conexão para o servidor Redis.               |

**Exemplo de `DATABASE_URL`:**
`mysql://USER:PASSWORD@HOST:PORT/DATABASE`

## Endpoints da API

O prefixo global da API é `/api`.

- **Health Check:**
  - `GET /health`

- **Produto-Tipo (Categorias):**
  - `POST /produto-tipo`
  - `GET /produto-tipo`
  - `GET /produto-tipo/:id`
  - `PATCH /produto-tipo/:id`
  - `DELETE /produto-tipo/:id`

- **Produto:**
  - `POST /produto`
  - `GET /produto` (filtros: `?produtoTipoId=...`, `?status=...`)
  - `GET /produto/:id`
  - `PATCH /produto/:id`
  - `DELETE /produto/:id`

- **Combo:**
  - `POST /combo`
  - `GET /combo` (filtro: `?status=...`)
  - `GET /combo/:id`
  - `PATCH /combo/:id`
  - `DELETE /combo/:id`
  - `POST /combo/:id/produto` (adiciona/atualiza produto no combo)
  - `DELETE /combo/:id/produto/:produtoId` (remove produto do combo)

- **Pedido:**
  - `POST /pedido`
  - `GET /pedido`
  - `GET /pedido/:id`
  - `PATCH /pedido/:id/status` (atualiza o status do pedido)