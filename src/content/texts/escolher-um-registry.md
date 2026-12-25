| Registry | Escolha quando |
| --- | --- |
| **Docker Hub** | A imagem é pública, para o mundo usar |
| **GHCR** (`ghcr.io`) | O código está no GitHub |
| **Amazon ECR** | Roda na AWS |
| **Artifact Registry**, **ACR** | Roda no Google Cloud ou no Azure |
| **Harbor** | Precisa ficar dentro de casa, com controle próprio |

> [!dominio]
>
> Perto de onde **roda** vence perto de onde se **constrói**. O deploy baixa muito mais vezes do que o CI envia.

## O limite do Docker Hub

```text
toomanyrequests: You have reached your unauthenticated pull rate limit.
```

| Quem baixa | A cada 6 horas |
| --- | --- |
| Sem login | 100, por endereço IPv4 |
| Conta gratuita | 200 |
| Plano pago | Sem limite, com uso justo |

Em um escritório ou em um CI, muita gente sai pelo **mesmo IP**. As saídas:

- **Entrar com uma conta:** já dobra o limite.
- **Usar um espelho:** o ECR, o Harbor e o Artifact Registry guardam cópias das imagens públicas.

## GHCR em dois passos

```bash
echo "$GITHUB_TOKEN" | docker login ghcr.io -u USUARIO --password-stdin
docker push ghcr.io/minha-org/api:1.4.0
```

Para ligar a imagem ao repositório, ponha no Dockerfile:

```dockerfile
LABEL org.opencontainers.image.source=https://github.com/minha-org/api
```

## Retenção

Cada push deixa uma imagem para trás, e você paga por ela. Uma regra comum:

- **Versões publicadas:** guardar por muito tempo.
- **Imagens de pull request:** apagar em 7 dias.
- **Sem tag:** apagar em 1 dia.

> [!atencao] Não apague a que está em produção
>
> Se a máquina reiniciar e a imagem não existir mais, o container não volta. Guarde sempre a atual e as que servem de volta.
