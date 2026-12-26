> [!definicao]
>
> Testar à mão é enviar **um único span conhecido** e ver até onde ele vai. É o jeito mais rápido de separar “a rede não deixa” de “minha aplicação não emite”.

> [!analogia] O carteiro de teste
>
> Desconfiou que as cartas não chegam? Mande uma **para você mesmo**. Se ela chega, o correio funciona, e o problema é quem não está escrevendo.

## Com o otel-cli

```bash
# gRPC, porta 4317
otel-cli span --endpoint grpc://localhost:4317 --insecure \
  --service teste --name "ola" --attrs "origem=manual" --tp-print

# HTTP, porta 4318
otel-cli exec --endpoint http://localhost:4318 --protocol http/protobuf \
  --service teste --name "dormir" -- sleep 1
```

`--tp-print` mostra o `trace id`. Cole-o na busca do Jaeger.

## Com o curl

```bash
ID=$(openssl rand -hex 16)
AGORA=$(date +%s)

curl -i http://localhost:4318/v1/traces \
  -H 'Content-Type: application/json' \
  -d "{\"resourceSpans\":[{\"resource\":{\"attributes\":[{\"key\":\"service.name\",\"value\":{\"stringValue\":\"teste-curl\"}}]},\"scopeSpans\":[{\"spans\":[{\"traceId\":\"$ID\",\"spanId\":\"$(openssl rand -hex 8)\",\"name\":\"ola do curl\",\"kind\":1,\"startTimeUnixNano\":\"${AGORA}000000000\",\"endTimeUnixNano\":\"$((AGORA + 1))000000000\"}]}]}]}"
echo "$ID"
```

## O que cada resposta quer dizer

| Resposta | Significado |
| --- | --- |
| `200` com `{"partialSuccess":{}}` | O Collector aceitou tudo |
| `400` | O JSON está malformado |
| `401` | Falta a autenticação |
| `404` | Caminho errado: faltou `/v1/traces` |
| `405` | Você usou GET. É POST |
| `415` | Faltou `Content-Type: application/json` |
| `Connection refused` | Ninguém escuta nessa porta |

> [!atencao] 200 não é “guardado”
>
> A resposta diz que o **Collector** aceitou. O backend ainda pode recusar depois. Confira na tela dele.

## E o tcollector?

O **tcollector** é um coletor de métricas do projeto **OpenTSDB**. Ele não entende traces nem OTLP. Só faz sentido se você já usa OpenTSDB. Para métricas de máquina com OpenTelemetry, use o receiver `host_metrics`.
