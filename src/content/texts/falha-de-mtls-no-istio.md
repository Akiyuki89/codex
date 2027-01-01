> [!definicao]
>
> Uma **falha de mTLS** acontece quando os dois lados não combinam: um fala cifrado e o outro espera texto comum, ou o contrário. Ou os dois falam cifrado, e um não reconhece a **autoridade** do outro.

> [!analogia] O aperto de mãos
>
> Você estende a mão, e a pessoa faz **reverência**. Nenhum dos dois está sendo grosseiro: cada um segue o costume de onde veio. O cumprimento falha no **encontro**, e só olhando para os dois se entende o que houve.

```animacao
aperto-de-maos-istio
```

## Os dois botões

| Quem chama | Quem recebe | Resultado |
| --- | --- | --- |
| mTLS automático | PERMISSIVE ou STRICT | Funciona |
| Sem proxy | PERMISSIVE | Funciona, sem cifra |
| Sem proxy | STRICT | Conexão cortada |
| DestinationRule com `DISABLE` | STRICT | 503 |
| DestinationRule com `ISTIO_MUTUAL` | Sem proxy | 503 |

O lado de quem **chama** é o `tls` do [DestinationRule](/conceitos/destinationrule). O de quem **recebe** é o [PeerAuthentication](/conceitos/peerauthentication).

## Provocar os três

```yaml desencontros.yaml
apiVersion: security.istio.io/v1
kind: PeerAuthentication
metadata: { name: default, namespace: default }
spec: { mtls: { mode: STRICT } }
---
apiVersion: networking.istio.io/v1       # quem chama o pedidos manda sem cifra
kind: DestinationRule
metadata: { name: pedidos }
spec: { host: pedidos, trafficPolicy: { tls: { mode: DISABLE } } }
---
apiVersion: networking.istio.io/v1       # e exige mTLS de quem não tem proxy
kind: DestinationRule
metadata: { name: frete-de-fora }
spec: { host: frete.fora.svc.cluster.local, trafficPolicy: { tls: { mode: ISTIO_MUTUAL } } }
```

```bash
kubectl exec -n fora deploy/site -- curl -sS frete.default      # 1. sem proxy, contra STRICT
kubectl exec deploy/site -- curl -s pedidos/get                 # 2. DISABLE, contra STRICT
kubectl exec deploy/site -- curl -s frete.fora                  # 3. mTLS, contra quem não tem
```

```text os três desencontros
1.
curl: (56) Recv failure: Connection reset by peer
2.
upstream connect error or disconnect/reset before headers. reset reason: connection termination
3.
upstream connect error or disconnect/reset before headers. retried and the latest reset reason: remote 
connection failure
```

Para quem lê a tela, o segundo e o terceiro parecem o mesmo erro genérico. A pista está no log.

## O que o proxy anotou

```bash
kubectl logs deploy/site -c istio-proxy | grep 503
kubectl logs deploy/pedidos -c istio-proxy | grep -E 'filter_chain_not_found|NR'
```

```text nos dois lados
503 UC upstream_reset_before_response_started{connection_termination}
503 URX,UF upstream_reset_before_response_started{remote_connection_failure|TLS_error:|268435703:SSL_routines:
OPENSSL_internal:WRONG_VERSION_NUMBER:TLS_error_end}
---
"- - -" 0 NR filter_chain_not_found
```

Do lado de quem recebe, `filter_chain_not_found` quer dizer "chegou uma conexão de um tipo que eu não aceito". Com `STRICT`, é exatamente uma conexão **sem mTLS**.

## Quem escreveu a regra?

O `istioctl experimental describe` junta os dois lados em uma tela:

```bash
istioctl experimental describe service pedidos
```

```text saída
Service: pedidos
DestinationRule: pedidos for "pedidos"
   Traffic Policy TLS Mode: DISABLE
```

```ramos
E o conserto?
Cliente sem proxy -> ponha no mesh, ou abra uma exceção por porta
DestinationRule com tls escrito à mão, dentro do mesh -> APAGUE o bloco tls: o automático acerta
Destino sem proxy, com ISTIO_MUTUAL -> apague também, ou use DISABLE só nele
```

## Documento de outra família

Os dois falam mTLS e mesmo assim falha, com `CERTIFICATE_VERIFY_FAILED`. As raízes são diferentes: dois clusters instalados em separado, ou uma troca de raiz feita às pressas. A raiz que cada namespace recebeu fica em um ConfigMap. Compare a impressão digital:

```bash
for ns in default fora; do
  echo "$ns: $(kubectl get configmap istio-ca-root-cert -n $ns -o jsonpath='{.data.root-cert\.pem}' |
    openssl x509 -noout -fingerprint -sha256 | cut -c20-60)..."
done
```

```text saída
default: CA:9A:B8:16:6C:1B:3F:4D:CE:BC:BD:BB:3A:EC...
fora: CA:9A:B8:16:6C:1B:3F:4D:CE:BC:BD:BB:3A:EC...
```

Iguais, os dois se entendem. Entre dois clusters, rode o mesmo com `--context` de cada um. Diferentes? O caminho está em [Usar a sua própria autoridade](/conceitos/usar-a-sua-propria-autoridade-no-istio).

**Um erro que parece mTLS**

```fluxo
O cliente está no mesh? proxy-status
Que modo o destino exige? describe
Há tls em algum DestinationRule para ele? kubectl get dr -A
As raízes são iguais? compare o istio-ca-root-cert
O certificado venceu? proxy-config secret
```

> [!nao] Pôr tudo em PERMISSIVE até "ver depois"
>
> O erro some e o depois não chega. Se precisa abrir, abra **um** serviço, em **uma** porta, e anote a data para fechar.

> [!atencao] Olhe os dois lados
>
> Quem recebe tem PeerAuthentication, quem chama tem DestinationRule. A maioria dos casos acaba apagando um bloco `tls` que alguém copiou da internet.
