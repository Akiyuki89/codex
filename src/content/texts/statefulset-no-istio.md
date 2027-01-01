> [!definicao]
>
> Bancos, filas e caches rodam em **StatefulSet**: cada cópia tem **nome e disco próprios** (`redis-0`, `redis-1`). No mesh, elas ganham cifra e permissão, mas ninguém pode trocar uma pela outra.

> [!analogia] Apartamentos, e não táxis
>
> No ponto, qualquer táxi serve. Já para visitar a Ana, só o **apartamento dela** serve: mandar você ao vizinho "porque está menos ocupado" não ajuda. O porteiro confere o crachá, e não escolhe a porta.

```animacao
apartamentos-e-nao-taxis-istio
```

## Chamar pelo nome

Um Service sem endereço próprio (`clusterIP: None`, o *headless*) dá um nome a **cada** pod:

```yaml cache.yaml
apiVersion: v1
kind: Service
metadata: { name: cache }
spec:
  clusterIP: None
  selector: { app: cache }
  ports: [{ name: tcp-redis, port: 6379 }] # tcp-: o mesh não tenta ler como HTTP
---
apiVersion: apps/v1
kind: StatefulSet
metadata: { name: cache }
spec:
  serviceName: cache
  replicas: 2
  selector: { matchLabels: { app: cache } }
  template:
    metadata: { labels: { app: cache } }
    spec:
      containers: [{ name: valkey, image: "valkey/valkey:9-alpine", ports: [{ containerPort: 6379 }] }]
```

```bash
kubectl apply -f cache.yaml
kubectl exec cache-0 -c valkey -- valkey-cli -h cache-1.cache set dono "cache-1"
kubectl exec cache-1 -c valkey -- valkey-cli get dono
kubectl exec cache-0 -c valkey -- valkey-cli get dono
```

```text saída
OK
cache-1
```

O `cache-0` escreveu **no** `cache-1`, pelo nome. O dado está lá, e só lá (a última linha, vazia, é a resposta do `cache-0`).

## Está cifrado?

Pergunte ao proxy de quem recebeu. Ele conta as conexões e anota de quem vieram:

```bash
kubectl exec cache-1 -c istio-proxy -- pilot-agent request GET stats/prometheus 2>/dev/null |
  grep '^istio_tcp_connections_opened_total' |
  grep -oE 'source_app="[^"]*"|connection_security_policy="[^"]*"' | paste - - | sort -u
```

```text saída
source_app="cache"	connection_security_policy="mutual_tls"
```

`mutual_tls`: cifrada, e com o nome de quem chamou. E quem escolheu a cópia?

```bash
istioctl proxy-config clusters cache-0 --fqdn cache.default.svc.cluster.local --port 6379 -o json |
  jq -r '.[] | .type'
```

```text saída
ORIGINAL_DST
```

**ORIGINAL_DST** quer dizer "vá ao endereço que o programa pediu": o proxy não escolhe.

## Só quem pode

Aqui está o maior ganho: o cache, que costuma aceitar qualquer um da rede, passa a aceitar uma lista.

```yaml cache-so-pedidos.yaml
apiVersion: security.istio.io/v1
kind: AuthorizationPolicy
metadata: { name: cache-so-pedidos }
spec:
  selector: { matchLabels: { app: cache } }
  rules:
    - from: [{ source: { principals: [cluster.local/ns/default/sa/pedidos] } }]
      to: [{ operation: { ports: ["6379"] } }]
    - from: [{ source: { principals: [cluster.local/ns/default/sa/default] } }] # as próprias cópias
```

O site consegue falar com o cache? Um roteiro curto manda um `PING` e mostra o que voltou:

```bash pergunta.sh
r=$(kubectl exec deploy/site -- sh -c 'printf "PING\r\n" | curl -s -m 3 telnet://cache-0.cache:6379' 2>/dev/null)
echo "site: ${r:-nenhuma resposta}"
```

```bash
bash pergunta.sh
kubectl apply -f cache-so-pedidos.yaml
sleep 3
bash pergunta.sh
kubectl exec cache-1 -c valkey -- valkey-cli -h cache-0.cache ping
```

```text saída
site: +PONG
authorizationpolicy.security.istio.io/cache-so-pedidos created
site: nenhuma resposta
PONG
```

O site foi cortado. Entre as cópias, a conversa continua.

## Cuidados

| Assunto | Por quê |
| --- | --- |
| Porta com nome `tcp-…` | Sem isso, o proxy espera para adivinhar o protocolo |
| MySQL e outros em que o **servidor fala primeiro** | A detecção automática não funciona |
| O programa cifra sozinho | Escolha um: ele ou o mesh |
| Nada de nova tentativa em escrita | Pode gravar duas vezes |
| Ordem de início | O proxy precisa estar pronto antes: `holdApplicationUntilProxyStarts` |

```ramos
Vale pôr o banco no mesh?
Quero cifra e lista de quem entra -> Sim, e o ambient (camada 4) é o mais leve
Ele é gerenciado, fora do cluster -> Use ServiceEntry
É o ponto mais sensível a tempo -> Meça antes e depois
```

> [!nao] Dividir por peso ou tirar cópias doentes de um banco
>
> Mandar 10% das escritas à réplica não é canário, é perda de dados. Quem decide qual cópia é a principal é o próprio banco.

> [!atencao] Cada porta tem seu dono
>
> Nome `tcp-` na porta, chamada pelo nome da cópia, cifra e uma lista de quem entra. Escolher a cópia é assunto do banco.
