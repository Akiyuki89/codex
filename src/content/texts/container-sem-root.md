```bash
docker run --rm alpine id
# uid=0(root) gid=0(root)
```

```animacao
root-ou-usuario
```

## Resolver

```dockerfile
FROM node:24-bookworm-slim
WORKDIR /app
COPY . .
USER node
CMD ["node", "server.js"]
```

A imagem do Node já traz o usuário `node`, com o número 1000. Se a sua não tem, crie:

```dockerfile
RUN useradd --uid 1001 --no-create-home app
USER app
```

No Alpine, o comando é `adduser -D -u 1001 app`.

> [!sim] O código continua do root
>
> Repare que não há `chown` nos arquivos. O processo **lê** o código e não consegue trocá-lo. Dê permissão só na pasta em que ele precisa gravar.

> [!sim] Use o número no Kubernetes
>
> `USER 1001`, em vez do nome. A opção `runAsNonRoot` precisa do número para conferir.

## Três coisas parecidas

| | O que muda | Onde liga |
| --- | --- | --- |
| **`USER`** | O processo não é root **dentro** | Dockerfile |
| **`userns-remap`** | O root de dentro é um usuário comum **fora** | `daemon.json` |
| **Rootless** | O próprio **daemon** não é root | Instalação |

> [!atencao] "Preciso de root para a porta 80"
>
> O Docker já permite portas baixas a usuários comuns dentro do container. E, mais simples ainda: escute na 3000 e publique com `-p 80:3000`.
