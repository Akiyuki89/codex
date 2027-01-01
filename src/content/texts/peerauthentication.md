> [!definicao]
>
> O **PeerAuthentication** diz o que o proxy aceita **na entrada**. São dois modos principais: `PERMISSIVE`, que atende todo mundo, e `STRICT`, que só atende quem chega com mTLS.

> [!analogia] A piscina do clube
>
> No mês de adaptação, o salva-vidas deixa entrar **com ou sem exame médico**. Depois do prazo, **sem exame não entra**. Ninguém mudou a piscina; mudou o que a portaria aceita. E a sauna pode ter regra própria.

```animacao
exame-da-piscina-istio
```

## Antes: a porta aceita tudo

```bash
kubectl exec -n fora deploy/site -- curl -s frete.default
```

```text saída, sem regra nenhuma
frete v2
```

## Depois: só com documento

```yaml estrito.yaml
apiVersion: security.istio.io/v1
kind: PeerAuthentication
metadata:
  name: default
  namespace: default
spec:
  mtls:
    mode: STRICT
```

```bash
kubectl apply -f estrito.yaml
```

```text saída
peerauthentication.security.istio.io/default created
```

```bash
kubectl exec deploy/site -- curl -s frete
```

```text de dentro do mesh
frete v2
```

```bash
kubectl exec -n fora deploy/site -- curl -sS frete.default
```

```text de fora
curl: (56) Recv failure: Connection reset by peer
```

O erro é seco: a conexão é cortada **antes** do HTTP. Não há código 403 nem página, porque o proxy desligou no aperto de mãos. Guarde essa cara de erro, ela volta em [Falha de mTLS](/conceitos/falha-de-mtls-no-istio).

## Três alturas

| Onde a regra fica | Vale para |
| --- | --- |
| No `istio-system`, sem `selector` | O mesh inteiro |
| Em um namespace, sem `selector` | Aquele namespace |
| Em um namespace, com `selector` | Só os pods com aquela etiqueta |

Ganha **a mais específica**. O nome `default` nas duas primeiras é costume e ajuda a não criar duas gerais no mesmo lugar.

## Uma exceção por porta

Um coletor antigo, fora do mesh, precisa ler a porta 8080 do `pedidos`. Em vez de abrir o namespace, abra **uma porta de um serviço**:

```yaml excecao.yaml
apiVersion: security.istio.io/v1
kind: PeerAuthentication
metadata:
  name: pedidos
spec:
  selector:                       # obrigatório para usar portLevelMtls
    matchLabels: { app: pedidos }
  mtls: { mode: STRICT }
  portLevelMtls:
    8080: { mode: PERMISSIVE }    # a porta do POD, e não a do Service
```

```bash
kubectl exec -n fora deploy/site -- curl -s -o /dev/null -w '%{http_code}\n' pedidos.default/get
```

```text pedidos, pela exceção
200
```

O Service atende na 80 e o programa na **8080**. Escrever 80 aqui não daria erro nenhum, e também não faria efeito.

## Qual regra está valendo?

```bash
istioctl experimental describe pod $(kubectl get pod -l app=frete,version=v1 -o name | cut -d/ -f2)
```

```text saída
Pod: frete-v1-58f9b5b999-rjb6k
   Pod Revision: default
   Pod does not expose ports
--------------------
Service: frete
   Port: http 80/HTTP targets pod port 5678
--------------------
Effective PeerAuthentication:
   Workload mTLS mode: STRICT
Applied PeerAuthentication:
   default.default
Skipping Gateway information (no ingress gateway pods)
```

**O proxy recebe uma conexão**

```fluxo
Há regra com selector para este pod? Usa essa
Não: há regra no namespace? Usa essa
Não: há regra no istio-system? Usa essa
Nenhuma: PERMISSIVE
```

> [!nao] Usar DISABLE para resolver um erro
>
> Existe o modo `DISABLE`, que desliga o mTLS na porta. O erro some, junto com a identidade de quem chama, e toda regra que usa o nome para de funcionar. Descubra quem está sem proxy e trate só esse caso.

> [!atencao] Quem recebe decide
>
> PERMISSIVE serve para a mudança; STRICT é o destino. A regra fica do lado de quem recebe, corta antes do HTTP, e a mais próxima do pod ganha.
