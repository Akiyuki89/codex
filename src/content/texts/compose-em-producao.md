Muita empresa roda assim por anos, em uma VPS. Não é errado: é o KISS aplicado à infraestrutura.

```yaml compose.prod.yaml
services:
  api:
    image: ghcr.io/minha-org/api:${TAG:?informe a versão}
    restart: unless-stopped
    read_only: true
    tmpfs: [/tmp]
    cap_drop: [ALL]
    security_opt: ["no-new-privileges:true"]
    mem_limit: 512m
    cpus: 1
    pids_limit: 200
    logging:
      driver: local
      options: { max-size: 10m, max-file: "3" }
    healthcheck:
      test: ["CMD", "node", "dist/health.js"]
      interval: 30s
      timeout: 3s
      retries: 3
```

## Publicar uma versão

```bash
export TAG=1.4.0
docker compose -f compose.yaml -f compose.prod.yaml pull
docker compose -f compose.yaml -f compose.prod.yaml up -d --wait
```

Voltar atrás é o mesmo comando, com a `TAG` anterior.

> [!atencao] Há uma pausa
>
> O Compose para o container antigo e só então inicia o novo. São alguns segundos fora do ar. Se isso não serve, veja [Deploy com Docker](/conceitos/deploy-com-docker).

## Onde ele para

| Preciso de | Compose resolve? |
| --- | --- |
| Um servidor, com reinício automático | Sim |
| Deploy com segundos de pausa | Sim |
| Continuar no ar se a máquina cair | **Não** |
| Aumentar e diminuir sozinho | **Não** |
| Trocar um container `unhealthy` | **Não** |

> [!nao] `git pull` e `build` no servidor
>
> O servidor gasta CPU compilando, a imagem nunca foi testada e não há versão para voltar. Construa no CI e só **baixe** no servidor.
