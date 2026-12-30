FROM node:24-alpine
WORKDIR /app
COPY package.json server.js web.js library.json ./
COPY public ./public
ENV PORT=8787
EXPOSE 8787
CMD ["node", "server.js"]
