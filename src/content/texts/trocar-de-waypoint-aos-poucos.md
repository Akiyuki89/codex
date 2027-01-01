> [!definicao]
>
> Mudar a etiqueta `use-waypoint` leva **todo** o tráfego de uma vez. Com um **waypoint candidato** (*canary*), só uma parte vai para o novo, e você aumenta conforme ganha confiança.

> [!analogia] O caixa novo do mercado
>
> O sistema novo entra em **um caixa** enquanto os outros seguem no antigo. A cada hora sem problema, mais um caixa muda. Se travar, fecha-se aquele caixa, e a fila volta para os outros. Ninguém troca todos na véspera do Natal.

```animacao
caixa-novo-do-mercado-istio
```

## Quando serve

- Testar uma **versão nova** do Istio só no waypoint.
- Mudar o tamanho, a configuração ou uma extensão.
- Separar um serviço movimentado em um waypoint próprio.

## Os três sinais, todos no serviço

| Onde | Nome | Diz |
| --- | --- | --- |
| Etiqueta | `istio.io/use-waypoint` | O principal |
| Etiqueta | `istio.io/use-waypoint-canary` | O candidato |
| Anotação | `istio.io/use-waypoint-canary-weight` | De 0 a 100, a parte do candidato |

## Na prática

```bash
istioctl waypoint apply --name antigo --wait
istioctl waypoint apply --name novo --wait
kubectl label service pedidos istio.io/use-waypoint=antigo istio.io/use-waypoint-canary=novo
kubectl annotate service pedidos istio.io/use-waypoint-canary-weight=10
```

```text saída
✅ waypoint default/antigo is ready!
✅ waypoint default/novo is ready!
service/pedidos labeled
service/pedidos annotated
```

Agora 300 chamadas, cada uma em uma ligação nova. O ztunnel anota por qual waypoint cada uma saiu:

```bash
contar() {
  kubectl exec deploy/site -- sh -c 'for i in $(seq 300); do curl -s -o /dev/null pedidos/get; done'
  kubectl logs -n istio-system daemonset/ztunnel --since=20s | grep 'src.workload="site' |
    grep -oE 'dst.workload="(antigo|novo)' | cut -d'"' -f2 | sort | uniq -c
}
contar
```

```text saída
    281 antigo
     19 novo
```

E com metade:

```bash
kubectl annotate service pedidos istio.io/use-waypoint-canary-weight=50 --overwrite
contar
```

```text saída
service/pedidos annotated
    173 antigo
    127 novo
```

O número é um **sorteio por ligação**, então nunca bate exato. Um cliente que mantém uma ligação aberta por horas fica onde está até abrir outra.

## Terminar ou desistir

```bash
kubectl label service pedidos istio.io/use-waypoint=novo --overwrite
kubectl label service pedidos istio.io/use-waypoint-canary-
kubectl annotate service pedidos istio.io/use-waypoint-canary-weight-
istioctl ztunnel-config services | grep -E 'NAMESPACE|pedidos'
```

```text saída
service/pedidos labeled
service/pedidos unlabeled
service/pedidos annotated
NAMESPACE    SERVICE NAME                SERVICE VIP   WAYPOINT ENDPOINTS
default      pedidos                     10.96.70.9    novo     1/1
```

Para **desistir**, apague só a etiqueta do candidato: tudo volta ao principal.

## As regras acompanham?

```ramos
A que a regra está presa?
Ao Service -> Vale nos dois waypoints, sozinha
Ao Gateway do waypoint antigo -> Só nele: copie para o novo antes de começar
```

> [!nao] Procurar a causa de um erro sem olhar o status do serviço
>
> Se o candidato não existe ou não está pronto, ninguém é avisado na hora: o tráfego fica todo no principal. O motivo aparece na condição `istio.io/WaypointBound`, em `kubectl get service pedidos -o yaml`.

> [!atencao] Um caixa de cada vez
>
> Duas etiquetas e um número, no próprio serviço. Regras presas ao Service valem nos dois; as presas ao Gateway, copie antes. É um recurso Alpha: confira os nomes na sua versão.
