> [!definicao]
>
> **xDS** é o nome da conversa entre o istiod e os proxies. O "x" fica no lugar de uma letra que muda conforme o assunto, e "DS" vem de *discovery service*, serviço de descoberta.

> [!analogia] O grupo da escola no celular
>
> Há um grupo para **horários**, um para **salas**, um para **professores** e um para **telefones**. Trocou só um telefone? Chega uma linha em um grupo, e os outros ficam quietos. Ninguém reenvia a agenda inteira.

```animacao
grupos-no-celular-istio
```

## Os canais

| Canal | Assunto | Pergunta que responde |
| --- | --- | --- |
| **LDS** | Listeners | Em quais portas eu escuto? |
| **RDS** | Rotas | Para onde vai este caminho? |
| **CDS** | Clusters | Quais destinos existem, e com que regras? |
| **EDS** | Endpoints | Quais são os endereços de cada destino agora? |
| **SDS** | Segredos | Qual é o meu documento? |

No modo ambient, o ztunnel usa outros dois, menores: um para os pods e serviços, outro para as permissões.

## Quem está em dia?

```bash
istioctl proxy-status
```

```text saída
NAME                                  CLUSTER        ISTIOD                     VERSION     SUBSCRIBED TYPES
frete-v1-58f9b5b999-j2mbv.default     Kubernetes     istiod-8bfdb8bb5-hhrtp     1.32.2      5 (CDS,LDS,EDS,RDS,WDS)
frete-v2-6fdfc68c8f-xhndd.default     Kubernetes     istiod-8bfdb8bb5-hhrtp     1.32.2      5 (CDS,LDS,EDS,RDS,WDS)
pedidos-764566cbc-5zt7d.default       Kubernetes     istiod-8bfdb8bb5-hhrtp     1.32.2      5 (CDS,LDS,EDS,RDS,WDS)
site-79977674f5-vs8ll.default         Kubernetes     istiod-8bfdb8bb5-hhrtp     1.32.2      5 (CDS,LDS,EDS,RDS,WDS)
ztunnel-tc6jl.istio-system            Kubernetes     istiod-8bfdb8bb5-hhrtp     1.32.2      2 (WADS,WDS)
```

Cada linha é um proxy ligado ao istiod. **SUBSCRIBED TYPES** mostra os canais que ele assina: os Envoys assinam portas, rotas, destinos e endereços, e o **ztunnel**, só os dois dele. Se um pod do mesh **não aparece** aqui, ele está sem comando.

A situação de cada canal está na versão detalhada:

```bash
istioctl proxy-status -o json | jq -r '.resources[]
  | select(.node.id | startswith("site")) | .genericXdsConfigs[]
  | "\(.typeUrl | split(".") | last)  \(.configStatus)"'
```

```text saída
Cluster  SYNCED
ClusterLoadAssignment  SYNCED
Listener  SYNCED
RouteConfiguration  SYNCED
Workload  SYNCED
```

```ramos
O que diz o estado?
SYNCED -> O proxy confirmou a última mensagem
NOT_SENT -> O istiod não teve nada para mandar nesse canal
STALE -> Foi enviado e o proxy não confirmou: investigue
```

E dá para comparar o que o istiod mandou com o que **um** proxy tem:

```bash
istioctl proxy-status deploy/site
```

```text saída
Clusters Match
Listeners Match
Routes Match
```

"Match" nos três quer dizer que os dois lados contam a mesma história.

## Só a novidade viaja

Aumente as cópias do frete e veja, no contador do istiod, quais canais trabalharam:

```js conta.mjs
import { execSync } from "node:child_process";
const le = () => Object.fromEntries(
  execSync("curl -s localhost:15014/metrics").toString().split("\n")
    .map((l) => l.match(/^pilot_xds_pushes\{type="(\w+)"\} (\d+)/)).filter(Boolean)
    .map(([, canal, n]) => [canal, Number(n)]));

const antes = le();
execSync("kubectl scale deployment frete-v1 --replicas=3");
execSync("kubectl rollout status deployment frete-v1");
await new Promise((r) => setTimeout(r, 2000));
const depois = le();
for (const canal of ["lds", "rds", "cds", "eds"]) {
  console.log(canal, "+" + ((depois[canal] ?? 0) - (antes[canal] ?? 0)));
}
```

```bash
kubectl port-forward -n istio-system deployment/istiod 15014 &
node conta.mjs
```

```text saída
lds +2
rds +2
cds +2
eds +12
```

O **eds** foi quem mais trabalhou: mudaram os endereços do frete. O `+2` dos outros canais são os dois pods novos, cujos proxies nasceram e pediram tudo pela primeira vez.

## Por que isso importa para você

- **Endereço muda o tempo todo** (pod nasce, pod morre) e custa pouco enviar.
- **Serviço novo ou regra nova** mexe em CDS e RDS de muitos proxies, e custa mais.
- Em um cluster grande, cada proxy recebe, por padrão, os destinos do **cluster inteiro**. Há um [artigo](/conceitos/diminuir-a-configuracao-enviada) só para reduzir isso.

**Uma regra nova, do começo ao fim**

```fluxo
Você aplica a regra
O istiod junta as mudanças por um instante
Calcula quem é afetado
Envia pelo canal certo
O proxy confirma, e o estado volta a SYNCED
```

> [!nao] Achar que a regra valeu porque o kubectl respondeu "created"
>
> Aquilo só diz que o Kubernetes gravou. A regra vale quando os proxies confirmam. Em um cluster pequeno é quase na hora; em um grande, pode levar segundos.

> [!atencao] Cada assunto no seu canal
>
> Portas, rotas, destinos, endereços e documentos viajam separados, e só o que mudou. Na dúvida se a regra chegou, `istioctl proxy-status`.
