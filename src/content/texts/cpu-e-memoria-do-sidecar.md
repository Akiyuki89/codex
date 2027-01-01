> [!definicao]
>
> No modo sidecar, cada pod carrega um Envoy. Ele gasta **memória** para guardar o mapa do mesh, e **CPU** para carregar pedidos. São duas contas com causas diferentes, e se resolvem de jeitos diferentes.

> [!analogia] O guia de bolso
>
> Cada turista do grupo leva o **próprio guia**. O guia da cidade grande é mais grosso, mesmo para quem só vai visitar uma praça: isso é a **memória**. O cansaço de andar depende de quanto se anda: isso é a **CPU**. Dar um guia fininho, só com o bairro, alivia a mochila de todos.

```animacao
guia-de-bolso-istio
```

## Veja com os próprios olhos

O Kubernetes sabe quanto cada caixa usa. Este comando não precisa instalar nada:

```bash uso.sh
kubectl get --raw "/api/v1/nodes/$(kubectl get node -o jsonpath='{.items[0].metadata.name}')/proxy/stats/summary" |
  jq -r --arg ns "$1" '.pods[] | select(.podRef.namespace == $ns) | .podRef.name as $pod |
    .containers[] | "\($pod | split("-")[0])/\(.name)  \(.cpu.usageNanoCores / 1e6 | round)m CPU  \(.memory.workingSetBytes / 1048576 | round) MB"'
```

**Parado**, sem nenhum pedido:

```bash
bash uso.sh sidecar
```

```text saída
alvo/fortio  0m CPU  6 MB
alvo/istio-proxy  2m CPU  29 MB
medidor/istio-proxy  2m CPU  27 MB
medidor/fortio  0m CPU  6 MB
```

`m` é milésimo de processador: 1000m é um inteiro.

Agora com 500 pedidos por segundo entre os dois:

```bash
kubectl exec -n sidecar deploy/medidor -c fortio -- fortio load -qps 500 -c 8 -t 30s -quiet http://alvo/ &
sleep 25; bash uso.sh sidecar
```

```text saída
alvo/istio-proxy  70m CPU  29 MB
alvo/fortio  33m CPU  10 MB
medidor/istio-proxy  71m CPU  28 MB
medidor/fortio  24m CPU  16 MB
```

Duas leituras. A **memória** dos proxies quase não se mexeu: perto de 30 MB, com ou sem tráfego. A **CPU** foi de quase nada a uns 70m **em cada lado**. Cada pedido passa por dois proxies, e os dois trabalham.

Os números são de uma máquina de estudo. Como referência, o projeto publica as medidas dele (feitas na versão 1.24): perto de **0,20 processador e 60 MB** por sidecar, com 1.000 pedidos por segundo de 1 KB.

## A conta do reservado

O Kubernetes não cobra pelo que se usa: ele **separa** o que foi pedido. O padrão do Istio pede 100m e 128 MB por sidecar:

| Pods | CPU separada | Memória separada |
| --- | --- | --- |
| 50 | 5 processadores | 6,2 GB |
| 300 | 30 processadores | 37,5 GB |
| 1.000 | 100 processadores | 125 GB |

Essa coluna define **quantas máquinas** você aluga. Muitas vezes, o maior desperdício está aí, e se resolve [ajustando o pedido](/conceitos/recursos-do-proxy-do-istio).

## O que faz crescer

```ramos
O proxy está gastando muito. O quê?
Memória alta, mesmo parado -> Mapa grande: limite o que ele enxerga
CPU alta com pouco tráfego -> Mudanças demais chegando, ou registros e rastros em excesso
CPU que sobe com o tráfego -> Normal: é o trabalho dele
Memória que sobe sem parar -> Muitas conexões abertas, ou rótulos demais nas métricas
```

## Onde cortar

**Do que rende mais ao que rende menos**

```fluxo
Pedir o que se usa, em vez do padrão
Limitar o mapa com o recurso Sidecar
Baixar a amostragem dos rastros e desligar registros onde não precisa
Mudar para o ambient os namespaces que só querem cifra
```

> [!nao] Cortar a CPU do proxy para economizar
>
> Um proxy com limite apertado engasga nos picos, e o que aparece é um p99 terrível no **seu** serviço, com o seu programa folgado. Ajuste o pedido para baixo, e o limite, com cuidado.

> [!atencao] Mapa é memória, tráfego é CPU
>
> Afine o guia de bolso para gastar menos memória, e peça só o que se usa para pagar menos máquinas. O tráfego em si é o trabalho que você contratou.
