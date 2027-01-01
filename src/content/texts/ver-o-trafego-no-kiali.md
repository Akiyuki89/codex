> [!definicao]
>
> O **Kiali** é a tela do Istio. Ele mostra um **mapa** dos serviços, com setas para quem chama quem, a quantidade de chamadas e os erros.

> [!analogia] O mapa do trânsito
>
> Ninguém desenha à mão as ruas em vermelho no aplicativo de mapas: ele junta os sinais dos carros que passam. Rua **sem carro** fica cinza, mesmo existindo. O Kiali faz isso com as chamadas entre serviços.

```animacao
mapa-do-transito-istio
```

## Instale os dois

O Kiali não mede nada. Os proxies medem, o **Prometheus** guarda, e o Kiali desenha.

```bash
kubectl apply -f samples/addons/prometheus.yaml
kubectl apply -f samples/addons/kiali.yaml
kubectl rollout status deployment/kiali -n istio-system
```

```text saída
deployment "kiali" successfully rolled out
```

## Faça movimento

Com o túnel do [artigo anterior](/conceitos/abrir-o-bookinfo-para-fora) aberto, peça a página 200 vezes:

```bash
for i in $(seq 200); do curl -s -o /dev/null localhost:8080/productpage; done
```

## Abra o painel

```bash trecho
istioctl dashboard kiali
```

O navegador abre em `http://localhost:20001`. Vá em **Traffic Graph** e escolha o namespace `default`. O desenho traz estas ligações, que também dá para ler pela API do próprio Kiali:

```bash
curl -s "localhost:20001/kiali/api/namespaces/graph?namespaces=default&graphType=workload&duration=120s" |
  jq -r '.elements as $e | [$e.nodes[].data | {(.id): (.workload // .app)}] | add as $nome
    | $e.edges[].data | "\($nome[.source]) -> \($nome[.target])  \(.traffic.rates.http // "-")/s"'
```

```text saída
reviews-v2 -> ratings-v1  0.90/s
productpage-v1 -> reviews-v2  0.87/s
productpage-v1 -> reviews-v1  0.87/s
productpage-v1 -> details-v1  2.83/s
productpage-v1 -> reviews-v3  0.96/s
livraria-istio -> productpage-v1  2.51/s
reviews-v3 -> ratings-v1  1.02/s
```

Compare com o desenho do [Bookinfo](/conceitos/bookinfo): é o mesmo caminho, só que ninguém o escreveu. A v1 de `reviews` não chama `ratings`, e a seta não existe.

## O que olhar no mapa

| No desenho | Quer dizer |
| --- | --- |
| Seta verde | Tudo respondendo bem |
| Seta laranja ou vermelha | Parte das respostas veio com erro |
| Cadeado | A conversa é cifrada com mTLS |
| Triângulo no serviço | Há uma regra do Istio agindo ali |
| Nó cinza | Sem tráfego no período escolhido |

Em **Display**, ligue "Traffic Rate" e "Security" para ver números e cadeados.

```ramos
O mapa está vazio?
Não houve chamadas nos últimos minutos -> Gere tráfego e aumente o período
O pod está 1/1 -> Ele está fora do mesh, sem proxy para medir
O Prometheus não subiu -> kubectl get pods -n istio-system
```

> [!nao] Levar os addons para produção
>
> Os arquivos de `samples/addons` não têm senha, não guardam dados em disco e são pequenos de propósito. O módulo de observabilidade mostra o [caminho para valer](/conceitos/prometheus-com-istio).

> [!atencao] O mapa vem do movimento
>
> Proxy mede, Prometheus guarda, Kiali desenha. Sem tráfego não há seta, e um pod fora do mesh não aparece com os detalhes.
