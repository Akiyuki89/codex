```yaml stack.yaml
services:
  api:
    image: ghcr.io/minha-org/api:1.4.0
    networks: [loja]
    ports: ["80:3000"]
    secrets: [db_password]
    healthcheck:
      test: ["CMD", "node", "dist/health.js"]
      interval: 10s
      retries: 3
    deploy:
      replicas: 3
      resources:
        limits: { cpus: "0.5", memory: 512M }
      update_config:
        parallelism: 1
        order: start-first
        failure_action: rollback
      restart_policy: { condition: on-failure }

networks:
  loja: { driver: overlay }

secrets:
  db_password: { external: true }
```

```bash
openssl rand -base64 24 | docker secret create db_password -
docker stack deploy -c stack.yaml --with-registry-auth loja
docker stack services loja
docker service ps loja_api
```

## Atualizar uma de cada vez

```animacao
swarm-atualiza
```

- **`start-first`:** sobe a nova antes de parar a antiga.
- **`parallelism: 1`:** uma por vez.
- **`rollback`:** se a nova não ficar saudável, volta sozinho.

```bash
docker service update --image ghcr.io/minha-org/api:1.5.0 loja_api
docker service rollback loja_api
docker service scale loja_api=5
```

## O que muda em relação ao Compose

| | `docker compose` | `docker stack` |
| --- | --- | --- |
| **`build`** | Funciona | Ignorado: use uma imagem pronta |
| **`depends_on`** | Respeita | Ignorado |
| **Porta publicada** | Só nessa máquina | Em **todas** do cluster |
| **Rede** | bridge | overlay |

> [!atencao] Volume não acompanha
>
> O volume é local da máquina. Se a tarefa do banco mudar de servidor, encontra uma pasta vazia. Prenda o banco a uma máquina com `placement` ou deixe-o fora do Swarm.
