> [!definicao]
>
> As mensagens que mais aparecem com o Istio, cada uma com a **causa provável** e o **comando que confirma**. Procure com Ctrl+F.

## Antes de tudo

```bash
istioctl analyze --all-namespaces
istioctl proxy-status
kubectl get pods -n istio-system
```

Regra errada, proxy sem atualização ou peça fora do ar: um dos três explica boa parte dos casos.

## A chamada falha

| Você vê | Causa provável | Confirme com |
| --- | --- | --- |
| `503` e `no healthy upstream` | Nenhuma cópia pronta, ou o subset não existe | `istioctl proxy-config endpoints` |
| `upstream connect error or disconnect/reset before headers` | Porta errada, programa caiu ou TLS diferente dos dois lados | A [sigla](/conceitos/tabela-das-response-flags) no registro |
| `503` só durante as atualizações | O programa sai antes de o proxy parar de mandar | `preStop` e prontidão. Veja [503](/conceitos/erro-503-no-istio) |
| `404` com `server: istio-envoy` | Nenhuma rota combina | `istioctl proxy-config routes` |
| `403` e `RBAC: access denied` | Uma AuthorizationPolicy | `istioctl experimental authz check` |
| `401` e `Jwt is missing` ou `Jwt verification fails` | O crachá da pessoa | Emissor, validade e `jwksUri` |
| `504` e `upstream request timeout` | Passou do prazo da rota | `timeout` e o tempo do destino |
| `426 Upgrade Required` | Cliente usando HTTP/1.0 | Atualize o cliente ou o proxy da frente |
| `Connection reset by peer` | Regra de camada 4, ou STRICT com cliente fora do mesh | Registro do ztunnel ou do proxy |

## O pod não nasce direito

| Você vê | Causa provável | Confirme com |
| --- | --- | --- |
| `1/1` em vez de `2/2` | Sem etiqueta, ou o pod é anterior a ela | `istioctl experimental check-inject` |
| `istio-proxy` nunca fica pronto | Não alcança o istiod na porta 15012 | `kubectl logs POD -c istio-proxy` |
| Falha no `istio-init` | O cluster proíbe mexer na rede | Use o [agente CNI](/conceitos/agente-cni-do-istio) |
| O programa falha ao ligar no banco, no início | Subiu antes do proxy | `holdApplicationUntilProxyStarts` |
| Um Job que nunca termina | O sidecar continua vivo | [Jobs](/conceitos/jobs-que-nunca-terminam-no-istio) |

## A regra não pega

```ramos
Apliquei, e nada mudou
Quem chama tem proxy? -> Sem ele, ninguém lê a rota
A porta do Service se chama http-alguma-coisa? -> Senão, é tratada como TCP
O host é o nome do Service? -> Use o nome completo se for de outro namespace
Existe outro VirtualService para o mesmo host? -> Vale um só
Está no ambient? -> Precisa de waypoint e da etiqueta
A regra vale para o gateway? -> Cite-o em gateways ou parentRefs
```

## Veja um caso inteiro

```bash
kubectl exec deploy/site -- curl -s -o /dev/null -w '%{http_code}\n' frete
istioctl analyze
```

```text saída
503
Error [IST0101] (VirtualService default/frete) Referenced host+subset in destinationrule not found: "frete+v9"
Error: Analyzers found issues when analyzing namespace: default.
See https://istio.io/v1.32/docs/reference/config/analysis for more information about causes and resolutions.
```

A chamada dá um 503 sem explicação. O `analyze` traz a causa por escrito: a rota cita um subset que não existe.

## Lento, e não quebrado

| Você vê | Causa provável |
| --- | --- |
| Tudo ficou um pouco mais lento | Processador curto demais no proxy: [recursos](/conceitos/recursos-do-proxy-do-istio) |
| Só o primeiro pedido é lento | Aperto de mãos do TLS e ligação nova |
| Ligação com o banco demora segundos | Detecção de protocolo: nomeie a porta com `tcp-` |
| O proxy usa muita memória | Conhece o cluster inteiro: use o recurso [Sidecar](/conceitos/diminuir-a-configuracao-enviada) |

## Se nada disso resolveu

**Dividir o problema ao meio**

```fluxo
Chame o programa de dentro do próprio pod, em localhost
Funciona? Chame de outro pod
Funciona? Chame pelo gateway
O primeiro que falhar diz em que trecho está o defeito
```

> [!nao] Desligar o mTLS "para testar" e esquecer assim
>
> Se funcionou sem cifra, você achou a **área** do problema, e não a solução. Religue e corrija a causa: porta com TLS próprio, um lado fora do mesh ou uma DestinationRule antiga.

> [!atencao] Mensagem, causa, prova
>
> `istioctl analyze`, a tabela e um comando que confirme. Só então mude a regra.
