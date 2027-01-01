> [!definicao]
>
> **Negar por padrão** é começar com a porta fechada e abrir só o que alguém precisa. No Istio isso é uma `AuthorizationPolicy` com `spec: {}`: uma lista de convidados **vazia**.

> [!analogia] As chaves do hotel
>
> Na recepção, todo cartão nasce **sem abrir nada**. Fez a reserva do 204? O cartão abre o 204 e a piscina. A camareira abre os quartos do andar dela. Ninguém escreveu uma lista de portas proibidas: o que não foi liberado está fechado.

```animacao
cartao-do-hotel-istio
```

## Por que nesse sentido?

```ramos
Você esqueceu um caso. E agora?
Tudo aberto, com proibições -> o esquecido fica aberto, e ninguém avisa
Tudo fechado, com liberações -> o esquecido dá 403, e alguém reclama em um minuto
```

A documentação do Istio recomenda o segundo jeito pela mesma razão: o erro vira reclamação, e não incidente.

## Desenhe antes

Quem fala com quem, na nossa loja?

| Quem chama | Quem recebe | Para quê |
| --- | --- | --- |
| site | frete | `GET` |
| site | pedidos | `GET` e `POST` |
| frete | ninguém | |
| pedidos | ninguém | |

Em um sistema que já existe, tire essa tabela do [mapa do Kiali](/conceitos/kiali-mapa-do-trafego) ou da métrica `istio_requests_total`, com as colunas `source_workload` e `destination_workload`.

## Fechar

```yaml fechado.yaml
apiVersion: security.istio.io/v1
kind: AuthorizationPolicy
metadata:
  name: nega-tudo
  namespace: default
spec: {}          # nenhuma regra ALLOW bate: ninguém entra
```

```bash
kubectl apply -f fechado.yaml
```

```bash
for alvo in frete pedidos/get; do
  kubectl exec deploy/site -- curl -s -w "  $alvo %{http_code}\n" $alvo
done
```

```text tudo fechado
RBAC: access denied  frete 403
RBAC: access denied  pedidos/get 403
```

## Abrir, uma porta por vez

```yaml aberto.yaml
apiVersion: security.istio.io/v1
kind: AuthorizationPolicy
metadata:
  name: frete
spec:
  selector:
    matchLabels: { app: frete }
  rules:
    - from: [{ source: { serviceAccounts: ["site"] } }]
      to: [{ operation: { methods: ["GET"] } }]
---
apiVersion: security.istio.io/v1
kind: AuthorizationPolicy
metadata:
  name: pedidos
spec:
  selector:
    matchLabels: { app: pedidos }
  rules:
    - from: [{ source: { serviceAccounts: ["site"] } }]
      to: [{ operation: { methods: ["GET", "POST"] } }]
```

```bash
kubectl apply -f aberto.yaml
```

```text a tabela, testada
site -> frete GET: 200
site -> pedidos/get GET: 200
site -> pedidos/post POST: 200
site -> pedidos/delete DELETE: 403
```

A tabela do papel virou resultado. O `DELETE`, que ninguém pediu, continua fechado.

## O outro lado também conta

Teste o que **não** deveria funcionar. Um teste que só confere os 200 passa até com a porta escancarada:

```bash
kubectl run estranho --image=curlimages/curl:8.16.0 -- sleep infinity
kubectl exec estranho -- curl -s -o /dev/null -w '%{http_code}\n' pedidos/get
```

```text um pod sem convite
403
```

## O mesh inteiro

A mesma regra no `istio-system` fecha todos os namespaces, também os de amanhã. Antes disso, confira se já existem as liberações de quem costuma ser esquecido:

- o **gateway de entrada**, que chama os serviços com a conta dele;
- o **Prometheus**, se ele lê métricas direto da porta do programa;
- tarefas agendadas e webhooks.

As sondas de saúde do Kubernetes não entram nessa lista: o agente do sidecar as responde por outro caminho.

No modo ambient com waypoint há uma segunda porta a fechar, com uma regra presa à `GatewayClass` `istio-waypoint`, no `istio-system`. Os detalhes estão em [Regras de camada 7](/conceitos/regras-de-camada-7-no-ambient).

> [!nao] Fechar a produção na sexta-feira
>
> Fechar e ir descobrindo quem reclama é um teste com o cliente dentro. Aplique primeiro as **liberações**, que não mudam nada enquanto a porta está aberta, ensaie com o [modo de ensaio](/conceitos/testar-regra-em-modo-de-ensaio), e só então feche.

> [!atencao] Fechado de fábrica, aberto por nome
>
> `spec: {}` fecha. Cada serviço ganha uma liberação curta, com quem chama e o que pede. Libere antes de fechar, e teste também o que deve falhar.
