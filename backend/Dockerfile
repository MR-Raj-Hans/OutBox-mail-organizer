FROM mirror.gcr.io/library/node:22.12-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev
COPY src ./src
EXPOSE 4000
CMD ["npm", "run", "start:railway"]
