FROM node:22-alpine AS dependencies

WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:22-alpine AS runtime

WORKDIR /app
ENV NODE_ENV=production
ENV PORT=8787

COPY --from=dependencies /app/node_modules ./node_modules
COPY package.json ./
COPY public ./public
COPY src ./src
COPY tsconfig.json ./

USER node
EXPOSE 8787

CMD ["npm", "run", "start"]
