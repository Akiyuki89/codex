> [!definicao]
>
> No ambient, uma regra é cumprida pelo **ztunnel** (camada 4) ou pelo **waypoint** (camada 7). Saber em qual das duas ela cai evita a maior parte das surpresas.

> [!analogia] Portaria e recepção
>
> "Só entra funcionário" o **porteiro** resolve. "Só entra quem tem reunião às 15 h com a Ana" ele não tem como saber: é com a **recepção**. Pendurar o segundo aviso na portaria não faz ninguém conferir agenda.

```animacao
aviso-no-lugar-errado-istio
```

## A tabela

| Recurso | ztunnel | Waypoint |
| --- | --- | --- |
| mTLS e identidade | Sim | Sim |
| PeerAuthentication | Sim | — |
| Permitir por conta, namespace, endereço ou porta | Sim | Sim |
| Permitir por método, caminho ou cabeçalho | — | Sim |
| Conferir JWT | — | Sim |
| HTTPRoute: peso, cabeçalho, redirecionar | — | Sim |
| Prazo e nova tentativa | — | Sim |
| Tirar cópia doente (outlier detection) | — | Sim |
| Preferir a mesma zona | Sim | Sim |
| Ligações, bytes | Sim | Sim |
| Pedidos, códigos, tempo de resposta | — | Sim |
| Rastros | — | Sim |
| EnvoyFilter | — | — |

## Como a regra escolhe a camada

Não é pelo conteúdo: é pelo **endereçamento**.

```ramos
Como a AuthorizationPolicy aponta o alvo?
selector com etiquetas de pod -> Vale no ztunnel
targetRefs com um Service ou um Gateway -> Vale no waypoint
Nenhum dos dois -> Vale no ztunnel, para o namespace
```

## Regra de camada 7 na portaria

O que acontece se uma regra que fala de método for parar no ztunnel?

```yaml so-leitura.yaml
apiVersion: security.istio.io/v1
kind: AuthorizationPolicy
metadata: { name: so-leitura }
spec:
  selector: { matchLabels: { app: pedidos } } # aponta para pods: ztunnel
  action: ALLOW
  rules:
    - to: [{ operation: { methods: [GET] } }] # e fala de método: camada 7
```

```bash
kubectl apply -f so-leitura.yaml
kubectl exec deploy/site -- curl -s -o /dev/null -w '%{http_code}\n' pedidos/get
```

```text saída
000
command terminated with exit code 56
```

Um GET, que a regra **permite**, foi recusado. O ztunnel não sabe ler método, então nada combina com a regra, e o que não combina com uma lista de permissões é negado. Ele errou para o lado **seguro**.

O Istio avisa no próprio recurso:

```bash
kubectl get authorizationpolicy so-leitura -o json | jq -r '.status.conditions[] | .message'
```

```text saída
ztunnel does not support HTTP attributes (found: methods). In ambient mode you must use a waypoint proxy to 
enforce HTTP rules. Within an ALLOW policy, rules matching HTTP attributes are omitted. This will be more 
restrictive than requested.
```

> [!sim] Com DENY, o erro é para o lado perigoso
>
> Uma regra de **negar** que só fala de caminho ou método, no ztunnel, nunca combina com nada. Logo, não nega: **deixa passar**. Negações de camada 7 precisam estar no waypoint, com `targetRefs`.

## E quando surge um waypoint?

O ztunnel do destino deixa de ver o site: quem bate à porta dele agora é o **waypoint**. Uma regra antiga, por conta de origem, no ztunnel, passa a recusar tudo. A regra precisa mudar de lugar junto. O artigo de [camada 7](/conceitos/regras-de-camada-7-no-ambient) mostra a versão certa.

> [!nao] Procurar por que a regra "não pegou" antes de olhar o status
>
> O recurso traz a resposta escrita. `kubectl describe authorizationpolicy NOME` antes de qualquer outra coisa.

> [!atencao] Endereço primeiro, conteúdo depois
>
> `selector` vai para a portaria, `targetRefs` vai para a recepção. Se a regra fala de HTTP, use `targetRefs`, ou ela nega demais (ALLOW) ou de menos (DENY).
