FROM node:20

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

EXPOSE 4200

# Proxy direkt im CMD
CMD ["sh", "-c", "npx ng serve --host 0.0.0.0 --proxy-config proxy.conf.json --poll=2000"]