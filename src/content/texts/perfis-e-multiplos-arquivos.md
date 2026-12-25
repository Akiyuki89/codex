## Vários arquivos

```ramos
compose.yaml (o que é comum)
compose.override.yaml: desenvolvimento, entra sozinho
compose.prod.yaml: produção, só com -f
```

```bash
docker compose up -d                                          # base + override
docker compose -f compose.yaml -f compose.prod.yaml up -d     # base + produção
```

```yaml compose.yaml
services:
  api:
    image: ghcr.io/minha-org/api:${TAG:-dev}
    environment: { LOG_LEVEL: info }
```

```yaml compose.override.yaml
services:
  api:
    build: .
    ports: ["127.0.0.1:3000:3000"]
    environment: { LOG_LEVEL: debug }
```

```yaml compose.prod.yaml
services:
  api:
    restart: unless-stopped
    mem_limit: 512m
```

- **Valor simples:** o último arquivo vence.
- **`environment`:** junta, chave por chave.
- **`ports` e `volumes`:** somam.

> [!atencao] Porta que não quer sair
>
> Como as listas somam, a porta do arquivo base continua lá. Para trocar, escreva `ports: !override ["8080:3000"]`. Para tirar, `ports: !reset []`.

## Perfis

```yaml
services:
  api:
    image: minha-api
  adminer:
    image: adminer
    profiles: [ferramentas]
    ports: ["127.0.0.1:8081:8080"]
```

```bash
docker compose up -d                          # só a api
docker compose --profile ferramentas up -d    # api e adminer
```

## Não repetir

```yaml
x-comum: &comum
  restart: unless-stopped
  logging: { driver: local }

services:
  api:
    <<: *comum
    image: minha-api
  worker:
    <<: *comum
    image: minha-api
    command: ["node", "dist/worker.js"]
```

O Compose ignora chaves que começam com `x-`. Elas servem para guardar pedaços.

> [!sim] Em dúvida sobre o resultado?
>
> `docker compose -f compose.yaml -f compose.prod.yaml config` mostra o arquivo final.
