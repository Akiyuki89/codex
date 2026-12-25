```bash
docker logs api
docker inspect -f '{{.State.ExitCode}} {{.State.Error}}' api
```

| O que aparece | Causa provável |
| --- | --- |
| `Exited (0)` na hora | O processo terminou ou foi para segundo plano |
| `Exited (1)` com erro | Variável faltando, banco fora do ar |
| `Exited (127)`, `not found` | Comando errado, ou não está na imagem |
| `Exited (126)`, `permission denied` | Script sem `chmod +x` |
| `exec format error` | Imagem de outro processador, ou script sem `#!/bin/sh` |
| `Cannot find module` | Faltou copiar, ou um bind mount cobriu a pasta |
| `port is already allocated` | Porta da máquina em uso |
| `Conflict. The container name … is already in use` | Há um parado com o mesmo nome |

## Entrar em um container que morre

O `exec` não funciona, porque não há nada rodando. Crie outro, com um shell no lugar do programa:

```bash
docker run --rm -it --entrypoint sh --env-file .env minha-api
```

Lá dentro, rode o comando à mão e veja o erro ao vivo.

Quer ver os arquivos do que morreu? O `docker cp` funciona com ele parado:

```bash
docker cp api:/app/erro.log .
```

> [!sim] Olhe o comando de verdade
>
> `docker inspect -f '{{.Config.Entrypoint}} {{.Config.Cmd}}' api`. Às vezes ele não é o que você acha que é.

> [!nao] `tail -f /dev/null` para manter no ar
>
> O container fica de pé, e a aplicação continua morta. Você só escondeu o problema.
