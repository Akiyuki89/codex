> [!definicao]
>
> Uma **regra de camada 4** diz **qual serviço** pode abrir ligação com qual. Quem a cumpre é o ztunnel do destino, olhando a identidade de quem bate.

> [!analogia] A lista na porta do depósito
>
> Na porta há uma lista: "entram Carla e João". O vigia olha o **crachá**, confere o nome e abre ou não. Não quer saber o que a Carla vai buscar. E basta existir a lista para que **quem não está nela** fique de fora.

```animacao
lista-na-porta-do-deposito-istio
```

## Sem regra, todos entram

Vamos acrescentar um segundo cliente, com outra identidade:

```bash
kubectl create serviceaccount curioso
kubectl run curioso --image=curlimages/curl:8.16.0 \
  --overrides='{"spec":{"serviceAccountName":"curioso"}}' -- sleep infinity
```

```bash
kubectl exec deploy/site -- curl -s frete
kubectl exec curioso     -- curl -s frete
```

```text saída
frete v2
frete v2
```

## A lista

```yaml so-o-site.yaml
apiVersion: security.istio.io/v1
kind: AuthorizationPolicy
metadata: { name: frete-so-para-o-site }
spec:
  selector: { matchLabels: { app: frete } } # quem está protegido
  action: ALLOW
  rules:
    - from:
        - source:
            principals: [cluster.local/ns/default/sa/site] # quem entra
```

```bash
kubectl apply -f so-o-site.yaml
kubectl exec deploy/site -- curl -s frete
kubectl exec curioso     -- curl -sS frete
```

```text saída
frete v2
curl: (56) Recv failure: Connection reset by peer
command terminated with exit code 56
```

O curioso recebeu **ligação cortada**, e não um "403 proibido". Código 403 é HTTP, e o ztunnel não fala HTTP. O motivo está no registro dele:

```bash
kubectl logs -n istio-system daemonset/ztunnel | grep curioso | grep inbound | tail -1
```

```text saída
2026-12-31T16:40:35.391147Z error
src.identity="spiffe://cluster.local/ns/default/sa/curioso"
dst.service="frete.default.svc.cluster.local"
error="connection closed due to policy rejection: allow policies exist, but none allowed"
```

## O que dá para usar

| Campo | Fala de |
| --- | --- |
| `principals` | A conta de quem chama |
| `namespaces` | O namespace inteiro |
| `ipBlocks` | Faixas de endereço |
| `ports` (em `to.operation`) | A porta do destino |

Qualquer outro campo, como `methods` ou `paths`, é de camada 7 e pede [outro lugar](/conceitos/regras-de-camada-7-no-ambient).

```ramos
A chamada foi cortada. E agora?
O registro cita "policy" ou "401" -> A conta não está na lista
Cita "connection refused" -> O programa não escuta nessa porta
Não há linha nenhuma -> Um dos dois está fora do mesh
```

> [!nao] Escrever a identidade com spiffe:// na frente
>
> Em `principals`, o nome vai **sem** o começo: `cluster.local/ns/default/sa/site`. Com `spiffe://`, não combina com ninguém, e todos ficam de fora.

> [!atencao] Crachá na mão, lista na porta
>
> `selector` diz quem é protegido e `principals`, quem entra. Existindo a lista, o resto fica de fora, com ligação cortada e o motivo no registro do ztunnel.
