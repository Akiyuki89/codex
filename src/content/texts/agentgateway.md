> [!definicao]
>
> O **agentgateway** é um proxy de código aberto que lê o **assunto** da conversa, e não só o envelope. Ele sabe que um pedido é "liste as ferramentas" ou "pergunta de 300 tokens". Com isso, consegue limitar, esconder e medir por ferramenta, por modelo e por token.

> [!analogia] O intérprete do tribunal
>
> O segurança da porta vê **quem** entra e **a que horas**. Ele não fala a língua da testemunha. O **intérprete** entende cada frase: sabe quando ela pede água e quando pede para apagar um documento. Só quem entende a frase pode dizer "esta pergunta não".

```animacao
interprete-do-tribunal-istio
```

## MCP em um parágrafo

**MCP** é o acordo que um agente de IA usa para descobrir e chamar **ferramentas**: "ver pedido", "apagar pedido". Tudo passa por um só endereço, em pedidos `POST` com JSON dentro. Para um proxy comum, listar e apagar são **o mesmo pedido**. O artigo de [chamada de ferramentas](/conceitos/chamada-de-ferramentas-e-mcp) explica o resto.

## Como gateway do Istio

Ligue a novidade na instalação:

```bash
istioctl install --set profile=ambient -y \
  --set values.pilot.env.PILOT_ENABLE_AGENTGATEWAY=true
kubectl get gatewayclass
```

```text saída
NAME                          CONTROLLER                                  ACCEPTED   AGE
istio                         istio.io/gateway-controller                 True       16h
istio-agentgateway            istio.io/agentgateway-controller            True       77m
istio-agentgateway-waypoint   istio.io/agentgateway-waypoint-controller   True       77m
istio-east-west               istio.io/eastwest-controller                True       92m
istio-remote                  istio.io/unmanaged-gateway                  True       16h
istio-waypoint                istio.io/mesh-controller                    True       16h
```

A `istio-agentgateway` é para entrada, e a `istio-agentgateway-waypoint`, para waypoint. O resto é a Gateway API que você já conhece:

```yaml ia.yaml
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: ia
  annotations: { networking.istio.io/service-type: ClusterIP }
spec:
  gatewayClassName: istio-agentgateway
  listeners: [{ name: http, port: 80, protocol: HTTP }]
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata: { name: ia }
spec:
  parentRefs: [{ name: ia }]
  rules:
    - matches: [{ path: { type: PathPrefix, value: /v1 } }]
      backendRefs: [{ name: modelo, port: 80 }]
```

```bash
kubectl apply -f ia.yaml
kubectl get gateway ia
kubectl exec deploy/site -- curl -s ia/v1/chat/completions \
  -d '{"model":"falante","messages":[{"role":"user","content":"Oi"}]}' | jq -c .usage
```

```text saída
gateway.gateway.networking.k8s.io/ia created
httproute.gateway.networking.k8s.io/ia created
NAME   CLASS                ADDRESS                        PROGRAMMED   AGE
ia     istio-agentgateway   ia.default.svc.cluster.local   True         11s
{"prompt_tokens":8,"completion_tokens":12,"total_tokens":20}
```

Por fora, é um gateway como os outros: a classe mudou, e a rota é a mesma de sempre. Por dentro, o pod que atende agora é o agentgateway.

## O que não vale nele

A documentação do Istio é direta: com esse proxy, só têm efeito os recursos da **Gateway API** e o `InferencePool`. Ficam de fora VirtualService, DestinationRule, AuthorizationPolicy, Telemetry e EnvoyFilter. Quem depende de um deles fica no Envoy.

## Sozinho, com a configuração dele

O mesmo programa roda **sem** o Istio mandando, com um arquivo próprio. É aí que aparecem as funções de IA. Ele fica entre o agente e o servidor de ferramentas, e só deixa **ver**:

```yaml config.yaml
mcp:
  port: 3000
  policies:
    mcpAuthorization:
      rules:
        - 'mcp.tool.name == "ver_pedido"'
  targets:
    - name: loja
      mcp: { host: http://ferramentas/mcp }
```

```yaml agente.yaml
apiVersion: apps/v1
kind: Deployment
metadata: { name: agente }
spec:
  selector: { matchLabels: { app: agente } }
  template:
    metadata: { labels: { app: agente } }
    spec:
      containers:
        - name: agentgateway
          image: docker.io/istio/agentgateway:1.32.2
          args: [-f, /config/config.yaml]
          volumeMounts: [{ name: config, mountPath: /config }]
      volumes: [{ name: config, configMap: { name: agente } }]
---
apiVersion: v1
kind: Service
metadata: { name: agente }
spec:
  selector: { app: agente }
  ports: [{ name: mcp, port: 80, targetPort: 3000 }, { name: metricas, port: 15020 }]
```

Um roteiro para perguntar. O `_meta` é a apresentação que o MCP de 2026 exige em cada pedido:

```bash pergunta.sh
# uso: bash pergunta.sh endereço método [ferramenta]
eu='"io.modelcontextprotocol/protocolVersion":"2026-07-28",
    "io.modelcontextprotocol/clientInfo":{"name":"aula","version":"1"},
    "io.modelcontextprotocol/clientCapabilities":{}'
kubectl exec deploy/site -- curl -s -w ' [%{http_code}]\n' http://$1/mcp \
  -H 'content-type: application/json' -H 'accept: application/json, text/event-stream' \
  -H 'mcp-protocol-version: 2026-07-28' -H "mcp-method: $2" ${3:+-H "mcp-name: $3"} \
  -d '{"jsonrpc":"2.0","id":1,"method":"'$2'","params":{'${3:+'"name":"'$3'","arguments":{"id":"7"},'}'"_meta":{'"$eu"'}}}' |
  grep -oE '"(name|text|message)": ?"[^"]*"|\[[0-9]+\]'
```

Pergunte quais ferramentas existem, direto no servidor e pelo proxy. Depois, tente a proibida:

```bash
kubectl create configmap agente --from-file=config.yaml
kubectl apply -f agente.yaml
for quem in ferramentas agente; do echo "== $quem"; bash pergunta.sh $quem tools/list; done
echo "== agente, apagar_pedido"; bash pergunta.sh agente tools/call apagar_pedido
```

```text saída
== ferramentas
"name": "ver_pedido"
"name": "apagar_pedido"
[200]
== agente
"name":"ver_pedido"
[200]
== agente, apagar_pedido
"message":"Unknown tool: apagar_pedido"
[400]
```

A ferramenta perigosa **some da lista**, e quem insiste ouve que ela não existe. O agente nem fica sabendo dela, e isso vale mais do que pedir a ele, por escrito, que não a use.

## Qual proxy para quê

```ramos
O que passa por ali?
Tráfego comum de serviços -> Envoy, o padrão
Preciso de AuthorizationPolicy e Telemetry -> Envoy
Agentes chamando ferramentas por MCP -> agentgateway
Vários modelos e provedores, com conta de tokens -> agentgateway
Produção, hoje, dentro do Istio -> Envoy: a outra opção ainda é experimental
```

**Para experimentar sem susto**

```fluxo
Ligue em um cluster de estudo
Crie um gateway só para o tráfego de IA
Deixe os outros gateways no Envoy
Meça e compare antes de decidir
```

> [!nao] Experimental quer dizer isso mesmo
>
> Nomes de classe, opções e limites podem mudar na próxima versão do Istio, sem o prazo de aviso que as partes estáveis têm. O que está aqui foi conferido na 1.32.

> [!atencao] O intérprete na sala
>
> O Envoy vê o envelope; o agentgateway entende a frase. No Istio 1.32 ele ainda é experimental e só segue a Gateway API.
