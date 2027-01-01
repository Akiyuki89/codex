> [!definicao]
>
> No HTTPS de todo dia, só o servidor prova quem é. Com **mTLS na entrada**, o gateway exige um certificado **também do cliente** e recusa a conexão de quem não mostra um assinado por quem você confia.

> [!analogia] A entrada de fornecedores
>
> A porta da frente do mercado é de todos. Nos fundos, há a **doca**. O motorista confere se o endereço é aquele mesmo, e o vigia confere o **crachá da transportadora**. Sem crachá, o portão nem abre, e não adianta explicar o que há no caminhão.

```animacao
doca-de-fornecedores-istio
```

## Os documentos

Duas autoridades, e duas perguntas diferentes:

| Quem confere | O quê | Contra |
| --- | --- | --- |
| O cliente | O certificado do gateway | A autoridade do **servidor** |
| O gateway | O certificado do cliente | A autoridade dos **parceiros** |

Os certificados são feitos com o mesmo openssl do [artigo anterior](/conceitos/https-no-gateway-do-istio). Ao gateway, entregue só o `.crt` da autoridade dos parceiros. A chave dela fica com quem assina:

```bash
kubectl create configmap parceiros --from-file=ca.crt=parceiros.crt
```

```text saída
configmap/parceiros created
```

## O portão

```yaml doca.yaml
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: doca
  annotations: { networking.istio.io/service-type: ClusterIP }
spec:
  gatewayClassName: istio
  tls:
    frontend:
      default:
        validation: # exija e confira o documento de quem chega
          caCertificateRefs: [{ group: "", kind: ConfigMap, name: parceiros }]
  listeners:
    - name: https
      port: 443
      protocol: HTTPS
      hostname: api.exemplo.com.br
      tls: { certificateRefs: [{ name: api-cert }] }
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata: { name: doca }
spec:
  parentRefs: [{ name: doca }]
  rules: [{ backendRefs: [{ name: pedidos, port: 80 }] }]
```

```bash
kubectl apply -f doca.yaml
kubectl port-forward service/doca-istio 8443:443 &
```

## Três visitantes

Para não repetir, guarde o começo do comando:

```bash trecho
chama() { curl -sS --cacert ca.crt --resolve api.exemplo.com.br:8443:127.0.0.1 "$@"; }
```

```bash
chama https://api.exemplo.com.br:8443/status/200                                     # sem crachá
chama --cert intruso.crt --key intruso.key https://api.exemplo.com.br:8443/status/200 # crachá de outra firma
chama --cert rapido.crt --key rapido.key -w "%{http_code}\n" https://api.exemplo.com.br:8443/status/200
```

```text saída
curl: (56) OpenSSL SSL_read: OpenSSL/3.5.5: error:0A00045C:SSL routines::tlsv13 alert certificate required, errno 0
curl: (56) OpenSSL SSL_read: OpenSSL/3.5.5: error:0A000418:SSL routines::tlsv1 alert unknown ca, errno 0
200
```

Os dois primeiros nem chegaram a fazer o pedido: a conversa caiu antes do HTTP. Só o terceiro entrou.

## O app sabe quem é

O gateway anota o documento em um cabeçalho e **apaga** qualquer um que o cliente tenha tentado mandar pronto:

```bash
chama --cert rapido.crt --key rapido.key https://api.exemplo.com.br:8443/headers |
  jq -r '.headers["X-Forwarded-Client-Cert"][]' |
  sed 's/,By=/\n\nBy=/; s/;/\n/g' | grep -E '^(By|Subject|URI|DNS|$)'
```

```text saída
Subject="CN=rapido,O=Transportes Rapido"
URI=
DNS=rapido.exemplo.com.br

By=spiffe://cluster.local/ns/default/sa/pedidos
Subject=""
URI=spiffe://cluster.local/ns/default/sa/doca-istio
```

São duas anotações. A primeira é do gateway, sobre o cliente de fora: no `DNS` está o nome da transportadora. A segunda é do sidecar, sobre quem falou com ele por dentro do mesh, que foi o próprio gateway.

O app lê a **primeira** e sabe de quem é o pedido.

## Na API clássica

```yaml trecho
      tls:
        mode: MUTUAL
        credentialName: api-cert # e o Secret api-cert-cacert, com a autoridade em ca.crt
```

## Quando usar

```ramos
Quem vai chamar?
Sistema de um parceiro -> mTLS na entrada
Máquina ou aparelho seu, fora do cluster -> mTLS na entrada
Pessoas no navegador -> Login, com JWT
Serviços do mesmo mesh -> Já é automático, não faça nada
```

> [!nao] Um portão só para parceiros e público
>
> Exigir documento derruba **todo** visitante sem certificado. Use um Gateway separado, ou outra porta, para os parceiros. O modo `AllowInsecureFallback` deixa passar quem não tem, e aí a conferência fica por conta do app.

> [!atencao] Os dois lados mostram documento
>
> Entregue ao gateway a autoridade dos parceiros, e quem não tiver um certificado dela não passa do portão. Combine com cada parceiro **quem renova** e quando, porque um documento vencido também fica de fora.
