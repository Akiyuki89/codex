> [!definicao]
>
> Um YAML do Istio pode estar **bem escrito** e mandar o tráfego para um lugar que não existe. No **CI**, a cada pull request, um conjunto de testes confere as regras antes de elas chegarem a alguém.

> [!analogia] As peneiras da farinha
>
> A primeira peneira segura as **pedras**. A segunda, os **grãos** inteiros. A terceira, o que é fino demais para o olho. Ninguém começa pela mais fina: entope logo. E no fim, o padeiro ainda faz **um pãozinho** antes de assar trezentos.

```animacao
peneiras-da-farinha-istio
```

## Os arquivos do teste

```yaml regras/servicos.yaml
apiVersion: v1
kind: Service
metadata: { name: frete, namespace: loja }
spec: { selector: { app: frete }, ports: [{ name: http, port: 80 }] }
---
apiVersion: v1
kind: Namespace
metadata: { name: loja, labels: { istio-injection: enabled } }
```

```yaml regras/rota.yaml
apiVersion: networking.istio.io/v1
kind: VirtualService
metadata: { name: frete, namespace: loja }
spec:
  hosts: [frete]
  http:
    - route:
        - { destination: { host: frete, subset: v1 }, weight: 90 }
        - { destination: { host: frete, subset: v2 }, weight: 10 }
```

Bem escrito. Falta o DestinationRule que explica o que é `v1` e `v2`.

## Peneira 1: o formato

```bash
istioctl validate -f regras/; echo "código de saída: $?"
```

```text saída
"regras/servicos.yaml" is valid
"regras/rota.yaml" is valid
código de saída: 0
```

Passou, porque cada campo existe e tem o tipo certo. Se você errar a digitação, ela segura:

```bash
sed 's/weight: 10/peso: 10/' regras/rota.yaml > errada.yaml
istioctl validate -f errada.yaml; echo "código de saída: $?"
```

```text saída
Error: 1 error occurred:
	* VirtualService/loja/frete: cannot parse proto message: unknown field "peso" in 
istio.networking.v1alpha3.HTTPRouteDestination

código de saída: 1
```

## Peneira 2: o sentido

```bash
istioctl analyze -A --use-kube=false regras/; echo "código de saída: $?"
```

```text saída
Error [IST0101] (VirtualService loja/frete regras/rota.yaml:8) Referenced host+subset in destinationrule not 
found: "frete+v1"
Error [IST0101] (VirtualService loja/frete regras/rota.yaml:9) Referenced host+subset in destinationrule not 
found: "frete+v2"
Error: Analyzers found issues when analyzing all namespaces.
See https://istio.io/v1.32/docs/reference/config/analysis for more information about causes and resolutions.
código de saída: 79
```

O `--use-kube=false` olha **só os arquivos**, sem cluster. Por isso é preciso entregar também os serviços: a análise só conhece o que recebeu.

E não esqueça o `-A`. Sem ele, a análise olha apenas o namespace `default`, ignora o resto e responde "nenhum problema" para este mesmo erro. É a pior falha possível em um teste: a que passa sempre.

O código de saída diferente de zero é o que pinta o pull request de vermelho. Para reprovar também com avisos, use `--failure-threshold Warning`.

Com o conserto:

```yaml regras/destino.yaml
apiVersion: networking.istio.io/v1
kind: DestinationRule
metadata: { name: frete, namespace: loja }
spec:
  host: frete
  subsets:
    - { name: v1, labels: { version: v1 } }
    - { name: v2, labels: { version: v2 } }
```

```bash
istioctl analyze -A --use-kube=false --failure-threshold Warning regras/; echo "código de saída: $?"
```

```text saída

✔ No validation issues found when analyzing:
  - regras/destino.yaml
  - regras/rota.yaml
  - regras/servicos.yaml
código de saída: 0
```

## Peneira 3: as regras da casa

O Istio não sabe que **a sua empresa** exige um prazo em toda rota. Um programa curto sabe:

```js casa.mjs
// casa.mjs : lê o JSON do kubectl e cobra as regras da empresa
const { items = [] } = JSON.parse(await new Response(process.stdin).text());
let falhas = 0;
const falha = (r, texto) => { falhas++; console.log(`REPROVADO ${r.kind} ${r.metadata.name}: ${texto}`); };

for (const r of items) {
  if (r.kind === "VirtualService")
    for (const rota of r.spec.http ?? [])
      if (!rota.timeout) falha(r, "falta timeout");
  if (r.kind === "AuthorizationPolicy" && r.spec?.rules?.some((x) => Object.keys(x).length === 0))
    falha(r, "regra vazia libera todo mundo");
  if (r.kind === "EnvoyFilter") falha(r, "EnvoyFilter só com a equipe de plataforma");
}
console.log(falhas ? `${falhas} problema(s)` : "tudo certo");
process.exit(falhas ? 1 : 0);
```

```bash
kubectl create -f regras/ --dry-run=client -o json | jq -s '{items: map(.items // [.]) | add}' | node casa.mjs
```

```text saída
REPROVADO VirtualService frete: falta timeout
1 problema(s)
código de saída: 1
```

Quem prefere uma linguagem própria para políticas usa OPA ou Kyverno. A ideia é a mesma.

## Peneira 4: um pedido de verdade

Um cluster descartável dentro do CI, a regra aplicada e a pergunta que interessa: **chegou onde devia?**

```bash
kubectl apply -f regras/
kubectl exec -n loja deploy/site -- sh -c \
  'for i in $(seq 200); do curl -s frete; done' | sort | uniq -c
```

```text cerca de 90 e 10
    175 v1
     25 v2
```

## A esteira

```yaml trecho
name: mesh
on: { pull_request: { paths: ["regras/**"] } }
permissions: { contents: read }
jobs:
  conferir:
    runs-on: ubuntu-24.04
    env: { ISTIO_VERSION: 1.32.2 }                # a MESMA versão do cluster
    steps:
      - uses: actions/checkout@v7
      - run: |
          curl -fsSL "https://github.com/istio/istio/releases/download/$ISTIO_VERSION/istioctl-$ISTIO_VERSION-linux-amd64.tar.gz" | tar xz
          sudo mv istioctl /usr/local/bin/
      - run: istioctl validate -f regras/
      - run: istioctl analyze -A --use-kube=false --failure-threshold Warning regras/
```

Esse arquivo é um modelo: os comandos rodaram no laboratório, a esteira no GitHub, não.

```ramos
O que cada peneira pega?
validate -> campo escrito errado, valor do tipo errado
analyze -> subset que não existe, gateway que não existe, regras em conflito
Regras da casa -> falta de prazo, liberação ampla, tipo proibido
Pedido de verdade -> a regra vale, e não faz o que você queria
```

**Quanto tempo leva**

```fluxo
validate: um segundo
analyze: poucos segundos
Regras da casa: um segundo
Cluster descartável: alguns minutos, só quando muda rota
```

> [!nao] Usar um istioctl de outra versão no CI
>
> Ele conhece campos que o cluster não conhece, ou reclama de campos que já existem. Escreva a versão em **um** lugar e atualize junto com o cluster.

> [!atencao] Da pedra ao pãozinho
>
> Formato, sentido, regras da casa e um pedido de verdade. As três primeiras levam segundos e não precisam de cluster: rode em todo pull request.
