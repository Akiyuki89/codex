Seu `npm ci` precisa de um token para baixar um pacote privado. Como entregar sem que ele fique na imagem?

```animacao
segredo-na-camada
```

## Os dois jeitos errados

> [!nao] Copiar e apagar
>
> ```dockerfile
> COPY .npmrc ./
> RUN npm ci
> RUN rm .npmrc
> ```
>
> O arquivo continua na camada do `COPY`. Um `docker save` e um `tar` bastam para achar.

> [!nao] Passar por `ARG`
>
> ```dockerfile
> ARG NPM_TOKEN
> RUN npm config set //registry.npmjs.org/:_authToken=$NPM_TOKEN && npm ci
> ```
>
> O valor aparece no `docker history` e nos metadados do build.

## O jeito certo

```dockerfile
# syntax=docker/dockerfile:1
RUN --mount=type=secret,id=npmrc,target=/root/.npmrc npm ci
```

```bash
docker build --secret id=npmrc,src=$HOME/.npmrc -t minha-api .
```

O arquivo aparece **só enquanto aquele `RUN` executa** e nunca vira camada. Também dá para usar uma variável:

```bash
docker build --secret id=npm_token,env=NPM_TOKEN .
```

```dockerfile
RUN --mount=type=secret,id=npm_token,env=NPM_TOKEN npm ci
```

## Repositório privado por SSH

Empreste o seu agente SSH, sem copiar chave nenhuma:

```dockerfile
RUN --mount=type=ssh git clone git@github.com:minha-org/privado.git
```

```bash
docker build --ssh default .
```

> [!atencao] Já vazou?
>
> Troque a senha **agora**. Quem baixou a imagem continua com ela, e apagar do registry não desfaz isso.

> [!sim] Confira a imagem pronta
>
> `docker history --no-trunc minha-api` mostra os comandos, e `trivy image --scanners secret minha-api` procura segredos nos arquivos.
