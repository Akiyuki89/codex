> [!definicao]
>
> **Sessão presa** é fazer os pedidos da mesma pessoa caírem sempre na **mesma cópia**. O proxy faz uma conta com um dado do pedido (um cookie, por exemplo), e o resultado aponta a cópia.

> [!analogia] O garçom da sua mesa
>
> O restaurante põe você sempre com o **mesmo garçom**, porque ele já sabe do que você gosta. É conforto. Se ele faltar, outro atende, e você **repete o pedido**. Mal vai o restaurante em que só ele sabe o que você já comeu.

```animacao
garcom-da-sua-mesa-istio
```

## Com um cookie

```yaml pedidos-sessao.yaml
apiVersion: networking.istio.io/v1
kind: DestinationRule
metadata: { name: pedidos }
spec:
  host: pedidos
  trafficPolicy:
    loadBalancer:
      consistentHash:
        httpCookie: { name: atendente, path: /, ttl: 3600s } # criado pelo proxy
```

O `pedidos` diz qual cópia respondeu em `/hostname`, se a gente pedir o nome verdadeiro:

```bash
kubectl set env deployment/pedidos USE_REAL_HOSTNAME=1
kubectl scale deployment pedidos --replicas=4
```

Sem a regra, dez chamadas passeiam pelas quatro cópias. Com ela, e guardando o cookie:

```bash
quem() { kubectl exec deploy/site -- sh -c '
  for i in $(seq 10); do curl -s -c /tmp/c -b /tmp/c pedidos/hostname; echo; done' | grep hostname | sort | uniq -c; }
quem
kubectl apply -f pedidos-sessao.yaml
quem
kubectl exec deploy/site -- grep atendente /tmp/c | awk '{print $6, $7}'
```

```text saída
      2   "hostname": "pedidos-df8c86658-44fqr"
      1   "hostname": "pedidos-df8c86658-8k5z7"
      2   "hostname": "pedidos-df8c86658-hj5x9"
      5   "hostname": "pedidos-df8c86658-tjdz5"
destinationrule.networking.istio.io/pedidos created
     10   "hostname": "pedidos-df8c86658-8k5z7"
atendente "2bb2f3431081f6f1"
```

Na primeira resposta, o proxy criou o cookie. Dali em diante, sempre a mesma cópia.

## Que dado usar

| Dado | Campo | Bom para |
| --- | --- | --- |
| Cookie | `httpCookie` | Navegadores |
| Cabeçalho | `httpHeaderName` | APIs, com o número do cliente |
| Parâmetro | `httpQueryParameterName` | Salas de conversa, documentos |
| Endereço | `useSourceIp` | TCP. Atrás de um roteador, todos parecem um só |

## O que acontece quando uma cópia some

```bash
kubectl scale deployment pedidos --replicas=5
quem
```

A conta é feita de modo a mudar **pouca** gente: com cinco cópias em vez de quatro, mais ou menos um quinto das pessoas troca de lugar. Não é zero.

```ramos
Preciso mesmo de sessão presa?
A cópia guarda o carrinho na memória -> Mude: guarde em um banco ou Redis
A cópia tem um cache que ajuda -> Sim, é o uso ideal
WebSocket ou envio longo -> Não: já é uma ligação só
O programa é antigo e não dá para mudar -> Sim, sabendo do risco
```

> [!sim] O preço
>
> Um cliente enorme pesa em **uma** cópia só, e o balanceamento perde o sentido para ele. E a sessão presa não combina bem com a [preferência por região](/conceitos/preferir-a-mesma-regiao-no-istio): use uma ou a outra.

> [!nao] Tratar como garantia
>
> Uma atualização recria todos os pods, e todas as pessoas mudam de cópia. Se isso apaga o carrinho ou desloga alguém, o problema é onde o dado mora.

> [!atencao] Conforto, e não memória
>
> `consistentHash` com um cookie leva a pessoa à mesma cópia. Use para aproveitar cache. O que não pode sumir fica fora da cópia.
