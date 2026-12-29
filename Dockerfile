FROM node:22.21.0-alpine
ENV NODE_ENV=production
WORKDIR /usr/src/app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY --chown=node:node app.js server.js ./
USER node
EXPOSE 5000
CMD ["node", "server.js"]
