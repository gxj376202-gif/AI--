FROM node:18-alpine 

WORKDIR /app 

# 安装 TypeScript 和 ts-node 全局 
RUN npm install -g typescript ts-node 

COPY package*.json ./ 
RUN npm ci 

COPY . . 
RUN npm run build 

EXPOSE 3000 

CMD ["node", "dist/index.js"]