# Implantação do Projeto DS

## Desenvolvimento local com Docker Compose

Copie `.env.example` para `.env`, substitua as senhas e use senhas sem caracteres reservados de URL na senha do banco da aplicação. Execute na raiz:

```sh
docker compose config --quiet
docker compose up --build -d
docker compose logs -f backend
```

Frontend: http://localhost:8081; API: http://localhost:3000/health; Keycloak: http://localhost:8080. Crie no Keycloak o realm `p07-frequencia`, o cliente pÃºblico `p07-front` (redirect URI `http://localhost:8081/*`), o cliente/audience `p07-back` e as roles necesárias. Configure usuários e registros correspondentes no banco. `start-dev` e credenciais de exemplo são exclusivos do Compose local.

O backend aplica as migrations no iní­cio. Se um banco antigo já tiver migrations incompatí­veis, faça backup e examine `prisma migrate status` antes de reiniciar; nunca apague o volume para contornar uma falha sem preservar os dados.

## Imagens no Docker Hub

Depois de `docker login`, substitua `SEU_USUARIO` e a versão. Os argumentos VITE são incorporados ao frontend durante o build; use os domínios HTTPS públicos reais antes de publicar.

```sh
docker build -t SEU_USUARIO/ds-frequencia-backend:VERSAO --target production ./backend
docker build -t SEU_USUARIO/ds-frequencia-frontend:VERSAO --build-arg VITE_APP_MODE=keycloak --build-arg VITE_API_URL=https://SEU_BACKEND/frequencia/api --build-arg 'VITE_KEYCLOAK_JSON={"realm":"p07-frequencia","auth-server-url":"https://SEU_KEYCLOAK/","resource":"p07-front","public-client":true}' ./p07-frontend
docker push SEU_USUARIO/ds-frequencia-backend:VERSAO
docker push SEU_USUARIO/ds-frequencia-frontend:VERSAO
```

## Railway

Crie **cinco serviços separados** no mesmo projeto: `postgres-app`, `postgres-keycloak`, `keycloak`, `backend` e `frontend`. Os dois PostgreSQL e o Keycloak podem usar as imagens oficiais (`postgres:16-bookworm` e `quay.io/keycloak/keycloak:25.0.6`); backend e frontend usam as imagens publicadas no seu Docker Hub. Railway não executa o Compose diretamente como configuração desses serviços. Anexe volumes persistentes a ambos os bancos em `/var/lib/postgresql/data`.

Configure `postgres-app` com `POSTGRES_DB=frequencia`, `POSTGRES_USER=frequencia`, `POSTGRES_PASSWORD` secreto; `postgres-keycloak` com `POSTGRES_DB=keycloak`, `POSTGRES_USER=keycloak`, `POSTGRES_PASSWORD` secreto. Para o Keycloak configure `KC_DB=postgres`, `KC_DB_URL=jdbc:postgresql://postgres-keycloak.railway.internal:5432/keycloak`, `KC_DB_USERNAME=keycloak`, `KC_DB_PASSWORD` correspondente, `KEYCLOAK_ADMIN`, `KEYCLOAK_ADMIN_PASSWORD` e `KC_HOSTNAME=https://SEU_KEYCLOAK`. Use o comando de inicialização `start --http-enabled=true --proxy-headers=xforwarded` e um domÃínio HTTPS público.

No backend, configure `DATABASE_URL=postgresql://frequencia:SENHA@postgres-app.railway.internal:5432/frequencia`, `PORT=3000`, `NODE_ENV=production`, `KEYCLOAK_AUTH_SERVER_URL=https://SEU_KEYCLOAK`, `KEYCLOAK_JWKS_URL=http://keycloak.railway.internal:8080`, `KEYCLOAK_REALM=p07-frequencia`, `KEYCLOAK_CLIENT_ID=p07-back`, `CORS_ORIGINS=https://SEU_FRONTEND`, `ATTENDANCE_TOKEN_SECRET` (32+ caracteres aleatórios) e `THROTTLE_LIMIT=300`. O Keycloak emite o token com o domínio público; o backend busca as chaves pela rede privada. Ative domí­nio HTTPS público para a API.

No frontend, exponha domí­nio HTTPS público e defina `PORT=80` na configuração do serviço Railway (o template do Nginx usa essa porta); os valores `VITE_*` já foram definidos no **build** da imagem. Quando um domínio mudar, reconstrua e publique a imagem do frontend.

Valide `/health`, login, listagem das turmas e geração de código. Um erro `ThrottlerException: Too Many Requests` Ã© HTTP 429 da API, não falha de build: confira o volume das requisições e os logs do backend. O polling de chamadas foi reduzido para 15 segundos e o limite ficou configurável; ele continua protegendo a API.
