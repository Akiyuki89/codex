> [!definicao]
>
> O **OAuth2 Proxy** é um programa pequeno que cuida do login com Google, GitHub, Keycloak e outros. Ligado ao Istio, ele vira o **porteiro da borda**: antes de entregar um pedido, o Envoy pergunta a ele se aquela pessoa já entrou.

> [!analogia] O carimbo na mão da balada
>
> Na entrada, você mostra o documento e ganha um **carimbo na mão**. Quem sai para o quintal volta mostrando a mão, sem fila. Chegou sem carimbo? O segurança não discute: **aponta para a bilheteria**. A banda no palco nunca pediu documento a ninguém.

```animacao
carimbo-da-balada-istio
```

## As idas e vindas

**A primeira visita da Ana**

```fluxo
Ela pede o painel
O Envoy pergunta ao OAuth2 Proxy: tem sessão?
Não tem: ela recebe um 302 para a tela de login
Ela entra, e o sistema de login a devolve para /oauth2/callback
O OAuth2 Proxy guarda a sessão em um cookie cifrado
O painel é pedido de novo, agora com o cookie, e abre
```

## O porteiro

```yaml porteiro.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: oauth2-proxy
spec:
  selector: { matchLabels: { app: oauth2-proxy } }
  template:
    metadata: { labels: { app: oauth2-proxy } }
    spec:
      containers:
        - name: oauth2-proxy
          image: quay.io/oauth2-proxy/oauth2-proxy:v7.15.6
          args:
            - --http-address=0.0.0.0:4180
            - --provider=oidc
            - --oidc-issuer-url=https://login.exemplo.com.br
            - --skip-oidc-discovery             # sem isto, ele lê os endereços sozinho
            - --login-url=https://login.exemplo.com.br/entrar
            - --redeem-url=https://login.exemplo.com.br/token
            - --oidc-jwks-url=https://login.exemplo.com.br/chaves.json
            - --redirect-url=https://painel.exemplo.com.br/oauth2/callback
            - --email-domain=exemplo.com.br     # só e-mails da casa
            - --upstream=static://200           # responde "pode" quando há sessão
            - --skip-provider-button
            - --reverse-proxy
            - --set-xauthrequest                # devolve o nome da pessoa em cabeçalhos
          envFrom: [{ secretRef: { name: oauth2-proxy } }]
          ports: [{ containerPort: 4180 }]
---
apiVersion: v1
kind: Service
metadata:
  name: oauth2-proxy
spec:
  selector: { app: oauth2-proxy }
  ports: [{ name: http, port: 4180 }]
```

A senha do cliente e a chave do cookie ficam em um Secret, nunca nos argumentos:

```bash
kubectl create secret generic oauth2-proxy \
  --from-literal=OAUTH2_PROXY_CLIENT_ID=painel \
  --from-literal=OAUTH2_PROXY_CLIENT_SECRET=troque-isto \
  --from-literal=OAUTH2_PROXY_COOKIE_SECRET=$(openssl rand -base64 32 | tr '+/' '-_')
kubectl apply -f porteiro.yaml
```

## Apresentar o porteiro ao mesh

O serviço de decisão é registrado na configuração geral, em `extensionProviders`:

```yaml mesh-oauth.yaml
apiVersion: install.istio.io/v1alpha1
kind: IstioOperator
spec:
  profile: ambient
  meshConfig:
    extensionProviders:
      - name: login
        envoyExtAuthzHttp:
          service: oauth2-proxy.default.svc.cluster.local
          port: 4180
          includeRequestHeadersInCheck: ["cookie", "authorization"]
          headersToUpstreamOnAllow: ["x-auth-request-user", "x-auth-request-email"]
          headersToDownstreamOnDeny: ["content-type", "set-cookie"]
```

```bash
istioctl install -f mesh-oauth.yaml -y
```

E uma regra com a ação `CUSTOM` diz onde usá-lo:

```yaml pergunte.yaml
apiVersion: security.istio.io/v1
kind: AuthorizationPolicy
metadata:
  name: exige-login
spec:
  selector: { matchLabels: { app: pedidos } }   # em produção, o gateway de entrada
  action: CUSTOM
  provider: { name: login }
  rules:
    - to: [{ operation: { notPaths: ["/status/*"] } }]   # o que não pede login
```

## Sem sessão

```bash
kubectl exec deploy/site -- curl -si pedidos/get
```

```text a pessoa é mandada para o login
HTTP/1.1 302 Found
location: https://login.exemplo.com.br/entrar?approval_prompt=force&client_id=painel&redirect_uri=https%3A%2F%2Fpainel.exemplo.com.br%2Foauth2%2Fcallback&response_type=code&scope=openid+email+profile&state=...
set-cookie: _oauth2_proxy_csrf=...; Path=/; Max-Age=900; HttpOnly; Secure
```

O `pedidos` não foi tocado. O 302 saiu do porteiro, com o endereço da tela de login e a volta combinada em `redirect_uri`.

O caminho liberado segue normal:

```text sem login, no caminho aberto
200
```

## O que não rodou aqui

O resto do passeio precisa de um sistema de login de verdade, que o laboratório não tem. Pela documentação do OAuth2 Proxy: a pessoa volta em `/oauth2/callback`, o porteiro troca o código por um token, grava o cookie, e as próximas perguntas do Envoy recebem 200 com `x-auth-request-email`.

Para a volta funcionar, o caminho `/oauth2/` do seu domínio tem de levar **ao OAuth2 Proxy**, e não ao painel. Uma [HTTPRoute](/conceitos/gateway-e-httproute-no-istio) com esse prefixo resolve.

## Ele ou o RequestAuthentication?

```ramos
Quem está chamando?
Uma pessoa, no navegador -> OAuth2 Proxy: ele mostra a tela e cuida do cookie
Um programa, com token na mão -> RequestAuthentication: sem peça extra
Os dois -> os dois, em caminhos diferentes
```

> [!nao] Esquecer que o porteiro pode cair
>
> Sem ele, o Envoy não consegue perguntar e **recusa**: é o padrão, e é o seguro. Rode pelo menos duas cópias. Trocar para `failOpen: true` faz o painel abrir para todos justamente quando o login está fora do ar.

> [!atencao] Carimbo na entrada, palco sossegado
>
> Um `extensionProviders` apresenta o OAuth2 Proxy ao mesh, e uma regra `CUSTOM` diz onde perguntar. O programa protegido recebe o nome da pessoa em um cabeçalho e não muda.
