> [!definicao]
>
> No **mTLS automático**, o proxy de quem chama olha para o destino e decide: tem proxy do outro lado? Então cifra e mostra o documento. Não tem? Manda como texto comum. Você não escreve nada.

> [!analogia] O bilhete em código do acampamento
>
> Quem recebeu o livrinho de códigos ganha um lacinho no braço. Antes de passar um bilhete, você olha: **tem lacinho**, vai em código; não tem, vai em português mesmo. Assim ninguém fica sem recado. Mas o bilhete do colega sem lacinho pode ser lido no caminho.

```animacao
lacinho-no-braco-istio
```

## A mesma pergunta, dos dois lados do muro

O serviço `pedidos` devolve os cabeçalhos que recebeu. Vamos chamar de um pod com proxy e de outro, em um namespace sem o Istio:

```bash
kubectl exec deploy/site -- curl -s pedidos/headers | grep -A1 Client-Cert
```

```text de dentro do mesh
    "X-Forwarded-Client-Cert": [
      "By=spiffe://cluster.local/ns/default/sa/pedidos
Hash=f07f3390e9c0f618d995c5df2a3dfd834c9cd46dfb812e31e609f6296cff766a
Subject=\"\"
URI=spiffe://cluster.local/ns/default/sa/site"
```

O proxy do `pedidos` anotou quem bateu à porta: `spiffe://cluster.local/ns/default/sa/site`. Esse nome veio do **certificado**, e não de um campo que o site preencheu.

```bash
kubectl exec -n fora deploy/site -- curl -s pedidos.default/headers | grep -c Client-Cert
```

```text de fora do mesh
0
```

Zero anotações. A chamada **funcionou**, mas aberta e sem nome.

## Escute o fio

Dá para provar com os olhos. Vamos colocar um escutador (`tcpdump`) no pod do `pedidos` e mandar a palavra `banana` pelos dois caminhos:

```bash
POD=$(kubectl get pod -l app=pedidos -o name)
kubectl debug $POD -c escuta --profile=netadmin --image=istio/proxyv2:1.32.2 \
  -- timeout 15 tcpdump -i eth0 -A -s 300 'tcp port 8080'

kubectl exec deploy/site          -- curl -s 'pedidos/get?fruta=banana'
kubectl exec -n fora deploy/site  -- curl -s 'pedidos.default/get?fruta=banana'

kubectl logs $POD -c escuta | grep -c 'GET /get'
```

```text o que passou pelo fio, em letras legíveis
GET /get?fruta=banana HTTP/1.1
Host: pedidos.default
User-Agent: curl/8.16.0
```

Foram duas chamadas e só **uma** aparece legível: a do pod de fora. A do `site` passou pelo mesmo fio, embaralhada.

## Como o proxy sabe?

O istiod conta a cada proxy quais cópias têm proxy também. Quem chama escolhe com base nisso, sem você configurar nada.

E você confere pelo lado de quem **recebe**: o proxy do `pedidos` anota, em cada chamada, se ela veio com documento.

```bash
kubectl exec deploy/pedidos -c istio-proxy -- pilot-agent request GET stats/prometheus 2>/dev/null |
  grep '^istio_requests_total' |
  grep -oE 'source_workload_namespace="[^"]*"|connection_security_policy="[^"]*"' | paste - - | sort -u
```

```text saída
source_workload_namespace="default"	connection_security_policy="mutual_tls"
source_workload_namespace="fora"	connection_security_policy="none"
```

`mutual_tls` é a chamada cifrada e com nome dos dois lados. `none` é a do pod de fora: chegou aberta, e o mesh nem sabe dizer de onde veio.

```ramos
O destino tem proxy?
Sim -> mTLS, com o certificado dos dois lados
Não -> texto comum, sem documento
Há um DestinationRule com tls escrito à mão -> vale o que está escrito nele
```

O último galho pega muita gente: um `tls` escrito à mão **desliga** a escolha automática daquele destino. Deixe esse campo vazio nos serviços de dentro.

> [!nao] Dizer "está tudo cifrado" só porque instalou o Istio
>
> O modo de fábrica **aceita** conversa aberta. O pod de fora, no exemplo, entrou sem se identificar. Para recusar, ligue o modo estrito com [PeerAuthentication](/conceitos/peerauthentication).

> [!atencao] Cifra quando dá
>
> Os dois lados com proxy: conversa cifrada e com nome. Um lado sem: conversa aberta. O automático serve para começar sem quebrar nada; o estrito vem depois.
