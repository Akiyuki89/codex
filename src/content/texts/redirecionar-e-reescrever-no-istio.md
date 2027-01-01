> [!definicao]
>
> **Redirecionar** é responder "isso mudou, vá para lá", e o cliente faz outro pedido. **Reescrever** é trocar o caminho no meio da viagem: o serviço recebe um endereço diferente do que foi pedido.

> [!analogia] Mudança de endereço
>
> A loja mudou. No primeiro jeito, há um **cartaz** na porta velha: "estamos na rua das Flores, 20", e você vai até lá. No segundo, o **carteiro** já sabe: a carta traz o endereço antigo e chega no novo, sem você saber da mudança.

```animacao
cartaz-ou-carteiro-istio
```

## Os dois em um arquivo

```yaml pedidos-mudancas.yaml
apiVersion: networking.istio.io/v1
kind: VirtualService
metadata: { name: pedidos }
spec:
  hosts: [pedidos]
  http:
    - name: cartaz
      match: [{ uri: { prefix: /velho } }]
      redirect: { uri: /get, redirectCode: 301 }
    - name: carteiro
      match: [{ uri: { prefix: /api/pedidos/ } }]
      rewrite: { uri: /anything/ } # troca só o começo que casou
      route: [{ destination: { host: pedidos } }]
    - name: resto
      route: [{ destination: { host: pedidos } }]
```

## O cartaz

```bash
kubectl apply -f pedidos-mudancas.yaml
kubectl exec deploy/site -- curl -sI pedidos/velho | grep -iE '^(HTTP|location)'
```

```text saída
HTTP/1.1 301 Moved Permanently
location: http://pedidos/get
```

O pedido nem chegou ao serviço: quem respondeu foi o proxy.

## O carteiro

```bash
kubectl exec deploy/site -- curl -s pedidos/api/pedidos/42 | jq '{url, original: .headers["X-Envoy-Original-Path"]}'
```

```text saída
{
  "url": "http://pedidos/anything/42",
  "original": [
    "/api/pedidos/42"
  ]
}
```

O serviço recebeu `/anything/42`. O caminho pedido vai junto, em um cabeçalho, para quem precisar dele nos registros.

## Qual usar?

```ramos
O que mudou?
O endereço público, para sempre -> redirect com 301 ou 308
O endereço público, por uns dias -> redirect com 302 ou 307
Só a organização interna -> rewrite
De http para https -> redirect, no gateway
```

O **301** fica guardado no navegador das pessoas. Um 301 errado continua redirecionando mesmo depois de corrigido. Teste com **302** e troque no fim.

Em pedidos que não são GET, prefira **307** e **308**: eles obrigam o cliente a repetir com o **mesmo** método.

## Barras duplicadas

`prefix: /api` com `rewrite: /` transforma `/api/pedidos` em `//pedidos`. Duas saídas: terminar os dois com barra (`/api/` e `/`), como acima, ou usar `uriRegexRewrite` quando a troca for mais complicada.

No **HTTPRoute**, os dois são filtros: `RequestRedirect` e `URLRewrite`, e este último, com `ReplacePrefixMatch`, já cuida das barras.

> [!nao] Reescrever e o site quebrar por dentro
>
> O programa recebe `/`, monta links para `/estilo.css`, e o navegador pede isso na raiz, fora do prefixo. Se a página gera links, o programa precisa saber o prefixo em que está publicado. A reescrita serve bem para APIs.

> [!atencao] Cartaz ou carteiro
>
> Mudou para o público, redirecione. Mudou só por dentro, reescreva. Comece com 302 e cuide das barras.
