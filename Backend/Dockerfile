FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY prisma ./prisma
COPY generated ./generated
COPY src ./src
COPY utils ./utils
RUN npx prisma generate
EXPOSE 5002
CMD ["node", "src/server.js"]
