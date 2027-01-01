> [!definicao]
>
> A configuração de um Envoy é uma corrente de **quatro elos**. Cada pedido passa por todos, na ordem, e cada elo aponta para o seguinte.

> [!analogia] Ligar para um hospital
>
> Você disca (**listener**: qual linha tocou?). A gravação pergunta o assunto (**rota**: exames, tecla 2). A ligação vai para o **setor** de exames (**cluster**). E quem pega o fone é a Marta, no ramal 14 (**endpoint**).

```animacao
ramal-do-hospital-istio
```

## Uma palavra perigosa

**Cluster**, no Envoy, não tem nada a ver com cluster do Kubernetes. É só "um grupo de destinos". O artigo usa sempre "cluster do Envoy" para não confundir.

## 1. Listener: em que porta chegou?

O site chama `frete`, na porta 80. O proxy tem uma escuta para ela?

```bash
istioctl proxy-config listeners deploy/site --port 80
```

```text saída
ADDRESSES PORT MATCH                                DESTINATION
0.0.0.0   80   Trans: raw_buffer; App: http/1.1,h2c Route: 80
0.0.0.0   80   ALL                                  PassthroughCluster
```

A resposta manda olhar uma **rota** chamada `80`.

## 2. Rota: o que diz a regra?

```bash
istioctl proxy-config routes deploy/site --name 80
```

```text saída
NAME     VHOST NAME                               DOMAINS                                                     MATCH     VIRTUAL SERVICE
80       frete.default.svc.cluster.local:80       frete.default.svc.cluster.local., frete + 2 more...         /*        
80       pedidos.default.svc.cluster.local:80     pedidos.default.svc.cluster.local., pedidos + 2 more...     /*        
```

O nome que você chamou (`frete`) está na coluna **DOMAINS**. A coluna **VIRTUAL SERVICE** fica vazia quando não há regra sua: vale o caminho comum.

## 3. Cluster do Envoy: qual grupo de destino?

```bash
istioctl proxy-config clusters deploy/site --fqdn frete.default.svc.cluster.local
```

```text saída
SERVICE FQDN                        PORT     SUBSET     DIRECTION     TYPE     DESTINATION RULE
frete.default.svc.cluster.local     80       -          outbound      EDS      
```

O nome completo por dentro é `outbound|80||frete.default.svc.cluster.local`. O espaço vazio entre as barras é o **subset** (a versão), que veremos no módulo de tráfego. É aqui que moram o balanceamento, os limites e a cifra.

## 4. Endpoint: qual cópia?

```bash
istioctl proxy-config endpoints deploy/site \
  --cluster "outbound|80||frete.default.svc.cluster.local"
```

```text saída
ENDPOINT              STATUS      OUTLIER CHECK     CLUSTER
10.244.0.124:5678     HEALTHY     OK                outbound|80||frete.default.svc.cluster.local
10.244.0.125:5678     HEALTHY     OK                outbound|80||frete.default.svc.cluster.local
```

Dois endereços: as duas cópias do frete. São os mesmos dos pods:

```bash
kubectl get pods -l app=frete -o custom-columns=POD:.metadata.name,IP:.status.podIP
```

```text saída
POD                         IP
frete-v1-58f9b5b999-jv9jr   10.244.0.124
frete-v2-6fdfc68c8f-ztjws   10.244.0.125
```

## Do seu YAML ao Envoy

| Você escreve | Vira no Envoy |
| --- | --- |
| Service do Kubernetes | Cluster e endpoints |
| VirtualService ou HTTPRoute | Rota |
| DestinationRule | Ajustes do cluster e novos subsets |
| Gateway | Listener |
| AuthorizationPolicy | Um filtro dentro do listener |

Com essa tabela, você sabe **onde procurar**: a rota não pega? Olhe `routes`. Falta uma cópia? Olhe `endpoints`.

```ramos
Em que elo parou?
Não há listener para a porta -> O Service não tem essa porta
A rota não mostra a sua regra -> Host ou namespace errado na regra
O cluster não existe -> Subset sem DestinationRule
A lista de endpoints está vazia -> Nenhum pod pronto com aquela etiqueta
```

> [!nao] Ler `UNHEALTHY` como "pod quebrado"
>
> A coluna mostra o que **este** proxy pensa. Um destino pode estar fora da lista dele por uns segundos, depois de muitos erros seguidos, e o pod estar bem para os outros.

> [!atencao] Porta, regra, grupo, cópia
>
> Listener, rota, cluster e endpoint são quatro perguntas em ordem. Quase todo problema de tráfego se resolve achando em qual delas a resposta saiu errada.
