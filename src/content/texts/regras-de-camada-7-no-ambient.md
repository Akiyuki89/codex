> [!definicao]
>
> Uma **regra de camada 7** decide pelo **pedido**: método, caminho, cabeçalho, pessoa do JWT. No ambient, quem a cumpre é o waypoint, e a regra se prende ao serviço com **`targetRefs`**.

> [!analogia] A recepção e a porta dos fundos
>
> A recepcionista confere o motivo da visita com todo cuidado. De nada adianta se a **porta dos fundos** fica aberta e leva ao mesmo escritório. Segurança completa são duas coisas: a pergunta na recepção e a tranca que obriga a passar por ela.

```animacao
recepcao-e-porta-dos-fundos-istio
```

## A regra

Só o site, e só para ler:

```yaml pedidos-leitura.yaml
apiVersion: security.istio.io/v1
kind: AuthorizationPolicy
metadata: { name: pedidos-leitura }
spec:
  targetRefs: [{ kind: Service, group: "", name: pedidos }] # no waypoint
  action: ALLOW
  rules:
    - from: [{ source: { principals: [cluster.local/ns/default/sa/site] } }]
      to: [{ operation: { methods: [GET], paths: [/get, /headers] } }]
```

```bash
kubectl apply -f pedidos-leitura.yaml
kubectl exec deploy/site -- curl -s -w '%{http_code}\n' -o /dev/null pedidos/get
kubectl exec deploy/site -- curl -s -w ' %{http_code}\n' -X POST pedidos/post
kubectl exec deploy/site -- curl -s -w ' %{http_code}\n' pedidos/uuid
```

```text saída
200
RBAC: access denied 403
RBAC: access denied 403
```

`RBAC: access denied` com **403** é a assinatura do waypoint. Compare com a camada 4, em que a ligação só era cortada.

## A porta dos fundos

O waypoint cuida do que vai para o **serviço**. E quem chama o **endereço do pod**?

```bash
IP=$(kubectl get pod -l app=pedidos -o jsonpath='{.items[0].status.podIP}')
kubectl exec deploy/site -- curl -s -o /dev/null -w '%{http_code}\n' -X POST $IP:8080/post
```

```text saída
200
```

O POST proibido **passou**. A regra não falhou: aquele pedido nunca chegou à recepção.

## A tranca

A solução é uma regra de camada 4, no ztunnel dos pedidos: só entra quem vem **do waypoint**.

```yaml so-pelo-waypoint.yaml
apiVersion: security.istio.io/v1
kind: AuthorizationPolicy
metadata: { name: pedidos-so-pelo-waypoint }
spec:
  selector: { matchLabels: { app: pedidos } } # no ztunnel
  action: ALLOW
  rules:
    - from: [{ source: { principals: [cluster.local/ns/default/sa/waypoint] } }]
```

```bash
kubectl apply -f so-pelo-waypoint.yaml
IP=$(kubectl get pod -l app=pedidos -o jsonpath='{.items[0].status.podIP}')
kubectl exec deploy/site -- curl -s -o /dev/null -w 'pela recepção: %{http_code}\n' pedidos/get
kubectl exec deploy/site -- curl -s -o /dev/null -w 'pelos fundos: %{http_code}\n' -X POST $IP:8080/post
```

```text saída
pela recepção: 200
pelos fundos: 000
command terminated with exit code 56
```

A conta de serviço do waypoint tem o **nome dele**: aqui, `waypoint`. A mesma tranca protege se alguém apagar o waypoint por engano: sem ela, o tráfego passaria direto, sem regra nenhuma.

**A dupla que fecha o assunto**

```fluxo
Regra 1, com targetRefs: o que cada um pode pedir
Regra 2, com selector: só o waypoint entra no pod
Testar pelo nome do serviço
Testar pelo endereço do pod
```

## A que prender a regra?

| `targetRefs` aponta para | Vale para |
| --- | --- |
| Um `Service` | Só aquele serviço |
| O `Gateway` do waypoint | Todos os que passam por ele |
| Um `ServiceEntry` | Um serviço [de fora](/conceitos/saida-controlada-no-ambient) |

> [!nao] Deixar a regra antiga, por conta de origem, no ztunnel
>
> Com o waypoint no meio, o ztunnel do destino vê a conta **do waypoint**, e não a do site. Uma regra com `selector` e `principals: [.../sa/site]` passa a recusar tudo. Mova-a para `targetRefs`.

> [!atencao] Pergunta na recepção, tranca nos fundos
>
> `targetRefs` com o que pode ser pedido, e um `selector` que só aceita o waypoint. Teste sempre pelos dois caminhos.
