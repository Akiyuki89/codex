O container do banco **inicia** em meio segundo. O PostgreSQL aceita conexões **alguns segundos depois**. Nesse intervalo, a API tenta e cai.

```animacao
espera-saudavel
```

```yaml compose.yaml
services:
  api:
    image: minha-api
    depends_on:
      db: { condition: service_healthy }
      migrate: { condition: service_completed_successfully }

  migrate:
    image: minha-api
    command: ["npm", "run", "migrate"]
    depends_on:
      db: { condition: service_healthy }

  db:
    image: postgres:18
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app -d loja"]
      interval: 2s
      timeout: 3s
      retries: 15
```

## As três condições

| Condição | Espera |
| --- | --- |
| `service_started` | O container iniciar. É o padrão |
| `service_healthy` | O healthcheck passar |
| `service_completed_successfully` | Terminar com código 0 |

> [!atencao] Só vale na hora de subir
>
> Se o banco reiniciar às três da manhã, o Compose não para a API. Ela precisa **tentar de novo** sozinha, com um intervalo entre as tentativas.

> [!nao] `sleep 10` antes de iniciar
>
> Em uma máquina rápida, desperdiça. Em uma lenta, não basta. Pergunte ao serviço se ele está pronto.
