> [!definicao]
>
> Um **agente de IA** decide sozinho o que chamar, a partir de um texto. Esse texto pode ter vindo de um cliente, de um e-mail, de uma página. Por isso a permissão não pode morar **no texto**: ela mora fora, onde o agente não alcança. O mesh é um bom lugar.

> [!analogia] O armário de remédios
>
> Na enfermaria, o estagiário pega **curativo** à vontade. O armário dos remédios fortes tem **outra chave**, que ele não tem. Se alguém o convencer com uma boa história, ele vai até o armário, puxa a porta, e ela não abre. A segurança não dependia de ele **desconfiar** da história.

```animacao
armario-de-remedios-istio
```

## Uma identidade para cada agente

O pod `site` faz o papel do agente de atendimento, com a conta `site`. A regra: ele pode usar o modelo, e das ferramentas só pode **ver** pedidos.

```yaml acesso.yaml
apiVersion: security.istio.io/v1
kind: AuthorizationPolicy
metadata: { name: modelo }
spec:
  selector: { matchLabels: { app: modelo } }
  rules:
    - from: [{ source: { principals: [cluster.local/ns/default/sa/site] } }]
      to: [{ operation: { methods: [POST], paths: [/v1/chat/completions] } }]
---
apiVersion: security.istio.io/v1
kind: AuthorizationPolicy
metadata: { name: ferramentas }
spec:
  selector: { matchLabels: { app: ferramentas } }
  rules:
    - from: [{ source: { principals: [cluster.local/ns/default/sa/site] } }]
      when:
        - { key: "request.headers[mcp-method]", values: [tools/list] }
    - from: [{ source: { principals: [cluster.local/ns/default/sa/site] } }]
      when:
        - { key: "request.headers[mcp-method]", values: [tools/call] }
        - { key: "request.headers[mcp-name]", values: [ver_pedido] }
```

## De onde vem esse cabeçalho

Um proxy comum não lê o JSON do corpo. A revisão de julho de 2026 do MCP resolveu isso: o cliente repete o método em `Mcp-Method` e o nome da ferramenta em `Mcp-Name`, e o servidor é **obrigado** a conferir se batem com o corpo.

```bash chama.sh
# uso: bash chama.sh nome-no-cabeçalho nome-no-corpo
kubectl exec deploy/site -- curl -s -w ' [%{http_code}]\n' http://ferramentas/mcp \
  -H 'content-type: application/json' -H 'mcp-protocol-version: 2026-07-28' \
  -H 'mcp-method: tools/call' -H "mcp-name: $1" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"'$2'","arguments":{"id":"7"}}}'
```

```bash
kubectl apply -f acesso.yaml
bash chama.sh ver_pedido ver_pedido          # permitido
bash chama.sh apagar_pedido apagar_pedido    # o mesh barra
bash chama.sh ver_pedido apagar_pedido       # cabeçalho mente
```

```text saída
authorizationpolicy.security.istio.io/modelo created
authorizationpolicy.security.istio.io/ferramentas created
{"jsonrpc": "2.0", "id": 1, "result": {"content": [{"type": "text", "text": "ver_pedido(7): feito"}], "isError": false}} [200]
RBAC: access denied [403]
{"jsonrpc": "2.0", "id": 1, "error": {"code": -32020, "message": "Header mismatch"}} [400]
```

Na terceira, o proxy deixou passar, porque o cabeçalho dizia "ver". Quem recusou foi o **servidor**, que comparou com o corpo. A proteção depende dos dois. Um servidor antigo, que não confere, abre um buraco nessa regra.

E outro programa, sem ser o agente, nem chega ao modelo:

```bash
kubectl run curioso --image=curlimages/curl:8.16.0 -- sleep infinity
kubectl exec curioso -c curioso -- curl -s -w ' [%{http_code}]\n' http://modelo/v1/models
```

```text saída
pod/curioso created
RBAC: access denied [403]
```

## Feche a saída também

De nada adianta controlar o modelo de dentro se o agente pode mandar os dados para qualquer endereço. Libere só o provedor contratado, com um [ServiceEntry](/conceitos/serviceentry), e [bloqueie o resto](/conceitos/bloquear-destinos-desconhecidos-no-istio).

## O que fica em cada camada

| Pergunta | Quem responde |
| --- | --- |
| Este programa pode falar com o modelo? | Istio: AuthorizationPolicy |
| Pode chamar esta ferramenta? | Istio, pelo cabeçalho, ou o agentgateway, pelo corpo |
| Quantos pedidos por minuto? | Istio: limite de pedidos |
| Quantos **tokens** por dia? | Gateway de IA |
| O pedido 7 é **deste** cliente? | O servidor da ferramenta, sempre |
| Apagar precisa de uma pessoa confirmando? | O aplicativo |

A penúltima linha é a mais esquecida. O mesh sabe **qual agente** chamou, e não **em nome de quem**.

**Para um agente novo**

```fluxo
Crie uma ServiceAccount só para ele
Negue tudo e libere o que ele precisa
Comece só com ferramentas de leitura
Libere a saída para um provedor, e nada mais
Olhe as recusas da primeira semana antes de ampliar
```

```ramos
O agente precisa de uma ferramenta que apaga?
Dá para trocar por uma que marca como cancelado -> Troque
Precisa mesmo -> Servidor separado, conta separada e confirmação de uma pessoa
Não sabe -> Não libere: a recusa aparece no log
```

> [!nao] Instrução não é permissão
>
> Escrever "nunca apague pedidos" no texto do agente é um **pedido**. Um texto malicioso pode convencê-lo do contrário. A regra no proxy não lê o texto e não se convence.

> [!atencao] O armário não ouve histórias
>
> Dê uma conta a cada agente, libere por modelo e por ferramenta, feche a saída. E deixe no servidor a conferência de quem é o dono do dado.
