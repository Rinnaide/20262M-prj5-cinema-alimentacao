# Estágio 1: Build da aplicação
FROM node:20-alpine AS builder

WORKDIR /usr/src/app

# Copia os arquivos de manifesto de pacotes
COPY package*.json ./

# Instala as dependências
RUN npm install --legacy-peer-deps

# Copia todo o código da aplicação
COPY . .

# Gera o Prisma Client
RUN npx prisma generate

# Compila a aplicação TypeScript para JavaScript
RUN npm run build

# Estágio 2: Criação da imagem final de produção
FROM node:20-alpine

WORKDIR /usr/src/app

# Copia apenas as dependências de produção do estágio de build
COPY --from=builder /usr/src/app/node_modules ./node_modules
# Copia a aplicação compilada
COPY --from=builder /usr/src/app/dist ./dist
# Copia o schema do Prisma para a imagem final (necessário para o Prisma Client em tempo de execução)
COPY --from=builder /usr/src/app/prisma ./prisma

# Expõe a porta definida pela variável de ambiente PORT
EXPOSE ${PORT}

# Health check para verificar se a aplicação está respondendo
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://localhost:${PORT}/health || exit 1

# Comando para iniciar a aplicação
CMD [ "node", "dist/main.js" ]