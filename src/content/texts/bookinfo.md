> [!definicao]
>
> O **Bookinfo** é o aplicativo de exemplo do Istio: a página de um livro, montada por **quatro serviços**. Um deles existe em três versões, o que serve para treinar quase tudo.

> [!analogia] O jornal de bairro
>
> A **página** é o editor. Ele pede a ficha do livro a uma pessoa, as opiniões a outra, e quem escreve as opiniões ainda pergunta as **notas** a uma terceira. O leitor vê uma folha só e não imagina quantas mãos passaram por ela.

```animacao
jornal-de-bairro-istio
```

## Os quatro serviços

| Serviço | O que faz | Linguagem |
| --- | --- | --- |
| **productpage** | Monta a página | Python |
| **details** | Autor, editora, número de páginas | Ruby |
| **reviews** | As resenhas | Java |
| **ratings** | As notas | Node.js |

O `reviews` tem três versões, e a diferença é visível:

- **v1**: não mostra estrelas. Não chama `ratings`.
- **v2**: mostra estrelas pretas.
- **v3**: mostra estrelas vermelhas.

**Quem chama quem**

```fluxo
A pessoa abre a productpage
productpage chama details
productpage chama reviews, que pode ser v1, v2 ou v3
reviews v2 e v3 chamam ratings
```

## Publique

Na pasta do Istio, com a etiqueta do [artigo anterior](/conceitos/instalar-o-istio) já no namespace:

```bash
kubectl apply -f samples/bookinfo/platform/kube/bookinfo.yaml
```

```text saída
service/details created
serviceaccount/bookinfo-details created
deployment.apps/details-v1 created
service/ratings created
serviceaccount/bookinfo-ratings created
deployment.apps/ratings-v1 created
service/reviews created
serviceaccount/bookinfo-reviews created
deployment.apps/reviews-v1 created
deployment.apps/reviews-v2 created
deployment.apps/reviews-v3 created
service/productpage created
serviceaccount/bookinfo-productpage created
deployment.apps/productpage-v1 created
```

O arquivo não tem **nada** de Istio dentro: são Services, contas e Deployments comuns.

```bash
kubectl get pods
```

```text saída
NAME                              READY   STATUS    RESTARTS   AGE
details-v1-f9b7b6487-lh4qj        2/2     Running   0          8s
productpage-v1-5c7c45564d-x6h6v   2/2     Running   0          8s
ratings-v1-79b4b745dc-v8b6f       2/2     Running   0          8s
reviews-v1-7b4d9b467-wtb99        2/2     Running   0          8s
reviews-v2-674d8854c-k4cd7        2/2     Running   0          8s
reviews-v3-d95c94d47-n7l57        2/2     Running   0          8s
```

Seis pods, todos **2/2**. Na primeira vez, baixar as imagens pode levar alguns minutos.

## Funciona?

Faça a chamada de dentro do cluster, a partir de um dos pods:

```bash
kubectl exec deploy/ratings-v1 -c ratings -- \
  curl -s productpage:9080/productpage | grep -o "<title>.*</title>"
```

```text saída
<title>Simple Bookstore App</title>
```

O `-c ratings` escolhe a caixa do programa; a outra se chama `istio-proxy`.

## As três versões se revezam

Peça as resenhas nove vezes e veja quem respondeu:

```bash
for i in $(seq 9); do
  kubectl exec deploy/ratings-v1 -c ratings -- curl -s reviews:9080/reviews/0 |
    grep -o '"podname": "reviews-v[123]'
done | sort | uniq -c
```

```text saída
      4 "podname": "reviews-v1
      2 "podname": "reviews-v2
      3 "podname": "reviews-v3
```

Sem regra nenhuma, o tráfego se espalha entre as três. No módulo de tráfego, você vai decidir quanto vai para cada uma.

## A conversa já está protegida

Você não configurou nada, e as chamadas entre os seis pods já são cifradas com mTLS. Confira pela identidade que chegou ao `reviews`:

```bash
kubectl exec deploy/reviews-v1 -c istio-proxy -- pilot-agent request GET stats/prometheus 2>/dev/null |
  grep istio_requests_total | grep -m1 'reporter="destination"' |
  tr , '\n' | grep -E 'source_principal|connection_security'
```

```text saída
source_principal="spiffe://cluster.local/ns/default/sa/bookinfo-ratings"
connection_security_policy="mutual_tls"} 4
```

O proxy de `reviews` sabe **quem** chamou e que a conversa veio por mTLS.

> [!nao] Pod preso em Pending ou CrashLoopBackOff
>
> Quase sempre é falta de memória no cluster local. Feche programas, aumente a memória do Docker ou reduza o app: `kubectl scale deploy reviews-v2 --replicas=0`.

> [!atencao] Quatro serviços, três versões
>
> O Bookinfo já entra no mesh com seis pods 2/2 e conversa cifrada, sem uma linha de Istio no arquivo dele. As três versões de reviews são o seu campo de treino.
