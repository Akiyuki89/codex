Às três da manhã, a pergunta é: **que código está rodando?** A tag precisa responder.

## Quais usar

| Tag | Quando | Muda? |
| --- | --- | --- |
| `sha-9f2c1ab` | Todo build | Nunca |
| `1.4.0` | Release | Nunca |
| `1.4` e `1` | Atalhos para a última | Sim |
| `pr-128` | Teste de pull request | Sim |
| `latest` | Imagem pública, para quem quer experimentar | Sim |

```bash
SHA=$(git rev-parse --short HEAD)
docker build \
  --label org.opencontainers.image.revision=$(git rev-parse HEAD) \
  -t ghcr.io/minha-org/api:sha-$SHA \
  -t ghcr.io/minha-org/api:1.4.0 .
```

## Descobrir a origem

Meses depois, a imagem ainda conta de onde veio:

```bash
docker inspect -f '{{index .Config.Labels "org.opencontainers.image.revision"}}' api
```

> [!nao] Tag com o nome do ambiente
>
> `api:producao` diz **onde** está, e não **o que** é. Amanhã ela aponta para outra imagem, e o histórico se perde. O ambiente é que guarda qual versão usa.

> [!sim] Trave as tags
>
> O ECR e o Harbor têm a opção de tag imutável. Ligue: publicar duas vezes a `1.4.0` passa a dar erro, e é isso que você quer.
