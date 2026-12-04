# ImplantaÃ§Ã£o do Projeto DS

## Desenvolvimento local com Docker Compose

Copie `.env.example` para `.env`, substitua as senhas e use senhas sem caracteres reservados de URL na senha do banco da aplicaÃ§Ã£o. Execute na raiz:

```sh
docker compose config --quiet
docker compose up --build -d
docker compose logs -f backend
```

Frontend: http://localhost:8081; API: http://localhost:3000/health; Keycloak: http://localhost:8080. Crie no Keycloak o realm `p07-frequencia`, o cliente pÃºblico `p07-front` (redirect URI `http://localhost:8081/*`), o cliente/audience `p07-back` e as roles necessÃ¡rias. Configure usuÃ¡rios e registros correspondentes no banco. `start-dev` e credenciais de exemplo sÃ£o exclusivos do Compose local.

O backend aplica as migrations no inÃ­cio. Se um banco antigo jÃ¡ tiver migrations incompatÃ­veis, faÃ§a backup e examine `prisma migrate status` antes de reiniciar; nunca apague o volume para contornar uma falha sem preservar os dados.

## Imagens no Docker Hub

Depois de `docker login`, substitua `SEU_USUARIO` e a versÃ£o. Os argumentos VITE sÃ£o incorporados ao frontend durante o build; use os domÃ­nios HTTPS pÃºblicos reais antes de publicar.

```sh
docker build -t SEU_USUARIO/ds-frequencia-backend:VERSAO --target production ./backend
docker build -t SEU_USUARIO/ds-frequencia-frontend:VERSAO --build-arg VITE_APP_MODE=keycloak --build-arg VITE_API_URL=https://SEU_BACKEND/frequencia/api --build-arg 'VITE_KEYCLOAK_JSON={"realm":"p07-frequencia","auth-server-url":"https://SEU_KEYCLOAK/","resource":"p07-front","public-client":true}' ./p07-frontend
docker push SEU_USUARIO/ds-frequencia-backend:VERSAO
docker push SEU_USUARIO/ds-frequencia-frontend:VERSAO
```

## Railway

Crie **cinco serviÃ§os separados** no mesmo projeto: `postgres-app`, `postgres-keycloak`, `keycloak`, `backend` e `frontend`. Os dois PostgreSQL e o Keycloak podem usar as imagens oficiais (`postgres:16-bookworm` e `quay.io/keycloak/keycloak:25.0.6`); backend e frontend usam as imagens publicadas no seu Docker Hub. Railway nÃ£o executa o Compose diretamente como configuraÃ§Ã£o desses serviÃ§os. Anexe volumes persistentes a ambos os bancos em `/var/lib/postgresql/data`.

Configure `postgres-app` com `POSTGRES_DB=frequencia`, `POSTGRES_USER=frequencia`, `POSTGRES_PASSWORD` secreto; `postgres-keycloak` com `POSTGRES_DB=keycloak`, `POSTGRES_USER=keycloak`, `POSTGRES_PASSWORD` secreto. Para o Keycloak configure `KC_DB=postgres`, `KC_DB_URL=jdbc:postgresql://postgres-keycloak.railway.internal:5432/keycloak`, `KC_DB_USERNAME=keycloak`, `KC_DB_PASSWORD` correspondente, `KEYCLOAK_ADMIN`, `KEYCLOAK_ADMIN_PASSWORD` e `KC_HOSTNAME=https://SEU_KEYCLOAK`. Use o comando de inicializaÃ§Ã£o `start --http-enabled=true --proxy-headers=xforwarded` e um domÃ­nio HTTPS pÃºblico.

No backend, configure `DATABASE_URL=postgresql://frequencia:SENHA@postgres-app.railway.internal:5432/frequencia`, `PORT=3000`, `NODE_ENV=production`, `KEYCLOAK_AUTH_SERVER_URL=https://SEU_KEYCLOAK`, `KEYCLOAK_JWKS_URL=http://keycloak.railway.internal:8080`, `KEYCLOAK_REALM=p07-frequencia`, `KEYCLOAK_CLIENT_ID=p07-back`, `CORS_ORIGINS=https://SEU_FRONTEND`, `ATTENDANCE_TOKEN_SECRET` (32+ caracteres aleatÃ³rios) e `THROTTLE_LIMIT=300`. O Keycloak emite o token com o domÃ­nio pÃºblico; o backend busca as chaves pela rede privada. Ative domÃ­nio HTTPS pÃºblico para a API.

No frontend, exponha domÃ­nio HTTPS pÃºblico e defina `PORT=80` na configuraÃ§Ã£o do serviÃ§o Railway (o template do Nginx usa essa porta); os valores `VITE_*` jÃ¡ foram definidos no **build** da imagem. Quando um domÃ­nio mudar, reconstrua e publique a imagem do frontend.

Valide `/health`, login, listagem das turmas e geraÃ§Ã£o de cÃ³digo. Um erro `ThrottlerException: Too Many Requests` Ã© HTTP 429 da API, nÃ£o falha de build: confira o volume das requisiÃ§Ãµes e os logs do backend. O polling de chamadas foi reduzido para 15 segundos e o limite ficou configurÃ¡vel; ele continua protegendo a API.
