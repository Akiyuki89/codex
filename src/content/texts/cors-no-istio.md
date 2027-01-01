> [!definicao]
>
> O navegador só deixa uma página ler a resposta de **outro endereço** se esse endereço autorizar. Isso é o [CORS](/conceitos/same-origin-policy-e-cors). Com `corsPolicy`, quem dá a autorização é o proxy, igual para todos os serviços.

> [!analogia] A lista de quem pode buscar a criança
>
> A escola só entrega a criança a quem está na **lista**. Antes de sair de casa, a tia liga: "posso buscar?". Quem atende é a **secretaria**, com a lista na mão. A professora não precisa parar a aula.

```animacao
lista-da-escola-istio
```

## A política

```yaml pedidos-cors.yaml
apiVersion: networking.istio.io/v1
kind: VirtualService
metadata: { name: pedidos }
spec:
  hosts: [pedidos]
  http:
    - corsPolicy:
        allowOrigins: [{ exact: "https://loja.exemplo" }]
        allowMethods: [GET, POST]
        allowHeaders: [content-type, authorization]
        maxAge: 24h # o navegador guarda a resposta
      route: [{ destination: { host: pedidos } }]
```

## A pergunta prévia

Antes de um POST com JSON, o navegador manda um `OPTIONS` perguntando se pode. Aqui, o curl faz o papel do navegador:

```bash
kubectl apply -f pedidos-cors.yaml
pergunta() {
  kubectl exec deploy/site -- curl -si -X OPTIONS pedidos/post -H "Origin: $1" \
    -H 'Access-Control-Request-Method: POST' | grep -iE '^(HTTP|access-control|server)'
}
pergunta https://loja.exemplo
echo ---
pergunta https://outro.exemplo
```

```text saída
HTTP/1.1 200 OK
access-control-allow-origin: https://loja.exemplo
access-control-allow-methods: GET,POST
access-control-allow-headers: content-type,authorization
access-control-max-age: 86400
server: envoy
---
HTTP/1.1 200 OK
access-control-allow-credentials: true
access-control-allow-methods: GET, POST, HEAD, PUT, DELETE, PATCH, OPTIONS
access-control-allow-origin: https://outro.exemplo
access-control-max-age: 3600
server: envoy
```

Para a loja, vieram os quatro cabeçalhos de autorização. Para o outro endereço, a origem **não aparece** na resposta, e é isso que faz o navegador barrar.

**O que o navegador faz**

```fluxo
A página da loja quer mandar um POST para a API
Ele pergunta antes, com OPTIONS
O proxy responde com a lista
A origem está nela? Manda o POST
Não está? Mostra erro de CORS no console
```

## Várias origens

```yaml trecho
allowOrigins:
  - exact: https://loja.exemplo
  - regex: https://.*\.loja\.exemplo # os subdomínios
```

Repare na barra invertida: sem ela, o ponto vale por **qualquer** letra, e `https://xlojaXexemplo` também passaria.

Na Gateway API, o equivalente é o filtro `CORS` do HTTPRoute.

## Duas dúvidas comuns

```ramos
O erro de CORS continua. Onde olhar?
A resposta traz a origem duas vezes -> Programa e proxy respondem: desligue um
Só falha com cookie -> Falta allowCredentials: true, e origem exata
A resposta é 401 ou 503 sem os cabeçalhos -> O problema é outro, e o CORS só esconde
Pelo curl funciona -> Claro: CORS é do navegador
```

> [!sim] CORS não protege a API
>
> Ele limita **páginas** em navegadores. Um programa qualquer chama a API sem perguntar nada a ninguém. Quem protege são o login e a [autorização](/conceitos/authorizationpolicy).

> [!nao] Liberar qualquer origem para acabar com o erro
>
> Com `regex: ".*"` e credenciais permitidas, qualquer site aberto pelo usuário lê os dados dele. Liste os seus endereços, um por um.

> [!atencao] A secretaria atende, a aula continua
>
> `corsPolicy` com origens exatas, métodos e cabeçalhos. Um lugar só responde por CORS. E lembre: é regra de navegador, e não cadeado.
