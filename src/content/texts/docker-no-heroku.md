> [!definicao]
>
> No lugar da receita pronta, o **buildpack**, você entrega a sua receita: o **Dockerfile**.

> [!analogia] A marmita
>
> No refeitório, o cozinheiro prepara com a receita da casa. Quem tem uma dieta especial leva **marmita**. Dá certo, mas agora trocar o ingrediente vencido é problema seu.

```animacao
marmita-no-refeitorio-heroku
```

## Quando usar

| Situação | Escolha |
| --- | --- |
| Node, Python ou PHP comuns | Buildpack |
| Precisa de um programa do sistema, como um conversor de vídeo | Docker |
| O mesmo contêiner vai para outros lugares | Docker |

O próprio Heroku recomenda o buildpack quando ele atende, porque a base recebe correção de segurança sem você mexer.

## Caminho 1: heroku.yml

Na raiz do que você envia, ao lado do `Dockerfile`:

```yaml heroku.yml
build:
  docker:
    web: Dockerfile
release:
  image: web
  command:
    - node migrar.js
```

```bash
heroku stack:set container
git push heroku main
```

Neste modo, o Procfile é ignorado. Sem a parte `run`, vale o `CMD` do Dockerfile.

## Caminho 2: enviar a imagem

```bash
heroku container:login
heroku container:push web
heroku container:release web
```

O `push` envia. Só o `release` põe no ar.

## O Dockerfile do Recados

```dockerfile Dockerfile
FROM node:24-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .
USER node
CMD ["node", "index.js"]
```

Ele funciona sem mudança porque a API lê `process.env.PORT`. A linha `EXPOSE` não tem efeito no Heroku.

> [!sim] Teste com uma porta estranha
>
> `docker run -e PORT=5123 -p 5123:5123 recados-api`. Respondeu? O Heroku também consegue.

> [!nao] Construir em um Mac com chip Apple e enviar
>
> A imagem sai para ARM, e o dyno comum é x86. Use `docker build --platform linux/amd64`.

> [!atencao] Só na geração Cedar
>
> O `heroku.yml` e o Container Registry valem para os apps Cedar, que é o padrão ao criar.
