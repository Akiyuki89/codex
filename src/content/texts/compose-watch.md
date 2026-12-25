```animacao
watch-sincroniza
```

```yaml compose.yaml
services:
  api:
    build:
      context: .
      target: dev
    develop:
      watch:
        - action: sync
          path: ./src
          target: /app/src
          initial_sync: true
        - action: sync+restart
          path: ./config
          target: /app/config
        - action: rebuild
          path: package-lock.json
```

```bash
docker compose up --watch
```

- **`sync`:** copia o arquivo. Combina com `node --watch`, Vite ou Next.
- **`sync+restart`:** copia e reinicia. Bom para configuração.
- **`rebuild`:** refaz a imagem. Bom para dependências.

## Watch ou bind mount?

| | Watch | Bind mount |
| --- | --- | --- |
| **Direção** | Da sua máquina para o container | Nos dois sentidos |
| **Cobre o `node_modules`?** | Não | Sim |
| **No Windows e no macOS** | Rápido | Pode ser lento |
| **Arquivo criado no container volta?** | Não | Sim |

> [!atencao] Permissão de escrita
>
> O usuário do container precisa poder gravar no destino. No Dockerfile de desenvolvimento, use `COPY --chown=node:node`.
