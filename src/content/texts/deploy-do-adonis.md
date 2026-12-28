> [!definicao]
>
> **Deploy** é colocar o sistema em um servidor, para outras pessoas usarem. No Adonis são três passos: compilar o TypeScript, instalar só o que a produção usa e ligar.

> [!analogia] A marmita
>
> Você cozinha em casa, com fogão, tábua e todas as panelas. Para o trabalho, leva só a **marmita pronta**. Ninguém carrega o fogão no ônibus. E o tempero que muda conforme o lugar, o sal, você põe lá. A pasta `build` é a marmita. O sal são as variáveis de ambiente.

```animacao
marmita-adonisjs
```

## Cozinhar

```bash
node ace build
ls build
```

```text Saída
[ success ] build completed
ace.js
adonisrc.js
adonisrc.js.map
app
bin
commands
config
database
package-lock.json
package.json
providers
start
tests
```

O comando confere os tipos, compila para JavaScript e copia o `package.json`. Se houver erro de tipo, ele **para**. Em projeto com telas, também monta os arquivos do Vite.

O `.env` ficou de fora, de propósito: ele tem segredos.

## Levar e ligar

No servidor, a pasta `build` é a raiz:

```bash
cd build
npm ci --omit=dev
node ace migration:run --force
node bin/server.js
```

O `--force` é exigido em produção, para ninguém migrar sem querer. Vários servidores ligando juntos não atrapalham: uma trava no banco deixa **um** migrar, e os outros esperam.

## As variáveis

| Variável | Em produção |
| --- | --- |
| `NODE_ENV` | `production`. Desliga as telas de erro detalhadas |
| `APP_KEY` | Uma chave só deste ambiente, guardada no cofre da hospedagem |
| `HOST` | `0.0.0.0` em contêiner. Com `localhost`, ninguém de fora alcança |
| `PORT` | A que a hospedagem mandar |
| `APP_URL` | O endereço público, com https |

Se faltar alguma, o Adonis não liga e diz [qual é](/conceitos/configuracao-no-adonis). Melhor assim do que falhar no primeiro cliente.

## Com Docker

```dockerfile Dockerfile
FROM node:24-bookworm-slim AS base
WORKDIR /app

FROM base AS build
COPY package*.json ./
RUN npm ci
COPY . .
RUN node ace build

FROM base
ENV NODE_ENV=production HOST=0.0.0.0
COPY --from=build /app/build ./
RUN npm ci --omit=dev
USER node
EXPOSE 3333
CMD ["node", "bin/server.js"]
```

A primeira parte é a cozinha. A última recebe só a marmita. Ponha `node_modules`, `.env` e `tmp` no `.dockerignore`. Veja mais em [Docker](/conceitos/proxy-reverso-com-docker).

## Atrás do proxy

Quase sempre há um Nginx ou um balanceador na frente, que cuida do https. Dois ajustes em `config/app.ts`:

- `trustProxy`: diga o endereço do proxy, para o [IP do visitante](/conceitos/request-do-adonis) ser o certo.
- `keepAliveTimeout: 65000`: o Node fecha uma conexão parada em 5 segundos. O proxy a reutiliza depois disso e leva um **502** que aparece às vezes, sem explicação. O seu tempo deve ser maior que o dele, e o do Nginx é de 60 segundos por padrão.

## Atualizar sem cair

1. Rode as migrations. O código **antigo** ainda está no ar, então a mudança precisa servir aos dois.
2. Ligue a versão nova ao lado.
3. Espere o [`/health/ready`](/conceitos/health-checks-no-adonis) responder 200.
4. Mande as pessoas para ela e envie **SIGTERM** à antiga, que termina os pedidos e sai.

> [!nao] Apagar uma coluna no mesmo deploy
>
> O código antigo ainda a lê, e quebra na hora. Publique primeiro o código que não a usa. Apague na próxima.

> [!nao] O que não é `.ts`
>
> Só o TypeScript é compilado. Páginas Edge e traduções vão porque estão em `metaFiles`, no `adonisrc.ts`. Criou uma pasta de modelos em PDF? Inscreva-a ali, ou ela não chega ao servidor.

> [!sim] E o SQLite?
>
> Serve em produção pequena, com **um** servidor e disco permanente. Com dois servidores ou disco que some, use [PostgreSQL](/conceitos/lucid-no-adonis): muda o `config/database.ts`, e os seus models continuam iguais.

> [!atencao] Mais de um processo
>
> O Node usa um núcleo para o seu código. Para usar os outros, ligue mais processos, com contêineres ou um gerente como o PM2. Antes, confira se nada mora só na memória: sessão, cache, limite e tempo real precisam de um lugar comum.
