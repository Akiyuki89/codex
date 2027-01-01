> [!definicao]
>
> O **OPA** (*Open Policy Agent*) é um programa que só responde perguntas do tipo "pode?". O Envoy descreve o pedido, o OPA aplica as regras que você escreveu em **Rego** e devolve a decisão. No Istio, isso é a ação `CUSTOM`.

> [!analogia] O juiz de linha
>
> O juiz principal apita o jogo, e para ele a bola entrou ou não. Quando o lance é **difícil**, ele olha para o auxiliar, que tem a linha na frente e a regra na cabeça. O auxiliar levanta a bandeira, e o jogo segue. Ele não apita: só responde.

```animacao
juiz-de-linha-istio
```

## Uma regra que o YAML não alcança

"Estorno de até 500 reais, qualquer um faz. Acima disso, só o `site`, e com o código do gerente." Há uma **comparação de número** aí, e a AuthorizationPolicy não sabe comparar números.

```text loja.rego
package loja

default permitido := false

valor := to_number(input.parsed_query.valor[0])

estorno if input.parsed_path == ["anything", "estorno"]

# quem não é estorno passa direto
permitido if not estorno

permitido if { estorno; valor <= 500 }

permitido if {
	estorno
	valor > 500
	input.attributes.source.principal == "spiffe://cluster.local/ns/default/sa/site"
	input.attributes.request.http.headers["x-gerente"] != ""
}

# a resposta para o Envoy: sim ou não, com uma frase
resposta := {"allowed": true} if permitido

resposta := {
	"allowed": false,
	"http_status": 403,
	"body": "estorno acima de 500 pede o gerente\n",
} if not permitido
```

`permitido` começa em `false`, e cada bloco é um caminho até o sim. As linhas dentro de um bloco são "e"; blocos diferentes são "ou".

## O juiz no cluster

```yaml opa.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: opa
spec:
  selector: { matchLabels: { app: opa } }
  template:
    metadata: { labels: { app: opa } }
    spec:
      containers:
        - name: opa
          image: openpolicyagent/opa:1.23.3-istio-static
          args:
            - run
            - --server
            - --addr=localhost:8181
            - --set=plugins.envoy_ext_authz_grpc.addr=:9191
            - --set=plugins.envoy_ext_authz_grpc.path=loja/resposta
            - --set=decision_logs.console=true
            - /regras/loja.rego
          ports: [{ containerPort: 9191 }]
          volumeMounts: [{ name: regras, mountPath: /regras }]
      volumes: [{ name: regras, configMap: { name: regras } }]
---
apiVersion: v1
kind: Service
metadata:
  name: opa
spec:
  selector: { app: opa }
  ports: [{ name: grpc, port: 9191 }]
```

```bash
kubectl create configmap regras --from-file=loja.rego
kubectl apply -f opa.yaml
```

## Apresentar e usar

```yaml mesh-opa.yaml
apiVersion: install.istio.io/v1alpha1
kind: IstioOperator
spec:
  profile: ambient
  meshConfig:
    extensionProviders:
      - name: opa
        envoyExtAuthzGrpc:
          service: opa.default.svc.cluster.local
          port: 9191
          timeout: 0.5s
```

```yaml pergunte.yaml
apiVersion: security.istio.io/v1
kind: AuthorizationPolicy
metadata:
  name: pergunte-ao-opa
spec:
  selector: { matchLabels: { app: pedidos } }
  action: CUSTOM
  provider: { name: opa }
  rules:
    - to: [{ operation: { paths: ["/anything/*"] } }]    # só o que precisa de juiz
```

```bash
istioctl install -f mesh-opa.yaml -y
kubectl apply -f pergunte.yaml
```

## Três estornos

```bash
kubectl exec deploy/site -- curl -s -o /dev/null -w '%{http_code}\n' 'pedidos/anything/estorno?valor=120'
kubectl exec deploy/site -- curl -s -w '%{http_code}\n' 'pedidos/anything/estorno?valor=900'
kubectl exec deploy/site -- curl -s -o /dev/null -w '%{http_code}\n' -H 'x-gerente: ana' 'pedidos/anything/estorno?valor=900'
```

```text saída
200
estorno acima de 500 pede o gerente
403
200
```

A frase do segundo veio do Rego. Quem usa a loja entende o motivo, em vez de ler `RBAC: access denied`.

O OPA anota cada decisão, com os dados de entrada e o tempo gasto:

```bash
kubectl logs deploy/opa -c opa | grep '"Decision Log"' | tail -3 |
  jq -c '{caminho: .input.attributes.request.http.path, pode: .result.allowed, ms: (.metrics.timer_server_handler_ns / 1e6)}'
```

```text saída
{"caminho":"/anything/estorno?valor=120","pode":true,"ms":0.388471}
{"caminho":"/anything/estorno?valor=900","pode":false,"ms":0.178157}
{"caminho":"/anything/estorno?valor=900","pode":true,"ms":0.233769}
```

## Se o juiz faltar

```bash
kubectl scale deployment opa --replicas=0
kubectl exec deploy/site -- curl -s -o /dev/null -w '%{http_code}\n' 'pedidos/anything/estorno?valor=120'
```

```text saída
deployment.apps/opa scaled
403
```

Sem resposta, o Envoy recusa. É o comportamento seguro, e quer dizer que o OPA virou peça essencial: mais de uma cópia, ou um OPA dentro de cada pod.

```ramos
Onde pôr o OPA?
Um Deployment com três cópias -> menos memória, uma viagem de rede por pedido
Um contêiner ao lado de cada programa -> mais memória, pergunta sem sair do pod
```

## Teste a regra sem cluster

Rego se testa como código. Guarde os casos ao lado da regra e rode `opa test .` na entrega:

```text loja_test.rego
package loja

test_pequeno_passa if {
	permitido with input as {"parsed_path": ["anything", "estorno"], "parsed_query": {"valor": ["120"]}}
}

test_grande_sem_gerente_nao if {
	not permitido with input as {"parsed_path": ["anything", "estorno"], "parsed_query": {"valor": ["900"]},
		"attributes": {"request": {"http": {"headers": {}}}}}
}
```

```text saída
/regras/loja_test.rego:3:
data.loja.test_pequeno_passa: PASS (400.506µs)
/regras/loja_test.rego:7:
data.loja.test_grande_sem_gerente_nao: PASS (411.131µs)
--------------------------------------------------------------------------------
PASS: 2/2
```

> [!nao] Levar para o OPA o que cabe em cinco linhas de YAML
>
> "Só o site chama o pedidos" é [AuthorizationPolicy](/conceitos/authorizationpolicy), resolvida dentro do proxy, sem viagem. Guarde o OPA para a regra que compara, soma ou cruza dados.

> [!atencao] O proxy pergunta, o Rego responde
>
> `extensionProviders` apresenta o OPA, `CUSTOM` diz em que caminhos perguntar, e a regra em Rego tem teste. Sem resposta, o pedido é recusado: rode mais de uma cópia.
