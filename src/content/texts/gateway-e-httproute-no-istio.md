> [!definicao]
>
> Na Gateway API, a entrada tem duas peças. O **Gateway** abre a porta e diz quem pode usá-la. A **HTTPRoute** se prende a essa porta e liga caminhos a serviços.

> [!analogia] O mural da escola
>
> A direção instala o **mural** no corredor e avisa: "só cartaz de turma com carimbo". Cada turma faz o **próprio cartaz** e prega. Um cartaz sem carimbo é retirado, com um bilhete dizendo o motivo. A direção não escreve cartaz de ninguém.

```animacao
mural-da-escola-istio
```

## O mural: um Gateway em outro namespace

A equipe de infraestrutura cuida da porta. As lojas ficam em outro lugar:

```yaml porta.yaml
apiVersion: v1
kind: Namespace
metadata: { name: portaria }
---
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: publica
  namespace: portaria
  annotations: { networking.istio.io/service-type: ClusterIP } # no computador, sem IP público
spec:
  gatewayClassName: istio
  listeners:
    - name: http
      port: 80
      protocol: HTTP
      hostname: "*.exemplo.com.br"      # só estes endereços
      allowedRoutes:
        namespaces:
          from: Selector
          selector: { matchLabels: { pode-publicar: "sim" } } # o carimbo
```

Um **listener** é uma porta aberta: número, protocolo e, se você quiser, os endereços aceitos.

## O cartaz: uma HTTPRoute

```yaml rota.yaml
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata: { name: loja }
spec:
  parentRefs:
    - { name: publica, namespace: portaria } # em que mural pregar
  hostnames: [loja.exemplo.com.br]
  rules:
    - matches: [{ path: { type: PathPrefix, value: /frete } }]
      backendRefs: [{ name: frete, port: 80 }]
    - matches: [{ path: { type: PathPrefix, value: /pedidos } }]
      filters:
        - type: URLRewrite # o app não conhece o /pedidos: tire antes de entregar
          urlRewrite: { path: { type: ReplacePrefixMatch, replacePrefixMatch: / } }
      backendRefs: [{ name: pedidos, port: 80 }]
```

```bash
kubectl apply -f porta.yaml -f rota.yaml
```

## Faltou o carimbo

O arquivo foi aceito, mas a rota não entrou. O **estado** dela diz o motivo:

```bash
kubectl get httproute loja -o json |
  jq -r '.status.parents[].conditions[] | "\(.type)  \(.status)  \(.reason)\n   \(.message)"'
```

```text saída
Accepted  False  NotAllowedByListeners
   hostnames matched parent hostname "*.exemplo.com.br", but namespace "default" is not allowed by the parent
ResolvedRefs  True  ResolvedRefs
   All references resolved
ResolvedWaypoints  True  ResolvedWaypoints
   All waypoints resolved
```

`NotAllowedByListeners`: o namespace não tem a etiqueta. Quem cuida da portaria carimba:

```bash
kubectl label namespace default pode-publicar=sim
```

```bash
kubectl get httproute loja -o json |
  jq -r '.status.parents[].conditions[] | "\(.type)  \(.status)  \(.reason)"'
```

```text saída
Accepted  True  Accepted
ResolvedRefs  True  ResolvedRefs
ResolvedWaypoints  True  ResolvedWaypoints
```

## Teste

```bash
kubectl port-forward -n portaria service/publica-istio 8080:80 &
```

```bash
curl -s -H "Host: loja.exemplo.com.br" localhost:8080/frete
curl -s -H "Host: loja.exemplo.com.br" localhost:8080/pedidos/get | jq -r .url
curl -s -o /dev/null -w "%{http_code}\n" -H "Host: loja.exemplo.com.br" localhost:8080/outro
```

```text saída
frete v2
http://loja.exemplo.com.br/get
404
```

O programa de pedidos recebeu `/get`, sem o prefixo. E `/outro` não está em cartaz nenhum: 404.

## Qual regra ganha?

A ordem em que você escreve **não** decide. Ganha a mais específica:

**Como o Gateway escolhe**

```fluxo
Endereço exato ganha de endereço com asterisco
Caminho exato ganha de prefixo
Prefixo maior ganha de prefixo menor
Regra com método ou cabeçalho ganha de regra sem
Empate: a rota mais antiga
```

## Quem pode apontar para quem

A rota pode mandar para um serviço de **outro** namespace, desde que o dono de lá permita com um `ReferenceGrant`. Sem ele, a rota mostra `ResolvedRefs False` com o motivo `RefNotPermitted`, e quem chama recebe 500.

```ramos
A rota não funciona. O que o estado diz?
Accepted False, NotAllowedByListeners -> Falta a permissão do namespace
Accepted False, NoMatchingListenerHostname -> O endereço não cabe na porta
ResolvedRefs False, BackendNotFound -> Nome ou porta do serviço errados
Tudo True e mesmo assim 404 -> O caminho ou o Host do pedido não casam
```

> [!nao] Olhar só o `kubectl apply`
>
> "created" quer dizer que o arquivo foi guardado, e não que a rota funciona. A resposta está em `.status`. O `istioctl analyze` também aponta parte desses erros.

> [!atencao] Porta de um, rota de outro
>
> O Gateway abre a porta e escolhe quem entra. A HTTPRoute se prende a ele e aponta serviços. Quando algo não casa, o estado da rota diz o motivo em uma palavra.
