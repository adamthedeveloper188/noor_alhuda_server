FROM node:24-alpine
WORKDIR /app
COPY package.json server.js web.js library.json ./ RUN mkdir -p public
RUN mkdir -p public
EXPOSE 8787
CMD ["node", "server.js"]
