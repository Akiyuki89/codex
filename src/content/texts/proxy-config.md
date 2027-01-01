> [!definicao]
>
> O **proxy-config** lê a configuração que está **dentro** do Envoy naquele instante. Não é o que você escreveu nem o que o istiod planejou: é o que o proxy vai usar no próximo pedido.

> [!analogia] A receita que chegou à cozinha
>
> A dona do restaurante escreveu "sem sal". O bilhete passou por três mãos. Para saber por que o prato saiu salgado, não adianta reler o caderno da dona: vá à cozinha e leia **o papel que está na parede do fogão**.

```animacao
papel-na-parede-do-fogao-istio
```

## Um caso para seguir

O `frete` tem uma regra: quem manda o cabeçalho `x-teste: sim` vai para a v2. Os outros vão para a v1. Vamos seguir um pedido do `site` pelo proxy **do site**.

**As quatro portas de um pedido**

```fluxo
Listener: em que porta o proxy pega o pedido
Route: para que destino ele vai, pelo endereço, caminho e cabeçalho
Cluster: como é esse destino: versão, prazos, limites
Endpoint: que cópias existem agora
```

## 1. Listener

```bash
istioctl proxy-config listener deploy/site --port 80
```

```text saída
ADDRESSES PORT MATCH                                DESTINATION
0.0.0.0   80   Trans: raw_buffer; App: http/1.1,h2c Route: 80
0.0.0.0   80   ALL                                  PassthroughCluster
```

`Route: 80` diz que o próximo passo é a tabela de rotas chamada `80`. Se aqui aparecesse um `Cluster:` direto, o Istio estaria tratando a porta como TCP, e nenhuma regra de HTTP valeria.

## 2. Route

```bash
istioctl proxy-config route deploy/site --name 80
```

```text saída
NAME     VHOST NAME                               DOMAINS                                                     MATCH     VIRTUAL SERVICE
80       frete.default.svc.cluster.local:80       frete.default.svc.cluster.local., frete + 2 more...         /*        frete.default
80       frete.default.svc.cluster.local:80       frete.default.svc.cluster.local., frete + 2 more...         /*        frete.default
80       pedidos.default.svc.cluster.local:80     pedidos.default.svc.cluster.local., pedidos + 2 more...     /*        
```

A coluna **VIRTUAL SERVICE** conta que regra agiu. Vazia ou só com `default` quer dizer que nenhuma regra sua vale ali. As condições estão no JSON:

```bash
istioctl proxy-config route deploy/site --name 80 -o json | jq -c '
  .[].virtualHosts[] | select(.name | startswith("frete")) | .routes[]
  | {se: (.match.headers // "qualquer pedido"), vai: .route.cluster}'
```

```text saída
{"se":[{"name":"x-teste","stringMatch":{"exact":"sim"}}],"vai":"outbound|80|v2|frete.default.svc.cluster.local"}
{"se":"qualquer pedido","vai":"outbound|80|v1|frete.default.svc.cluster.local"}
```

A ordem é a de leitura: a primeira que bater ganha.

## 3. Cluster

```bash
istioctl proxy-config cluster deploy/site --fqdn frete.default.svc.cluster.local
```

```text saída
SERVICE FQDN                        PORT     SUBSET     DIRECTION     TYPE     DESTINATION RULE
frete.default.svc.cluster.local     80       -          outbound      EDS      frete.default
frete.default.svc.cluster.local     80       v1         outbound      EDS      frete.default
frete.default.svc.cluster.local     80       v2         outbound      EDS      frete.default
```

Três destinos para um serviço: o geral e um para cada versão. Se a rota aponta para `v2` e não há linha com `v2`, falta o subset no DestinationRule. O resultado é um [503 com `NC`](/conceitos/erro-503-no-istio).

## 4. Endpoint

```bash
istioctl proxy-config endpoint deploy/site --cluster 'outbound|80|v2|frete.default.svc.cluster.local'
```

```text saída
ENDPOINT             STATUS      OUTLIER CHECK     CLUSTER
10.244.0.52:5678     HEALTHY     OK                outbound|80|v2|frete.default.svc.cluster.local
```

Uma cópia, saudável. Lista vazia aqui é o "não há para quem mandar": ou a etiqueta não combina com pod nenhum, ou os pods não estão prontos.

## Os outros

| Comando | Mostra |
| --- | --- |
| `secret` | Certificados e a validade deles |
| `bootstrap` | O que o proxy leu ao nascer |
| `ecds` | Extensões, como Wasm |
| `log --level rbac:debug` | Muda o detalhe do registro, sem reiniciar |
| `rootca-compare POD1 POD2` | Se dois pods confiam na mesma raiz |
| `all -o json > proxy.json` | Tudo, para guardar ou mandar a alguém |

O último serve para comparar: guarde o de um pod **bom** e o de um **ruim**, e use `diff`.

## De que lado perguntar

```ramos
A sua dúvida é sobre o quê?
Rota, peso, prazo, repetição -> o proxy de quem CHAMA
Permissão, mTLS exigido, limite de entrada -> o proxy de quem RECEBE
Entrada pela internet -> o pod do gateway, que é quem chama
```

> [!nao] Olhar o proxy do serviço que responde e não achar a rota
>
> O `frete` não sabe que existe um 80/20 para ele: quem divide é quem chama. É o engano que mais consome tempo com este comando.

> [!atencao] Leia o papel do fogão
>
> Listener, route, cluster, endpoint, no proxy de quem chama. A primeira peça que não bate com o esperado é o lugar do defeito.
