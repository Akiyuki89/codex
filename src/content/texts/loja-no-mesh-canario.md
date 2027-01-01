> [!definicao]
>
> O frete ganha uma **versão 2**. Um roteiro curto muda os pesos da rota, espera, pergunta ao waypoint quantos erros a versão nova deu e decide: **sobe mais** ou **volta tudo**.

> [!analogia] Receita nova em uma mesa
>
> O cozinheiro serve a receita nova em **uma** mesa e fica na porta, com uma prancheta. Um prato devolvido e ele já diz à cozinha: "volta para a antiga". Sem reunião, porque a regra foi combinada de manhã.

```animacao
receita-nova-em-uma-mesa-istio
```

## Duas versões, uma rota

No ambient, cada versão tem o próprio Service, e o `frete` de sempre continua sendo o nome que a vitrine chama:

```yaml canario.yaml
apiVersion: v1
kind: Service
metadata: { name: frete-v1, namespace: loja }
spec: { selector: { app: frete, version: v1 }, ports: [{ name: http, port: 80, targetPort: 8000 }] }
---
apiVersion: v1
kind: Service
metadata: { name: frete-v2, namespace: loja }
spec: { selector: { app: frete, version: v2 }, ports: [{ name: http, port: 80, targetPort: 8000 }] }
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata: { name: frete, namespace: loja }
spec:
  parentRefs: [{ group: "", kind: Service, name: frete, port: 80 }]
  rules:
    - backendRefs:
        - { name: frete-v1, port: 80, weight: 100 }
        - { name: frete-v2, port: 80, weight: 0 }
```

## O roteiro

```bash canario.sh
#!/bin/sh
# canario.sh : leva o frete da v1 para a v2, e volta se houver mais de 2% de erro
PASSOS="10 25 50 100"; ESPERA=${ESPERA:-20}; LIMITE=2

peso() {
  kubectl patch httproute frete -n loja --type=json -p "[
    {\"op\":\"replace\",\"path\":\"/spec/rules/0/backendRefs/0/weight\",\"value\":$((100 - $1))},
    {\"op\":\"replace\",\"path\":\"/spec/rules/0/backendRefs/1/weight\",\"value\":$1}]" > /dev/null
}
contar() { # total e erros da v2, somados nas cópias do waypoint
  for p in $(kubectl get pod -n loja -l gateway.networking.k8s.io/gateway-name=waypoint -o name); do
    kubectl exec -n loja $p -- pilot-agent request GET stats/prometheus 2>/dev/null
  done | awk '/^istio_requests_total/ && /destination_workload="frete-v2"/ {
    t += $NF; if (/response_code="5/) e += $NF } END { print t+0, e+0 }'
}

for p in $PASSOS; do
  set -- $(contar); t0=$1 e0=$2
  peso $p; sleep $ESPERA
  set -- $(contar); t=$(($1 - t0)) e=$(($2 - e0))
  echo "peso $p%: $t pedidos na v2, $e erros"
  if [ $t -lt 5 ]; then echo "quase sem tráfego: não dá para decidir. Voltando."; peso 0; exit 1; fi
  if [ $((e * 100)) -gt $((t * LIMITE)) ]; then echo "acima de $LIMITE%. Voltando para a v1."; peso 0; exit 1; fi
done
echo "a v2 atende todo mundo"
```

Três decisões estão escritas ali: o **limite**, a **espera** e o que fazer **sem dados**. A última é a que mais se esquece: sem pedidos, não há prova de nada, e ele volta.

## Uma v2 com defeito

Com visitas acontecendo, a v2 falha em um de cada três pedidos:

```bash
kubectl set env deployment/frete-v2 -n loja FALHA=0.3
sh canario.sh
kubectl get httproute frete -n loja -o jsonpath='{.spec.rules[0].backendRefs[*].weight}'
```

```text saída
peso 10%: 43 pedidos na v2, 17 erros
acima de 2%. Voltando para a v1.
100 0
```

Parou no primeiro passo. E as pessoas que caíram na v2 com defeito? Viram "frete a combinar", porque a vitrine tinha um plano B.

## A v2 corrigida

```bash
kubectl set env deployment/frete-v2 -n loja FALHA-
sh canario.sh
```

```text saída
peso 10%: 42 pedidos na v2, 0 erros
peso 25%: 93 pedidos na v2, 0 erros
peso 50%: 201 pedidos na v2, 0 erros
peso 100%: 377 pedidos na v2, 0 erros
a v2 atende todo mundo
```

## Onde isso roda de verdade

```ramos
Quem executa o roteiro?
Um projeto pequeno -> A esteira de entrega, depois do deploy
Muitos serviços -> Argo Rollouts ou Flagger
Regras no Git com Argo CD -> Argo Rollouts, para o peso não brigar com o Git
```

Este último ponto merece atenção: se uma ferramenta mantém o cluster igual ao Git, ela **desfaz** o peso que o roteiro acabou de mudar. Ou a ferramenta ignora esse campo, ou o canário é feito por quem conversa com ela.

O roteiro também some com o tempo: em produção, a conta viria do [Prometheus](/conceitos/prometheus-com-istio), que soma todas as cópias e guarda o histórico.

> [!nao] Escolher o limite olhando só a versão nova
>
> Se a loja toda está com 3% de erro por causa do banco, a v2 será reprovada sem culpa. Uma melhoria do roteiro é comparar a v2 com a v1 no mesmo período.

> [!atencao] Prancheta na porta
>
> Passos, espera, limite e o que fazer sem dados, tudo combinado antes. O waypoint conta, o roteiro decide, e voltar é mudar um número.
