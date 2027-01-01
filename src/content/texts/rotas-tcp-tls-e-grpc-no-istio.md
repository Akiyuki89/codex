> [!definicao]
>
> O tipo da rota depende do que o gateway **consegue ler**. Em gRPC, ele lê método e cabeçalhos. Em TLS fechado, lê só o **nome** pedido. Em TCP puro, não lê nada, e só resta a **porta**.

> [!analogia] Três volumes no balcão dos Correios
>
> O **cartão-postal** está aberto: dá para ler tudo e separar por assunto. O **envelope lacrado** mostra só o destinatário. A **caixa sem etiqueta** só pode ir para o lugar combinado com aquele guichê. O mesmo balconista, três jeitos de separar.

```animacao
tres-volumes-no-correio-istio
```

## Qual rota

| Rota | O gateway lê | Escolhe por | Exemplo |
| --- | --- | --- | --- |
| `HTTPRoute` | Tudo | Endereço, caminho, cabeçalho | Site, API |
| `GRPCRoute` | Tudo | Serviço e método | Serviço em gRPC |
| `TLSRoute` | O nome, antes da cifra (**SNI**) | Endereço | Um app que cuida do próprio certificado |
| `TCPRoute` | Nada | Porta | Banco, fila, protocolo próprio |

Na versão 1.7 da Gateway API, as quatro já vêm no pacote padrão.

## As três em um gateway só

O cluster tem três serviços a mais: `ping` (gRPC, do programa Fortio), `cofre` (que tem o próprio HTTPS) e `eco` (TCP, repete o que ouve).

```yaml portas.yaml
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: misto
  annotations: { networking.istio.io/service-type: ClusterIP }
spec:
  gatewayClassName: istio
  listeners:
    - { name: grpc, port: 80, protocol: HTTP }
    - { name: lacrado, port: 443, protocol: TLS, tls: { mode: Passthrough } } # não abra
    - { name: eco, port: 9000, protocol: TCP }
```

```yaml rotas.yaml
apiVersion: gateway.networking.k8s.io/v1
kind: GRPCRoute
metadata: { name: ping }
spec:
  parentRefs: [{ name: misto, sectionName: grpc }]
  rules:
    - matches: [{ method: { service: fgrpc.PingServer, method: Ping } }]
      backendRefs: [{ name: ping, port: 8079 }]
---
apiVersion: gateway.networking.k8s.io/v1
kind: TLSRoute
metadata: { name: cofre }
spec:
  parentRefs: [{ name: misto, sectionName: lacrado }]
  hostnames: [cofre.exemplo.com.br] # o nome que vem escrito por fora
  rules: [{ backendRefs: [{ name: cofre, port: 443 }] }]
---
apiVersion: gateway.networking.k8s.io/v1
kind: TCPRoute
metadata: { name: eco }
spec:
  parentRefs: [{ name: misto, sectionName: eco }]
  rules: [{ backendRefs: [{ name: eco, port: 9000 }] }]
```

```bash
kubectl apply -f portas.yaml -f rotas.yaml
kubectl get gateway misto -o json | jq -r '.status.listeners[] | "\(.name)  rotas: \(.attachedRoutes)"'
```

```text saída
grpc  rotas: 1
lacrado  rotas: 1
eco  rotas: 1
```

## Teste as três

**gRPC**, chamando o método `Ping` a partir de um pod fora do mesh, como faria um cliente externo:

```bash
kubectl exec deploy/ping -c ping -- fortio grpcping -n 1 misto-istio:80 2>&1 | grep -E 'Ping |RTT.*avg'
```

```text saída
RTT histogram usec : count 3 avg 605.34 +/- 79.57 min 509.644 max 704.459 sum 1816.02
# range, mid point, percentile, count
>= 509.644 <= 600 , 554.822 , 33.33, 1
> 600 <= 700 , 650 , 66.67, 1
> 700 <= 704.459 , 702.229 , 100.00, 1
# target 50% 650
```

**TLS fechado**. O certificado que aparece é o do **app**, e não o do gateway:

```bash
kubectl port-forward service/misto-istio 8443:443 9000:9000 &
openssl s_client -connect localhost:8443 -servername cofre.exemplo.com.br </dev/null 2>/dev/null | grep subject
```

```text saída
subject=CN=cofre.exemplo.com.br
```

**TCP**:

```bash
echo bom dia | nc -q 1 localhost 9000
```

```text saída
eco: bom dia
```

## O preço de não ler

```ramos
O gateway não lê o conteúdo. O que você perde?
Caminho e cabeçalho -> Não dá para rotear por eles
Nova tentativa por erro 503 -> Ele não sabe o que é 503
Métrica por código de resposta -> Só conexões e bytes
Permissão por método -> Só por porta e identidade
```

Por isso, use `Passthrough` só quando o app **precisa** cuidar do próprio certificado.

**Como o SNI funciona**

```fluxo
O cliente abre a conexão e escreve, em aberto, o nome que procura
O gateway lê o nome e escolhe o destino
Repassa os bytes sem abrir
O app mostra o próprio certificado
```

> [!nao] Duas rotas TCP na mesma porta
>
> Sem nome para ler, o gateway não tem como separar. Cada serviço TCP precisa da **sua** porta no Gateway. Para dividir uma porta entre vários bancos, só com TLS e SNI.

> [!atencao] Quanto você lê, tanto você manda
>
> Cartão aberto, HTTPRoute ou GRPCRoute. Envelope com nome, TLSRoute. Caixa sem etiqueta, TCPRoute e uma porta só dela.
