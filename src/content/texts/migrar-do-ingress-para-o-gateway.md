> [!definicao]
>
> O **Ingress** foi o primeiro jeito do Kubernetes de receber tráfego de fora. A **Gateway API** é o sucessor. Migrar é traduzir as regras, pôr a entrada nova ao lado da antiga e mudar o DNS quando as duas responderem igual.

> [!analogia] A mudança com as duas chaves
>
> Quem muda de casa com juízo fica uma semana com **as duas chaves**. Leva as caixas, testa o chuveiro, vê se a internet pega. Só então avisa o novo endereço e entrega a chave antiga. Quem devolve a chave no primeiro dia dorme na calçada se o chuveiro não funcionar.

```animacao
duas-chaves-da-mudanca-istio
```

## Por que agora

O projeto **ingress-nginx**, o controlador mais comum, encerrou a manutenção em **março de 2026**: não recebe mais versões nem correções de segurança. Quem já o tinha continua funcionando, sem conserto para falhas novas. O tipo Ingress em si segue no Kubernetes, só que parado no tempo.

## O ponto de partida

```yaml antigo.yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: loja
  annotations:
    nginx.ingress.kubernetes.io/ssl-redirect: "false"
    nginx.ingress.kubernetes.io/configuration-snippet: |
      more_set_headers "X-Loja: sim";
spec:
  ingressClassName: nginx
  rules:
    - host: loja.exemplo.com.br
      http:
        paths:
          - path: /frete
            pathType: Prefix
            backend: { service: { name: frete, port: { number: 80 } } }
          - path: /get
            pathType: Exact
            backend: { service: { name: pedidos, port: { number: 80 } } }
```

## 1. Traduza

O `ingress2gateway` é do próprio Kubernetes. Ele lê de um arquivo ou do cluster:

```bash
ingress2gateway print --providers ingress-nginx --input-file antigo.yaml > novo.yaml
```

```text saída
┌─ WARN  ────────────────────────────────────────
│  Ingress NGINX serves TLS traffic for host "loja.exemplo.com.br" with a self-signed certificate. This behavior will not be translated and the host will not be accessible via HTTPS.
│  source: INGRESS-NGINX
└─
┌─ WARN  ────────────────────────────────────────
│  Unsupported annotation nginx.ingress.kubernetes.io/configuration-snippet
│  source: INGRESS-NGINX
│  object: Ingress: /loja
└─
┌─ WARN  ────────────────────────────────────────
│  Gateway API does not support configuring URL normalization (RFC 3986, Section 6). Please check if this matters for your use case and consult implementation-specific details.
│  source: STANDARD_EMITTER
└─
```

Leia **cada aviso**. O `configuration-snippet` era um pedaço de configuração do nginx colado na regra, e não tem tradução automática. O resto virou isto:

```bash
cat novo.yaml
```

```text saída
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: nginx
spec:
  gatewayClassName: nginx
  listeners:
  - hostname: loja.exemplo.com.br
    name: loja-exemplo-com-br-http
    port: 80
    protocol: HTTP
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: loja-loja-exemplo-com-br
spec:
  hostnames:
  - loja.exemplo.com.br
  parentRefs:
  - name: nginx
  rules:
  - backendRefs:
    - name: frete
      port: 80
    matches:
    - path:
        type: PathPrefix
        value: /frete
  - backendRefs:
    - name: pedidos
      port: 80
    matches:
    - path:
        type: Exact
        value: /get
```

## 2. Corrija à mão

Troque a classe e escreva o que ficou para trás:

| No nginx | Na Gateway API |
| --- | --- |
| `ingressClassName: nginx` | `gatewayClassName: istio` |
| `configuration-snippet` com cabeçalho | Filtro `ResponseHeaderModifier` |
| `rewrite-target` | Filtro `URLRewrite` |
| `canary-weight` | `weight` em cada `backendRef` |
| `proxy-read-timeout` | `timeouts.request` |
| `limit-rps` | [Limite de pedidos do Istio](/conceitos/limite-de-pedidos-local-no-istio) |
| `whitelist-source-range` | [AuthorizationPolicy](/conceitos/ip-verdadeiro-do-visitante-no-istio) |
| `auth-url` | [Login externo](/conceitos/oauth2-proxy-com-istio) |

## 3. Compare as duas entradas

Com as duas de pé, faça os mesmos pedidos nas duas e compare. Esta é a nova, já com o filtro do cabeçalho:

```bash
curl -si -H "Host: loja.exemplo.com.br" localhost:8080/frete | grep -iE 'HTTP|x-loja|frete'
for p in /frete/sp /get /get/x /; do
  curl -s -o /dev/null -w "$p  %{http_code}\n" -H "Host: loja.exemplo.com.br" localhost:8080$p
done
```

```text saída
HTTP/1.1 200 OK
x-app-name: http-echo
x-loja: sim
frete v2
/frete/sp  200
/get  200
/get/x  404
/  404
```

`/get/x` dá 404 porque o original era `Exact`. A lista de endereços a testar sai dos **registros de acesso** da entrada antiga: pegue os cem mais chamados.

## 4. Vire a chave

**Sem parar o site**

```fluxo
Na véspera, baixe o TTL do DNS para cinco minutos
Aponte um domínio pequeno para o IP novo e observe um dia
Aponte os outros, um por vez
Espere o tráfego da entrada antiga chegar a zero
Só então apague os Ingress e o controlador
```

Deu errado? Volte o DNS. Por isso a entrada antiga continua de pé.

## Um atalho

O Istio também sabe ler **Ingress**, com uma `IngressClass` de `controller: istio.io/ingress-controller`. Serve para trocar o controlador hoje e as regras depois. As anotações do nginx são ignoradas do mesmo jeito.

> [!nao] Confiar no arquivo gerado sem ler
>
> O programa acerta caminhos e nomes. Ele não sabe que aquele snippet era o que protegia o painel de administração. Cada aviso é uma decisão sua.

> [!atencao] Duas chaves por uma semana
>
> Traduza com o `ingress2gateway`, corrija o que virou aviso, compare as duas entradas com pedidos de verdade e mude o DNS por partes.
