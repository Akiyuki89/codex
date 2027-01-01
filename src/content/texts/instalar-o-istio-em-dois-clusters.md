> [!definicao]
>
> Esta instalação é o desenho **multi-primary na mesma rede**: um istiod em cada cluster, e pods que se alcançam direto. Os proxies são sidecars. No fim, o serviço `frete` existe nos dois clusters, e quem chama não sabe de qual lado veio a resposta.

> [!analogia] Duas bibliotecas, um catálogo
>
> Duas bibliotecas decidem funcionar como uma. Primeiro, a **rua** entre elas precisa existir. Depois, a mesma **carteirinha** vale nas duas. Então cada uma recebe a chave para **ler o catálogo** da outra. Só no fim alguém pede um livro. Quem começa pelo livro descobre que falta a rua.

```animacao
duas-bibliotecas-istio
```

## A ordem

**Cinco passos, nesta ordem**

```fluxo
Rede: um pod daqui alcança um pod de lá
Raiz comum: o Secret cacerts nos dois
Istio em cada um, com nome de cluster e ID do mesh
Um segredo remoto para cada lado
O mesmo Service nos dois, e o teste
```

Os dois primeiros estão em [mesma rede ou redes diferentes](/conceitos/mesma-rede-e-redes-diferentes) e [confiança entre clusters](/conceitos/confianca-entre-clusters). Os contextos do `kubectl` se chamam `um` e `dois`.

> [!sim] O que foi executado aqui
>
> O laboratório do curso tem **um** cluster, para caber em um computador comum. A instalação com nome de cluster e o segredo remoto foram executados nele. Os passos que precisam dos dois ao mesmo tempo vêm da documentação do Istio, e o texto diz o que esperar em vez de mostrar uma saída.

## Instale em cada um

```bash
istioctl install --context um --set profile=ambient -y \
  --set values.global.meshID=mesh1 \
  --set values.global.multiCluster.clusterName=um \
  --set values.global.network=rede1

istioctl install --context dois --set profile=ambient -y \
  --set values.global.meshID=mesh1 \
  --set values.global.multiCluster.clusterName=dois \
  --set values.global.network=rede1
```

| Opção | Igual ou diferente? |
| --- | --- |
| `meshID` | **Igual**: é um mesh só |
| `clusterName` | **Diferente**: é o nome de cada um |
| `network` | Igual, porque aqui os pods se alcançam |

O perfil `ambient` aceita sidecar por etiqueta, e é o que usaremos.

## Deixe um ler o outro

Este comando cria, em um cluster, uma conta só de leitura e imprime um Secret com ela. Aplique esse Secret **no outro**:

```bash
istioctl create-remote-secret --context um   --name um   | kubectl --context dois apply -f -
istioctl create-remote-secret --context dois --name dois | kubectl --context um   apply -f -
```

O que viaja nesse Secret? Sem os valores, que são uma senha, ele é assim:

```bash
istioctl create-remote-secret --name um | kubectl create --dry-run=client -f - -o json |
  jq '{nome: .metadata.name, rotulos: .metadata.labels, chaves: ((.stringData // .data) | keys)}'
```

```text saída
{
  "nome": "istio-remote-secret-um",
  "rotulos": {
    "istio/multiCluster": "true"
  },
  "chaves": [
    "um"
  ]
}
```

O rótulo `istio/multiCluster` é o que o istiod procura. A chave `um` guarda um arquivo de acesso à API daquele cluster.

Depois dos dois segredos, confira de cada lado:

```bash
istioctl remote-clusters --context um
istioctl remote-clusters --context dois
```

Espere ver **dois** nomes em cada lista, o próprio e o vizinho, com `synced` nos dois. Com um cluster só, a lista tem um:

```text antes do segundo cluster
NAME     SECRET     STATUS     ISTIOD                      REVISION
um                  synced     istiod-5fcb76b84f-frqb9     default
```

No **kind**, o endereço da API é o `127.0.0.1` da sua máquina, que não serve para o outro cluster. Acrescente `--server https://IP-DO-NÓ:6443` ao `create-remote-secret`.

## Ponha o mesmo app nos dois

```yaml loja.yaml
apiVersion: v1
kind: ServiceAccount
metadata: { name: frete }
---
apiVersion: v1
kind: ServiceAccount
metadata: { name: site }
---
apiVersion: v1
kind: Service
metadata: { name: frete, labels: { app: frete } }
spec: { selector: { app: frete }, ports: [{ name: http, port: 80, targetPort: 5678 }] }
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: frete }
spec:
  selector: { matchLabels: { app: frete } }
  template:
    metadata: { labels: { app: frete } }
    spec:
      serviceAccountName: frete
      terminationGracePeriodSeconds: 1
      containers: [{ name: frete, image: "hashicorp/http-echo:1.0", args: ["-text=frete do cluster NOME"], ports: [{ containerPort: 5678 }] }]
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: site }
spec:
  selector: { matchLabels: { app: site } }
  template:
    metadata: { labels: { app: site } }
    spec:
      serviceAccountName: site
      terminationGracePeriodSeconds: 1
      containers: [{ name: site, image: "curlimages/curl:8.16.0", command: [sleep, infinity] }]
```

O texto da resposta diz o cluster. A palavra `NOME` é trocada na hora de aplicar:

```bash
for c in um dois; do
  kubectl --context $c create namespace loja
  kubectl --context $c label namespace loja istio-injection=enabled
  sed "s/NOME/$c/" loja.yaml | kubectl --context $c apply -n loja -f -
done
```

## O teste

Dez chamadas de cada lado:

```bash teste.sh
for c in um dois; do
  echo "saindo do cluster $c:"
  for i in $(seq 10); do
    kubectl --context $c exec -n loja deploy/site -- curl -s http://frete
  done | sort | uniq -c
done
```

```bash
bash teste.sh
istioctl --context um proxy-config endpoints deploy/site.loja | grep -E 'ENDPOINT|\|frete'
```

| O que olhar | Está certo quando |
| --- | --- |
| Respostas saindo do `um` | Aparecem `frete do cluster um` **e** `frete do cluster dois` |
| Respostas saindo do `dois` | As mesmas duas, em outra proporção |
| Endereços do `frete` no proxy | Dois IPs, um da faixa de cada cluster |

A divisão não sai exata em dez chamadas, e isso é normal. O que não pode é um dos lados nunca aparecer.

## E agora?

Metade do tráfego atravessando a fronteira raramente é o que você quer. O próximo passo é [preferir o que está perto](/conceitos/falha-de-regiao-no-istio) e usar o outro só na falha.

```ramos
Só respondeu um lado?
remote-clusters não mostra synced -> O segredo ou o acesso à API do vizinho
Dois endereços, e metade dá 503 -> A raiz comum
Dois endereços, e metade demora -> A rota entre as redes
Um endereço só -> O Service tem o mesmo nome e namespace nos dois?
```

> [!nao] Guarde o segredo remoto como senha
>
> Ele dá leitura de serviços, pods e **Secrets** do cluster vizinho. Quem o lê no cluster um enxerga o cluster dois. Restrinja quem pode ler o `istio-system`.

> [!atencao] Rua, carteirinha, catálogo, livro
>
> Rede, raiz comum, duas instalações com o mesmo ID de mesh, um segredo remoto para cada lado. O teste é ouvir os dois clusters responderem.
