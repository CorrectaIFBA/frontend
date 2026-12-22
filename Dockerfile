FROM docker.io/oven/bun:1.4 AS build
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .

# Public build-time config (bundled into the client). Never put secrets here.
ARG VITE_IDENTITY_API_URL=https://api.correcta.live/v1/core
ARG VITE_COHORT_API_URL=https://api.correcta.live/v1/core
ARG VITE_ASSESSMENT_API_URL=https://api.correcta.live/v1/core
ARG VITE_WORKSPACE_API_URL=https://api.correcta.live/v1/core
ARG VITE_EVALUATION_API_URL=https://api.correcta.live/v1/core
RUN bun run build

FROM docker.io/nginxinc/nginx-unprivileged:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
