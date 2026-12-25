> [!dominio]
>
> Dockerfile não é cofre de senhas. Imagem também não.

## Variável ou arquivo?

| | Variável de ambiente | Arquivo de secret |
| --- | --- | --- |
| **Aparece no `docker inspect`** | Sim | Não |
| **Os processos filhos recebem** | Todos | Só quem ler o arquivo |
| **Vai parar em log de erro** | Com frequência | Raro |

## No Compose

```yaml compose.yaml
services:
  db:
    image: postgres:18
    environment:
      POSTGRES_PASSWORD_FILE: /run/secrets/db_password
    secrets: [db_password]

  api:
    image: minha-api
    secrets: [db_password]

secrets:
  db_password:
    file: ./secrets/db_password.txt
```

Na aplicação:

```ts
import { readFileSync } from "node:fs";

const senha = readFileSync("/run/secrets/db_password", "utf8").trim();
```

> [!sim] Procure o `_FILE`
>
> PostgreSQL, MySQL e MongoDB aceitam a versão `_FILE` das variáveis de senha.

> [!atencao] O arquivo ainda está no seu disco
>
> O Compose só monta o arquivo dentro do container. Coloque `secrets/` no `.gitignore` e no `.dockerignore`, e restrinja a leitura com `chmod 600`. O dono precisa ser o usuário que roda no container.

## Fora da sua máquina

- **AWS ECS:** a tarefa busca do Secrets Manager ou do Parameter Store.
- **Docker Swarm:** `docker secret create`, que guarda criptografado.
- **Kubernetes:** `Secret`, de preferência ligado a um cofre externo.

> [!atencao] Vazou? Troque
>
> Apagar o arquivo, a imagem ou o commit não desfaz o vazamento. Só a senha nova resolve.
