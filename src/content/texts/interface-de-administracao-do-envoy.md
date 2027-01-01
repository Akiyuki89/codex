> [!definicao]
>
> Todo Envoy tem uma **interface de administração**: uma página, na porta `15000`, com a configuração inteira, os contadores e alguns botões. Ela só responde a quem está **dentro** do pod.

> [!analogia] O capô do carro
>
> No painel há o que interessa a quem dirige. **Abrir o capô** mostra o motor inteiro, com peças que se mexem. A trava do capô fica **dentro** do carro, e não na rua, e isso é de propósito.

```animacao
abrir-o-capo-istio
```

## Abrir

Duas maneiras. No navegador:

```bash
istioctl dashboard envoy deploy/site
```

Ou pelo terminal. O `pilot-agent` faz o pedido lá de dentro, e funciona mesmo na imagem [sem ferramentas](/conceitos/imagens-distroless-do-istio):

```bash
kubectl exec deploy/site -c istio-proxy -- pilot-agent request GET server_info |
  jq '{state, uptime_current_epoch, version: (.version | split("/")[1])}'
```

```text saída
{
  "state": "LIVE",
  "uptime_current_epoch": "5s",
  "version": "1.40.3-dev"
}
```

## As páginas úteis

| Página | Mostra |
| --- | --- |
| `clusters` | Cada cópia de cada destino, com contadores |
| `config_dump` | A configuração inteira, em JSON |
| `stats` | Os contadores ligados |
| `certs` | Os certificados e a validade |
| `memory` | Memória usada |
| `ready` | `LIVE`, se está pronto |

A `clusters` é a mais direta quando uma cópia parece doente:

```bash
kubectl exec deploy/site -c istio-proxy -- pilot-agent request GET clusters |
  grep 'pedidos' | grep -E 'health_flags|rq_success|rq_error|cx_active'
```

```text saída
outbound|80||pedidos.default.svc.cluster.local::10.244.0.58:8080::cx_active::2
outbound|80||pedidos.default.svc.cluster.local::10.244.0.58:8080::rq_error::0
outbound|80||pedidos.default.svc.cluster.local::10.244.0.58:8080::rq_success::5
outbound|80||pedidos.default.svc.cluster.local::10.244.0.58:8080::health_flags::healthy
```

`health_flags::healthy` é uma cópia boa. Uma cópia fora do rodízio mostraria `/failed_outlier_check`.

## As outras portas

Um sidecar atende em várias, e cada uma tem um público:

| Porta | Para quê |
| --- | --- |
| 15000 | Esta interface, só de dentro |
| 15001 e 15006 | O tráfego que sai e o que entra |
| 15020 | Métricas juntas do proxy e do programa |
| 15021 | Sonda de saúde |
| 15090 | Métricas só do Envoy |

E a prova de que a 15000 não atende de fora:

```bash
IP=$(kubectl get pod -l app=pedidos -o jsonpath='{.items[0].status.podIP}')
kubectl exec deploy/site -- curl -s -m 3 -o /dev/null -w '%{http_code}\n' $IP:15000/config_dump
```

```text saída
503
```

O `503` veio do proxy do **próprio** `site`, que tentou ligar e não conseguiu: a porta 15000 do `pedidos` só escuta em `127.0.0.1`. Já o **programa do próprio pod** alcança, porque divide a rede com o proxy. É um dos motivos para não confiar em um contêiner que você não conhece.

## Os botões

Algumas páginas **mudam** o proxy, e pedem `POST`:

- `reset_counters`: zera os contadores. Útil antes de um teste.
- `logging?rbac=debug`: muda o registro, como o `istioctl proxy-config log`.
- `drain_listeners`: para de aceitar conexões.
- `quitquitquit`: encerra o Envoy.

Zerar, repetir o teste e ler só o que mudou é um bom truque:

```bash
kubectl exec deploy/site -c istio-proxy -- pilot-agent request POST reset_counters
```

```text saída
OK
```

```ramos
Ferramenta ou página crua?
Rotas, destinos, cópias -> istioctl proxy-config: arrumado em tabela
Contadores de uma cópia, memória, estado -> a página crua
Guardar tudo para comparar depois -> config_dump em um arquivo
```

**Comparar um pod bom e um ruim**

```fluxo
config_dump do bom em bom.json
config_dump do ruim em ruim.json
Tirar datas e versões com jq
diff entre os dois
```

> [!nao] Publicar a 15000 em um Service por comodidade
>
> Qualquer um na rede leria a configuração e apertaria o `quitquitquit`. Para olhar, use `istioctl dashboard envoy`, que abre um túnel só para você e some no fim.

> [!atencao] A trava do capô é por dentro
>
> Porta 15000, só dentro do pod, por `pilot-agent request` ou `istioctl dashboard envoy`. `clusters` para cópias, `config_dump` para comparar, e cuidado com os `POST`.
