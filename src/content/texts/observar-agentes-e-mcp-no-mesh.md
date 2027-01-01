> [!definicao]
>
> Um agente faz muitas chamadas para cumprir uma tarefa só, e ninguém escreveu a ordem delas. **Observar** aqui é responder a três perguntas: quem chamou o quê, quanto custou e o que deu errado.

> [!analogia] A fatura detalhada
>
> Uma fatura que diz só "**total: 900 reais**" gera briga em casa. A **detalhada** mostra: 40 chamadas para o mesmo número, todas de madrugada, todas do mesmo ramal. O total é igual. Mas agora dá para saber **com quem conversar**.

```animacao
fatura-detalhada-istio
```

## O que o mesh já conta

Sem configurar nada, a métrica `istio_requests_total` diz que `site` chamou `ferramentas` tantas vezes. Falta saber **qual** ferramenta. O nome vem no cabeçalho `Mcp-Name`, e a Telemetry API o transforma em rótulo:

```yaml rotulo.yaml
apiVersion: telemetry.istio.io/v1
kind: Telemetry
metadata: { name: ferramentas }
spec:
  selector: { matchLabels: { app: ferramentas } }
  metrics:
    - providers: [{ name: prometheus }]
      overrides:
        - match: { metric: REQUEST_COUNT, mode: SERVER }
          tagOverrides:
            ferramenta:
              value: "'mcp-name' in request.headers ? request.headers['mcp-name'] : 'nenhuma'"
```

Faça algumas chamadas e leia o que o proxy contou:

```bash chama.sh
kubectl exec deploy/site -- curl -s -o /dev/null http://ferramentas/mcp \
  -H 'content-type: application/json' -H 'mcp-method: tools/call' -H "mcp-name: $1" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"'$1'","arguments":{"id":"7"}}}'
```

```bash
kubectl apply -f rotulo.yaml
for i in 1 2 3 4 5; do bash chama.sh ver_pedido; done
bash chama.sh apagar_pedido
kubectl exec deploy/ferramentas -c istio-proxy -- pilot-agent request GET stats/prometheus 2>/dev/null |
  grep '^istio_requests_total' | grep -o 'source_workload="[^"]*"\|ferramenta="[^"]*"\|} [0-9]*' | paste - - -
```

```text saída
telemetry.telemetry.istio.io/ferramentas created
source_workload="site"	ferramenta="apagar_pedido"	} 1
source_workload="site"	ferramenta="ver_pedido"	} 5
```

Uma chamada a `apagar_pedido`, feita pelo `site`. Com um alerta em cima dessa linha, você fica sabendo na hora.

## O erro que chega com 200

No MCP, a ferramenta pode falhar e a resposta HTTP vir `200`, com o erro escrito **dentro** do JSON (`"isError": true`). Para o proxy comum, foi um sucesso. Conte esse tipo de erro no próprio servidor da ferramenta.

## Quem lê o corpo

O [agentgateway](/conceitos/agentgateway) abre a conversa e conta por ferramenta sem depender do cabeçalho. Ele publica as métricas na porta 15020:

```bash
kubectl exec deploy/site -- curl -s http://agente:15020/metrics |
  grep '^agentgateway_mcp_requests_total' | grep -oE '(method|server|resource)="[^"]*"|} [0-9]*' | paste - - - -
```

```text depois de três chamadas permitidas e uma proibida
method="tools/call"	server="loja"	resource="ver_pedido"	} 3
method="tools/call"	server="loja"	resource="apagar_pedido"	} 1
```

A tentativa proibida também é contada, com o nome da ferramenta.

| Métrica do agentgateway | Responde |
| --- | --- |
| `agentgateway_mcp_requests_total` | Qual ferramenta, em qual servidor, quantas vezes |
| `agentgateway_gen_ai_client_token_usage` | Quantos tokens por pedido, por modelo |
| `agentgateway_gen_ai_server_time_to_first_token` | Quanto até a primeira palavra |
| `agentgateway_gen_ai_client_cost_usd_total` | Custo estimado, se você cadastrar os preços |

Os nomes com `gen_ai` seguem a convenção do [OpenTelemetry](/conceitos/opentelemetry-com-istio) para IA, e por isso se repetem em outras ferramentas.

## Junte as chamadas em uma história

**Uma tarefa, muitas chamadas**

```fluxo
O cliente pergunta: cadê meu pedido?
O agente chama o modelo, que pede a ferramenta ver_pedido
O agente chama a ferramenta e recebe a resposta
O agente chama o modelo de novo, com o resultado
Um rastro só mostra as três chamadas e o tempo de cada uma
```

Isso só funciona se o agente [repassar os cabeçalhos de rastro](/conceitos/repassar-os-cabecalhos-de-rastro). O mesh não adivinha que três pedidos são da mesma tarefa.

## O que vigiar

```ramos
Que sinal acende primeiro?
Muitas chamadas por tarefa -> O agente está andando em círculos
Tokens de entrada subindo devagar -> A conversa nunca é resumida
Recusas 403 de um agente -> Ele tenta algo fora do papel: leia o rastro
Tempo até a primeira palavra subindo -> Falta cópia do modelo ou sobra fila
Uma ferramenta de apagar com volume -> Pare e investigue
```

> [!nao] Não grave a conversa inteira
>
> O texto que passa por um agente tem nome, endereço e às vezes senha. Conte, meça e rotule; guardar o conteúdo pede motivo, prazo curto e acesso restrito. E o nome da ferramenta serve de rótulo porque são poucos: número de pedido, não.

> [!atencao] Fatura com o detalhe
>
> O mesh diz quem e quantas vezes; um rótulo diz qual ferramenta; o agentgateway diz quantos tokens e se deu certo de verdade.
