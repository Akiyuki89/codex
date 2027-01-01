> [!definicao]
>
> No ambient, a conta deixa de ser **por pod**. Há um **ztunnel** por máquina, pequeno, e um **waypoint** para cada grupo de serviços que precisa de camada 7. Colocar mais pods não acrescenta proxies.

> [!analogia] A lavanderia do prédio
>
> Uma máquina de lavar **em cada apartamento** custa caro e passa o dia parada. Uma **lavanderia** no térreo atende todos com três máquinas. Quem tem um bebê e lava roupa o dia inteiro ainda pode querer a sua. A conta muda quando se divide o que quase ninguém usa o tempo todo.

```animacao
lavanderia-do-predio-istio
```

## Meça

```bash uso.sh
kubectl get --raw "/api/v1/nodes/$(kubectl get node -o jsonpath='{.items[0].metadata.name}')/proxy/stats/summary" |
  jq -r '.pods[] | select(.podRef.name | test("ztunnel|waypoint")) | .podRef.name as $pod |
    .containers[] | "\($pod | split("-")[0])  \(.cpu.usageNanoCores / 1e6 | round)m CPU  \(.memory.workingSetBytes / 1048576 | round) MB"'
```

Um namespace com ztunnel e waypoint, **parado**:

```bash
bash uso.sh
```

```text saída
waypoint  2m CPU  25 MB
ztunnel  0m CPU  5 MB
```

E com 500 pedidos por segundo passando pelos dois:

```bash
kubectl exec -n waypoint deploy/medidor -- fortio load -qps 500 -c 8 -t 30s -quiet http://alvo/ &
sleep 25; bash uso.sh
```

```text saída
ztunnel  45m CPU  8 MB
waypoint  66m CPU  28 MB
```

Compare com o [sidecar](/conceitos/cpu-e-memoria-do-sidecar): lá, a mesma carga passou por **dois** Envoys, com uns 70m cada. Aqui há um waypoint com gasto parecido, mais o ztunnel, que ficou com menos de 10 MB. A diferença grande vem a seguir, quando aparecem mais pods.

## Mais pods, mesmo ztunnel

```bash
kubectl scale deployment alvo -n waypoint --replicas=8
bash uso.sh
```

```text saída
ztunnel  2m CPU  7 MB
waypoint  2m CPU  26 MB
```

Oito cópias do serviço, e nenhum proxy a mais. No modo sidecar, seriam sete Envoys novos.

## A conta de um cluster

Com os **pedidos padrão** de recursos: sidecar 128 MB, ztunnel 512 MB, waypoint 128 MB. São 300 pods em 10 máquinas, e 4 namespaces que precisam de camada 7, com 2 cópias de waypoint em cada:

| | Proxies | Memória separada |
| --- | --- | --- |
| Sidecar | 300 | 37,5 GB |
| Ambient, só cifra | 10 | 5 GB |
| Ambient, com os waypoints | 10 + 8 | 6 GB |

O ztunnel pede bastante por padrão, porque precisa caber em máquinas cheias. Em um cluster com **poucos pods por máquina**, a vantagem some: com 3 pods por nó, três sidecares pedem menos que um ztunnel.

```ramos
Onde o ambient economiza?
Muitos pods por máquina, pouca regra de HTTP -> Muito
Muitos pods, camada 7 em todos -> Um pouco: o waypoint é compartilhado
Poucos pods por máquina -> Quase nada
Um serviço com tráfego enorme -> Meça: o waypoint dele vai crescer
```

## O que cresce com o quê

| Peça | Memória cresce com | CPU cresce com |
| --- | --- | --- |
| ztunnel | Serviços e pods do mesh, conexões | Bytes que passam |
| Waypoint | Regras e destinos **dele** | Pedidos por segundo |

O waypoint recebe só o que interessa aos seus serviços, e por isso o mapa dele já nasce fininho.

**Dimensionar um waypoint**

```fluxo
Comece com duas cópias, em máquinas diferentes
Ligue um autoscaler por CPU, com alvo de 70%
Meça no dia de maior movimento
Separe em outro waypoint o serviço que domina o tráfego
```

> [!nao] Um waypoint para o cluster inteiro
>
> Economiza no papel, e faz de um único grupo de pods o ponto por onde tudo passa. Um serviço barulhento atrasa todos. O padrão de **um por namespace** é um bom meio-termo.

> [!atencao] Divida a lavanderia
>
> O ztunnel é dividido por todos os pods da máquina, e o waypoint, pelos serviços que precisam. A economia vem do número de pods, e se perde com poucos pods por máquina.
