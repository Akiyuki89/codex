> [!definicao]
>
> **Lua** é uma linguagem pequena, feita para viver dentro de outros programas. O Envoy traz um motor de Lua pronto. Você escreve até duas funções, e ele as chama em **cada pedido**: uma na ida, outra na volta.

> [!analogia] A etiqueta na mochila
>
> A professora cola uma etiqueta na mochila de cada criança na **chegada** e confere na **saída**. É rápido, e ninguém precisou comprar mochila nova. Mas a etiqueta não segura ninguém: se a cola falhar, a criança **entra do mesmo jeito**.

```animacao
etiqueta-na-mochila-istio
```

## O primeiro script

A tarefa: marcar se a chamada veio de celular, para o programa não ter de descobrir sozinho.

```yaml aparelho.yaml
apiVersion: extensions.istio.io/v1alpha1
kind: TrafficExtension
metadata: { name: aparelho }
spec:
  selector: { matchLabels: { app: pedidos } }
  match: [{ mode: SERVER }]          # só na chegada ao serviço
  lua:
    inlineCode: |
      function envoy_on_request(pedido)
        local agente = pedido:headers():get("user-agent") or ""
        local tipo = "computador"
        if agente:find("Mobile") then tipo = "celular" end
        pedido:headers():replace("x-aparelho", tipo)
      end

      function envoy_on_response(resposta)
        resposta:headers():add("x-conferido-por", "lua")
      end
```

```bash
kubectl apply -f aparelho.yaml
kubectl exec deploy/site -- curl -s -A "Mobile Safari" pedidos/headers | jq -c '.headers["X-Aparelho"]'
kubectl exec deploy/site -- curl -s pedidos/headers | jq -c '.headers["X-Aparelho"]'
kubectl exec deploy/site -- curl -si pedidos/get | grep conferido
```

```text saída
trafficextension.extensions.istio.io/aparelho created
["celular"]
["computador"]
x-conferido-por: lua
```

O programa recebeu um cabeçalho pronto, e a resposta saiu carimbada. O pod nem reiniciou.

O `replace` importa: se alguém de fora mandar um `x-aparelho` inventado, ele é **trocado**, e não somado.

## O que dá para chamar

| Chamada | Serve para |
| --- | --- |
| `:headers():get("nome")` | Ler um cabeçalho |
| `:headers():add` / `:replace` / `:remove` | Mexer nos cabeçalhos |
| `:body()` | Ler o corpo inteiro: ele fica na memória do proxy |
| `:logInfo("texto")` | Escrever no log do proxy |
| `:respond({[":status"] = "403"}, "texto")` | Responder na hora, sem ir ao serviço |
| `:streamInfo():dynamicMetadata():set(...)` | Guardar algo na ida para usar na volta |

A volta **não enxerga** os cabeçalhos da ida. Quem precisa disso guarda o valor no último item da tabela.

## O erro que passa em silêncio

Troque o código por um com defeito: ele tenta usar uma variável que não existe.

```yaml quebrado.yaml
apiVersion: extensions.istio.io/v1alpha1
kind: TrafficExtension
metadata: { name: aparelho }
spec:
  selector: { matchLabels: { app: pedidos } }
  match: [{ mode: SERVER }]
  lua:
    inlineCode: |
      function envoy_on_request(pedido)
        local tipo = tabela_que_nao_existe.celular
        pedido:headers():replace("x-aparelho", tipo)
      end
```

```bash
kubectl apply -f quebrado.yaml
kubectl exec deploy/site -- curl -s -o /dev/null -w '%{http_code}\n' pedidos/get
kubectl logs deploy/pedidos -c istio-proxy --since=1m | grep -o 'script log: .*' | tail -1
```

```text saída
trafficextension.extensions.istio.io/aparelho configured
200
script log: [string "function envoy_on_request(pedido)..."]:2: attempt to index global 
'tabela_que_nao_existe' (a nil value)
```

O pedido passou com `200`, e só o log contou o problema. Isso é de propósito: Lua no Istio **sempre** deixa seguir.

**O que acontece em cada pedido**

```fluxo
O proxy chama a sua função
Ela termina bem: o pedido segue com as mudanças
Ela falha: o pedido segue sem as mudanças
O erro vai para o log do proxy, e para mais lugar nenhum
```

> [!nao] Não use Lua como cadeado
>
> Uma regra de segurança que se abre quando falha não protege. Para barrar, use a [AuthorizationPolicy](/conceitos/authorizationpolicy). Se precisar de código seu, use [Wasm](/conceitos/webassembly-no-proxy), que barra quando quebra.

> [!atencao] Etiqueta, não tranca
>
> Lua é ótimo para ler e marcar cabeçalhos em poucas linhas, sem compilar e sem reiniciar. Quando falha, deixa passar: olhe o log.
