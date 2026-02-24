FROM node:20-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install

# Ensure correct TailwindCSS version and remove any conflicting versions
RUN npm uninstall tailwindcss || true
RUN npm install tailwindcss@3.4.1

COPY . .

EXPOSE 5173

CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
