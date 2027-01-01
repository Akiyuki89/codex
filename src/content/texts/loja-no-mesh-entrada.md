> [!definicao]
>
> A entrada é um **Gateway**: um Envoy à parte, com endereço público e certificado, que recebe o visitante e o leva à vitrine. Nenhum outro serviço ganha caminho para a rua.

> [!analogia] A porta da rua
>
> O restaurante tem uma porta, com letreiro e campainha. Quem vem pela entrada **antiga**, sem luz, encontra uma seta para a nova. A cozinha tem portas internas, e nenhuma delas dá para a calçada.

```animacao
porta-da-rua-istio
```

## O certificado

Para o laboratório, um certificado feito por você. Em produção, o [cert-manager](/conceitos/cert-manager-com-istio) cria e renova:

```bash
openssl req -x509 -newkey rsa:2048 -nodes -days 30 -subj '/CN=loja.exemplo' \
  -addext 'subjectAltName=DNS:loja.exemplo' -keyout chave.pem -out cert.pem
kubectl create namespace borda
kubectl create secret tls loja-tls -n borda --key=chave.pem --cert=cert.pem
```

## A porta e os caminhos

```yaml entrada.yaml
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata: { name: rua, namespace: borda }
spec:
  gatewayClassName: istio
  listeners:
    - { name: http, port: 80, protocol: HTTP, hostname: loja.exemplo }
    - name: https
      port: 443
      protocol: HTTPS
      hostname: loja.exemplo
      tls: { certificateRefs: [{ name: loja-tls }] }
      allowedRoutes: # só o namespace da loja pode pendurar rotas aqui
        namespaces: { from: Selector, selector: { matchLabels: { kubernetes.io/metadata.name: loja } } }
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata: { name: para-https, namespace: borda }
spec:
  parentRefs: [{ name: rua, sectionName: http }]
  rules: [{ filters: [{ type: RequestRedirect, requestRedirect: { scheme: https, statusCode: 301 } }] }]
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata: { name: loja, namespace: loja }
spec:
  parentRefs: [{ name: rua, namespace: borda, sectionName: https }]
  hostnames: [loja.exemplo]
  rules:
    - matches:
        - { path: { type: Exact, value: / }, method: GET }
        - { path: { type: Exact, value: /compra }, method: POST }
      backendRefs: [{ name: vitrine, port: 80 }]
```

```bash
kubectl apply -f entrada.yaml
kubectl get gateway,pods -n borda
```

```text saída
NAME                                    CLASS   ADDRESS   PROGRAMMED   AGE
gateway.gateway.networking.k8s.io/rua   istio             False        5s

NAME                            READY   STATUS    RESTARTS   AGE
pod/rua-istio-6c5cd68cc-4jrbx   1/1     Running   0          5s
```

Em uma nuvem, a coluna ADDRESS traria um IP público. No laboratório, abrimos um túnel até ela:

```bash
kubectl port-forward -n borda service/rua-istio 8080:80 8443:443 &
LOJA='--resolve loja.exemplo:8443:127.0.0.1 --cacert cert.pem https://loja.exemplo:8443'
curl -sI -H 'Host: loja.exemplo' localhost:8080 | grep -iE '^(HTTP|location)'
curl -s $LOJA/
curl -s $LOJA/compra -X POST
curl -s -o /dev/null -w '%{http_code}\n' $LOJA/admin
```

```text saída
HTTP/1.1 301 Moved Permanently
location: https://loja.exemplo/
{"itens": ["caneca", "camiseta"], "frete": {"valor": 12.5, "versao": "v1"}}
{"pedido": 1, "pagamento": "aprovado"}
404
```

`/admin` dá **404** no próprio gateway: não há rota, e o pedido nem entra na casa.

## O waypoint também para quem vem da rua

Por padrão, o gateway entrega direto ao pod, **sem** passar pelo waypoint. Como é lá que as regras da loja vão morar, peça que passe:

```bash
pela_recepcao() {
  curl -s $LOJA/ -o /dev/null
  kubectl exec -n loja deploy/waypoint -- pilot-agent request GET stats/prometheus 2>/dev/null |
    grep '^istio_requests_total' | grep 'source_workload="rua-istio"' | grep -c 'destination_app="vitrine"'
}
pela_recepcao
kubectl label namespace loja istio.io/ingress-use-waypoint=true
pela_recepcao
```

```text saída
0
namespace/loja labeled
1
```

Zero antes, uma contagem depois: o waypoint passou a ver quem vem da rua.

```ramos
O que falta para a rua de verdade?
Um domínio -> DNS apontando para o ADDRESS do Gateway
Um certificado de confiança -> cert-manager com Let's Encrypt
Barrar excesso e robôs -> Um WAF ou CDN na frente
Saber o IP do visitante -> Ajustar os proxies de confiança
```

> [!nao] Pôr o gateway no namespace da loja
>
> Quem mexe na loja passaria a ler a chave privada do certificado. Namespace próprio, dono próprio, e `allowedRoutes` dizendo quem pode pendurar caminhos.

> [!atencao] Uma porta com letreiro
>
> Gateway em casa separada, HTTP que só redireciona, caminhos exatos e nada além da vitrine. E o waypoint no meio, para as regras valerem também para quem vem da rua.
