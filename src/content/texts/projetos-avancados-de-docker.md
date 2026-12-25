| Projeto | Você aprende | A prova |
| --- | --- | --- |
| **Imagem para dois processadores** | Buildx, compilação cruzada | `imagetools inspect` mostra `amd64` e `arm64` |
| **Pipeline com confiança** | SBOM, scanner, assinatura | O deploy **recusa** uma imagem sem assinatura |
| **Troca sem queda** | Proxy, healthcheck, sinais | k6 rodando durante o deploy, com menos de 0,01% de erros |
| **Painel completo** | Prometheus, Grafana, tracing | Você acha um pedido lento só pelo painel |
| **Cluster Swarm** | Réplicas, quorum, rollback | Desligar uma máquina, e o site continua |
| **Desastre ensaiado** | Backup e recuperação | Apagar tudo e voltar, com o tempo anotado |

## Um deles, passo a passo: troca sem queda

```fluxo
Subir azul, com o proxy na frente
Ligar o k6 com carga constante
Subir verde e esperar ficar saudável
Trocar o proxy e parar a azul
Ler o resultado: http_req_failed perto de zero
```

Falharam muitos pedidos? As causas mais prováveis:

- **O SIGTERM não é tratado:** pedidos cortados no meio.
- **O healthcheck diz "pronto" cedo demais:** o tráfego chega antes do banco conectar.
- **O proxy guardou o IP antigo:** falta recarregar.

> [!sim] No portfólio
>
> "Uso Docker" todo mundo escreve. "Reduzi a imagem de 1,2 GB para 180 MB e o deploy de 6 para 2 minutos", com o repositório ao lado, é outra conversa.
