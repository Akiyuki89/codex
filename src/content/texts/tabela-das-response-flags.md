> [!definicao]
>
> Quando o **proxy** é quem falha ou desiste, ele escreve uma sigla no registro. Esta é a lista para consultar; a explicação completa está em [Response flags](/conceitos/response-flags).

## Onde ler

```text exemplo
[2026-12-31T12:00:00Z] "GET /frete HTTP/1.1" 503 UF upstream_reset_before_response_started...
```

O código é `503`, e a sigla vem depois. Nas métricas, é a etiqueta `response_flags`. Um traço (`-`) quer dizer que o proxy só repassou a resposta: o erro é do **programa**.

## As que mais aparecem

| Sigla | Código | O que houve | Olhe primeiro |
| --- | --- | --- | --- |
| **UH** | 503 | Nenhuma cópia saudável | Pods prontos? Alguma em descanso? Subset existe? |
| **UF** | 503 | Não conseguiu ligar | Porta certa? mTLS dos dois lados? NetworkPolicy? |
| **UC** | 503 | A ligação caiu no meio | Programa reiniciou? Tempo ocioso menor que o do proxy? |
| **UO** | 503 | Passou do limite de ligações ou fila | `connectionPool` da DestinationRule |
| **UT** | 504 | O destino demorou demais | Prazo da rota; lentidão do destino |
| **NR** | 404 | Nenhuma rota serve | Host, caminho e porta do VirtualService |
| **NC** | 503 | O destino da rota não existe | Nome do host; subset sem DestinationRule |
| **URX** | 503 | Esgotou as tentativas | O erro de origem, uma linha antes |
| **DC** | 0 | Quem chamou desligou | Prazo do cliente menor que o do servidor |
| **UAEX** | 403 | O autorizador de fora negou | OPA, oauth2-proxy |
| **RL** | 429 | Limite de pedidos | Regra de rate limit |

## As de ensaio

| Sigla | O que houve |
| --- | --- |
| **DI** | Atraso posto de propósito |
| **FI** | Erro posto de propósito |

Se aparecem em produção, alguém esqueceu um `fault` ligado.

## As mais raras

| Sigla | O que houve |
| --- | --- |
| **UR** | O destino cortou o pedido |
| **LR** | O próprio proxy cortou |
| **DR** | Quem chamou cortou o pedido |
| **DT** | O pedido ou a ligação passou da duração máxima |
| **SI** | O fluxo ficou parado tempo demais |
| **DPE** | Quem chamou falou HTTP errado |
| **UPE** | O destino falou HTTP errado |
| **UMSDR** | Passou da duração máxima no destino |
| **RLSE** | O serviço de limites não respondeu |
| **IH** | Cabeçalho inválido do próprio Envoy |
| **LH** | A verificação de saúde local falhou |
| **NFCF** | Falta a configuração de um filtro |
| **OM** | O proxy está sobrecarregado e recusou |
| **DF** | O DNS não resolveu o destino |

## Três segundos de triagem

```ramos
Que letra vem primeiro?
Nenhuma, é um traço -> Vá ao registro do programa
U -> Vá ao destino
N -> Vá às suas regras de rota
D -> Vá a quem chamou
```

## Buscar no registro e nas métricas

```bash
kubectl logs deploy/site -c istio-proxy | grep -E '" 50[0-9] (U|N|D)'
```

```promql
sum by (response_flags, destination_service_name) (
  rate(istio_requests_total{response_code=~"5.."}[5m]))
```

> [!nao] Culpar o proxy porque foi ele quem respondeu
>
> UH, UF e UC querem dizer que o proxy **contou** o problema. Quase sempre a causa está no destino ou em uma regra.

> [!atencao] Sigla, lado, causa
>
> U é destino, N é regra, D é quem chamou, traço é o programa. A tabela diz onde olhar primeiro.
