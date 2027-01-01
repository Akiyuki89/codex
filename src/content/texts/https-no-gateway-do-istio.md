> [!definicao]
>
> Com **HTTPS no gateway**, o navegador conversa cifrado com a entrada do cluster. O gateway abre a mensagem, escolhe o destino e a manda adiante, cifrada de novo pelo mTLS do mesh.

> [!analogia] A correspondência da recepção
>
> O envelope chega **lacrado** pela rua. A recepção tem a chave, abre, lê para quem é e põe em um **malote interno**, também trancado. A rua nunca viu o conteúdo, e o corredor também não. Só a recepção leu.

```animacao
malote-da-recepcao-istio
```

## Um certificado de treino

Um certificado de verdade é assinado por uma autoridade conhecida. Para estudar, você faz o papel da autoridade:

```bash trecho
# a autoridade de mentira
openssl req -x509 -newkey rsa:2048 -nodes -days 365 -subj "/CN=Autoridade de treino" \
  -keyout ca.key -out ca.crt
# o pedido da loja, e a assinatura
openssl req -newkey rsa:2048 -nodes -subj "/CN=loja.exemplo.com.br" -keyout loja.key -out loja.csr
openssl x509 -req -days 90 -in loja.csr -CA ca.crt -CAkey ca.key -CAcreateserial \
  -extfile <(echo "subjectAltName=DNS:loja.exemplo.com.br") -out loja.crt
```

O `subjectAltName` é obrigatório: é nele que o navegador procura o nome.

Guarde os dois arquivos em um Secret, no **mesmo namespace** do Gateway:

```bash
kubectl create secret tls loja-cert --cert=loja.crt --key=loja.key
```

```text saída
secret/loja-cert created
```

## Duas portas

```yaml https.yaml
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: loja
  annotations: { networking.istio.io/service-type: ClusterIP }
spec:
  gatewayClassName: istio
  listeners:
    - { name: http, port: 80, protocol: HTTP, hostname: loja.exemplo.com.br }
    - name: https
      port: 443
      protocol: HTTPS
      hostname: loja.exemplo.com.br
      tls:
        mode: Terminate # abra o envelope aqui
        certificateRefs: [{ name: loja-cert }]
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata: { name: loja }
spec:
  parentRefs: [{ name: loja, sectionName: https }] # só na porta com cadeado
  hostnames: [loja.exemplo.com.br]
  rules: [{ backendRefs: [{ name: frete, port: 80 }] }]
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata: { name: para-https }
spec:
  parentRefs: [{ name: loja, sectionName: http }]
  rules:
    - filters:
        - type: RequestRedirect
          requestRedirect: { scheme: https, statusCode: 301 }
```

O `sectionName` prende cada rota a **uma** das portas. Sem ele, a rota valeria nas duas, e a loja continuaria aberta sem cifra.

## Teste

```bash
kubectl apply -f https.yaml
kubectl port-forward service/loja-istio 8443:443 8080:80 &
curl -s --cacert ca.crt --resolve loja.exemplo.com.br:8443:127.0.0.1 https://loja.exemplo.com.br:8443/
curl -sI -H "Host: loja.exemplo.com.br" localhost:8080/promo | grep -iE '^(HTTP|location)'
```

```text saída
frete v1
HTTP/1.1 301 Moved Permanently
location: https://loja.exemplo.com.br/promo
```

E sem dizer ao curl em quem confiar?

```bash
curl -sS --resolve loja.exemplo.com.br:8443:127.0.0.1 https://loja.exemplo.com.br:8443/
```

```text saída
curl: (60) SSL certificate OpenSSL verify result: unable to get local issuer certificate (20)
```

É o cadeado riscado do navegador. A cifra existe; falta alguém conhecido assinar. O [cert-manager](/conceitos/cert-manager-com-istio) resolve isso, e renova sozinho.

## Na API clássica

```yaml trecho
  servers:
    - port: { number: 8443, name: https, protocol: HTTPS }
      hosts: [loja.exemplo.com.br]
      tls: { mode: SIMPLE, credentialName: loja-cert } # Secret no namespace do proxy
    - port: { number: 8080, name: http, protocol: HTTP }
      hosts: [loja.exemplo.com.br]
      tls: { httpsRedirect: true }
```

## Trocar o certificado

Atualize o Secret, e o gateway pega o novo em segundos, sem reiniciar e sem derrubar conexão:

```bash trecho
kubectl create secret tls loja-cert --cert=novo.crt --key=novo.key --dry-run=client -o yaml | kubectl apply -f -
```

```ramos
O HTTPS não abre
A conexão cai logo no início -> O Gateway não achou o Secret: veja o ResolvedRefs
Certificado de outro nome -> O subjectAltName não tem este endereço
Não confiável -> Autoridade de treino, ou faltou o certificado do meio da corrente
301 sem parar -> O balanceador da frente já abre o HTTPS e fala HTTP com você
```

> [!nao] Colocar a chave no Git
>
> O `loja.key` abre todas as conversas. Ele não entra no repositório, nem dentro de um Secret em base64, que é só outra escrita, e não cifra.

> [!atencao] Abre na recepção, tranca no malote
>
> O Secret guarda o par, o Gateway aponta para ele na 443, e a 80 só redireciona. Prenda cada rota à sua porta com `sectionName`.
