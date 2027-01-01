> [!definicao]
>
> Os dois modos fazem o mesmo trabalho com peças em lugares diferentes. A escolha depende de **quais recursos** você usa, de **quanto custa** cada pod e de **quem** pode reiniciar os programas.

> [!analogia] Carro próprio ou metrô
>
> O **carro** está sempre à porta, faz qualquer caminho e custa mesmo parado. O **metrô** é dividido com todos, sai mais barato e atende quase todos os trajetos. Muita gente usa os dois, conforme o dia.

```animacao
carro-ou-metro-istio
```

## Lado a lado

| | Sidecar | Ambient |
| --- | --- | --- |
| Onde fica o proxy | Em cada pod | Um por máquina, mais waypoints |
| Ligar | Recria os pods | Uma etiqueta |
| Atualizar | Recria os pods | Troca o ztunnel e os waypoints |
| Memória | Cresce com os **pods** | Cresce com as **máquinas** e o que usa camada 7 |
| VirtualService | Estável | Alfa: use HTTPRoute |
| EnvoyFilter | Sim | Não nos waypoints |
| Vários clusters | Beta, com anos de uso | Beta, mais recente |
| Máquinas virtuais | Sim | Não |
| Isolamento | Um proxy por programa | Pods da máquina dividem o ztunnel |
| Programa que faz mTLS só pelo sidecar vizinho | Funciona igual | Funciona igual |

## Quatro perguntas

```ramos
O que descreve vocês?
Começando agora, sem nada instalado -> Ambient
Usamos EnvoyFilter, máquinas virtuais ou VirtualService complexo -> Sidecar
Não podemos reiniciar os programas -> Ambient
Já temos sidecar e tudo vai bem -> Fique, e teste o ambient em um namespace
```

## Os dois juntos

Um namespace com sidecar e outro com ambient se falam, com mTLS nos dois sentidos:

```bash
kubectl get pods -A -l app=site
kubectl exec -n casa deploy/site -- curl -s frete.vila
kubectl exec -n vila deploy/site -- curl -s frete.casa
```

```text saída
NAMESPACE   NAME                    READY   STATUS    RESTARTS   AGE
casa        site-79977674f5-7g2qh   2/2     Running   0          14s
vila        site-79977674f5-nr7kc   1/1     Running   0          5s
frete v2
frete v1
```

Em `casa`, o pod é 2/2 (sidecar). Em `vila`, 1/1 (ambient). As duas chamadas chegaram. Para tirar a dúvida sobre a cifra, exija mTLS nos dois e repita:

```yaml so-cifrado.yaml
apiVersion: security.istio.io/v1
kind: PeerAuthentication
metadata: { name: padrao, namespace: istio-system }
spec:
  mtls: { mode: STRICT } # recuse conversa sem cifra, em todo o mesh
```

```bash
kubectl apply -f so-cifrado.yaml
kubectl exec -n casa deploy/site -- curl -s frete.vila
kubectl exec -n vila deploy/site -- curl -s frete.casa
```

```text saída
peerauthentication.security.istio.io/padrao created
frete v1
frete v2
```

Continuam chegando: eram cifradas desde o começo.

## Um pod não usa os dois

Se o pod tem sidecar **e** a etiqueta do ambient está no namespace, vale o sidecar: o ambient deixa esse pod em paz. Evite a mistura no mesmo namespace, porque fica difícil saber qual regra age onde.

> [!nao] Escolher pelo modo mais novo e descobrir depois o que falta
>
> Antes de decidir, liste as regras que você já usa e procure cada uma na página "Feature Status" do Istio. O que está marcado como alfa pode mudar sem aviso.

> [!atencao] Comece pelo ambient, com lista na mão
>
> Para um mesh novo, ele custa menos e não reinicia nada. EnvoyFilter, máquinas virtuais e VirtualService elaborado ainda pedem sidecar. E dá para ter um de cada, por namespace.
