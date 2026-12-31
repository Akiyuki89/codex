> [!definicao]
>
> Uma **cola** com os arquivos prontos. Valores de dezembro de 2026.

## squarecloud.app

API em JavaScript:

```properties squarecloud.app
MAIN=index.js
MEMORY=512
VERSION=recommended
DISPLAY_NAME=Recados API
SUBDOMAIN=recados-api
AUTORESTART=true
```

| Projeto | Muda para |
| --- | --- |
| NestJS | `MAIN=dist/main.js` |
| HTML puro | `MAIN=index.html` |
| React com rotas | `MAIN=spa.html`, enviando a pasta `dist` |
| Next.js | `RUNTIME=nodejs`, `START=npm run start`, `MEMORY=1024` |
| Bot | Sem `SUBDOMAIN`, `MEMORY=256` |

## squarecloud.ignore

```text squarecloud.ignore
.env
.env.*
*.log
!package-lock.json
```

## Comandos

| Comando | Faz |
| --- | --- |
| `squarecloud auth login` | Entra |
| `squarecloud upload` | Cria |
| `squarecloud commit --restart` | Atualiza |
| `squarecloud app status` | Estado |
| `squarecloud app logs -f` | Log ao vivo |
| `squarecloud app env set A=1` | Variável |
| `squarecloud app snapshot create` | Backup |
| `squarecloud app rollback` | Volta |
| `squarecloud app network domain www.exemplo.com` | Domínio |
| `squarecloud db create` | Banco |

## Limites

| Item | Valor |
| --- | --- |
| Zip | 100 MB |
| Resposta de um pedido | Cerca de 2 minutos |
| Conexão WebSocket | Cerca de 1 hora |
| Memória mínima | Bot 256 MB, site 512 MB, banco 1 GB |

## Preços por mês

1 GB R$ 12,49 · 2 GB R$ 24,99 · 4 GB R$ 44,99 · 8 GB R$ 84,99.

> [!atencao] A ordem que evita retrabalho
>
> `SUBDOMAIN` antes do primeiro envio, `.env` no ignore antes do primeiro zip, build antes de cada commit.
