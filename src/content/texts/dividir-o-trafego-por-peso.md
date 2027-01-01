> [!definicao]
>
> Dividir por **peso** é dizer "90% dos pedidos para a versão antiga, 10% para a nova". Quem sorteia, a cada pedido, é o proxy de quem chama.

> [!analogia] A degustação no mercado
>
> De cada dez clientes, um prova o queijo novo. A atendente não olha quem é: **sorteia**. Também não importa se há uma caixa do novo e trinta do antigo no estoque; a proporção é a que ela decidiu.

```animacao
degustacao-no-mercado-istio
```

## Sem o mesh

O Kubernetes divide por **cópia**. Para mandar 1% à versão nova, seriam 99 cópias da antiga e 1 da nova. O peso separa as duas coisas: quantas cópias existem e quanto cada versão recebe.

## A regra

```yaml frete-90-10.yaml
apiVersion: networking.istio.io/v1
kind: DestinationRule
metadata: { name: frete }
spec:
  host: frete
  subsets: [{ name: v1, labels: { version: v1 } }, { name: v2, labels: { version: v2 } }]
---
apiVersion: networking.istio.io/v1
kind: VirtualService
metadata: { name: frete }
spec:
  hosts: [frete]
  http:
    - route:
        - { destination: { host: frete, subset: v1 }, weight: 90 }
        - { destination: { host: frete, subset: v2 }, weight: 10 }
```

Há **uma** cópia de cada versão. Em mil chamadas:

```bash
kubectl apply -f frete-90-10.yaml
kubectl exec deploy/site -- sh -c 'for i in $(seq 1000); do curl -s frete; done' | sort | uniq -c
```

```text saída
    914 frete v1
     86 frete v2
```

Perto de 900 e 100, e nunca exato: é um sorteio. Com dez chamadas, dá para sair zero ou três da nova, sem defeito nenhum.

## Mudar é na hora

```bash
kubectl patch virtualservice frete --type=json -p '[
  {"op":"replace","path":"/spec/http/0/route/0/weight","value":50},
  {"op":"replace","path":"/spec/http/0/route/1/weight","value":50}]'
kubectl exec deploy/site -- sh -c 'for i in $(seq 1000); do curl -s frete; done' | sort | uniq -c
```

```text saída
virtualservice.networking.istio.io/frete patched
    499 frete v1
    501 frete v2
```

Nenhum pod nasceu nem morreu.

## No HTTPRoute

```yaml trecho
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata: { name: frete }
spec:
  parentRefs: [{ group: "", kind: Service, name: frete, port: 80 }]
  rules:
    - backendRefs:
        - { name: frete-v1, port: 80, weight: 90 }
        - { name: frete-v2, port: 80, weight: 10 }
```

Aqui os pesos são **relativos** (9 e 1 dariam no mesmo), e cada versão tem o próprio Service.

```ramos
Que tipo de divisão eu preciso?
Uma parte qualquer dos pedidos -> Peso
Sempre as mesmas pessoas na versão nova -> Cabeçalho ou cookie: teste A/B
Copiar sem que ninguém perceba -> Espelhamento
```

> [!nao] Peso 0 e a versão nova ainda recebe pedidos
>
> Se um cliente está fora do mesh, ele não lê a regra e cai no rodízio do Kubernetes, que inclui a versão nova. Antes de confiar no peso, confira se todos os que chamam têm proxy (ou se o serviço tem waypoint).

> [!atencao] Um sorteio por pedido
>
> Pesos que somam 100, independentes do número de cópias, e mudança na hora. Para manter a mesma pessoa na mesma versão, use outra ferramenta.
