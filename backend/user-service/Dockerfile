FROM node:20-alpine
WORKDIR /app
COPY package.json ./
RUN npm install && npm install cors && npm install sqlite3 && npm install sqlite
COPY . .
EXPOSE 8081
CMD ["node", "src/index.js"]

