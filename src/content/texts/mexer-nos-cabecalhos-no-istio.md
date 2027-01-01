> [!definicao]
>
> O proxy pode **acrescentar, trocar ou apagar** cabeçalhos, na **ida** (antes de o serviço receber) e na **volta** (antes de o cliente receber).

> [!analogia] A expedição
>
> Antes de o pacote sair, a expedição cola uma etiqueta "frágil", troca a data errada e **arranca** o recibo com o preço de custo. Quem embalou não precisou lembrar de nada disso.

```animacao
etiquetas-da-expedicao-istio
```

## Na prática

```yaml pedidos-cabecalhos.yaml
apiVersion: networking.istio.io/v1
kind: VirtualService
metadata: { name: pedidos }
spec:
  hosts: [pedidos]
  http:
    - headers:
        request:
          set: { x-canal: loja-web } # troca se já existir
          remove: [x-interno] # apaga
        response:
          set: { x-content-type-options: nosniff }
          remove: [access-control-allow-credentials]
      route: [{ destination: { host: pedidos } }]
```

O cliente tenta mandar os próprios valores, e o serviço conta o que recebeu:

```bash
kubectl apply -f pedidos-cabecalhos.yaml
kubectl exec deploy/site -- curl -s -H 'x-canal: outro' -H 'x-interno: segredo' pedidos/headers |
  jq '.headers | {canal: .["X-Canal"], interno: .["X-Interno"]}'
kubectl exec deploy/site -- curl -sI pedidos/get | grep -iE '^(x-content|access-control)'
```

```text saída
{
  "canal": [
    "loja-web"
  ],
  "interno": null
}
access-control-allow-origin: *
x-content-type-options: nosniff
```

## Os três verbos

| Verbo | Se já existe | Uso |
| --- | --- | --- |
| `set` | Substitui | O padrão: um valor só, seu |
| `add` | Acrescenta outro | Listas, como `cache-control` |
| `remove` | Apaga | Esconder versão, tecnologia, dado interno |

## Onde pôr

```ramos
Vale para quem?
Todo o tráfego da rota -> headers na regra, como acima
Só uma das versões -> headers dentro do destino
Tudo que entra pelo site -> Na rota do gateway
Todos os serviços do mesh -> No programa, ou com uma extensão
```

Dentro do destino, dá para marcar qual versão respondeu, o que ajuda no canário:

```yaml trecho
route:
  - destination: { host: frete, subset: v2 }
    weight: 10
    headers: { response: { set: { x-versao: v2 } } }
```

## Bons usos

- **Segurança** na resposta: `strict-transport-security`, `x-content-type-options`, `content-security-policy`.
- **Esconder** o que não interessa: `x-powered-by`.
- **Marcar** a origem para os registros.

> [!sim] O cabeçalho que vem da rua mente
>
> Se um serviço acredita em `x-usuario`, qualquer visitante escreve `x-usuario: admin`. No gateway, **apague** todo cabeçalho que só você deveria criar, e só depois o preencha. Para identidade, use [JWT](/conceitos/requestauthentication), que é assinado.

> [!nao] Tentar mudar o Host por aqui
>
> Trocar `host` em `headers` não faz o que parece. Para isso existe `rewrite: { authority: novo.exemplo }`, na mesma regra.

> [!atencao] Cole, troque, arranque
>
> `request` na ida, `response` na volta; `set`, `add` e `remove`. E limpe na entrada todo cabeçalho em que os serviços confiam.
