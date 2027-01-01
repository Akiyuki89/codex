> [!definicao]
>
> O formato do log de acesso é seu para escolher. Você declara um **provedor** com a lista de campos, e o Envoy escreve cada linha em **JSON**, pronto para a ferramenta de busca.

> [!analogia] O formulário em vez da carta
>
> "Prezados, venho por meio desta informar que minha geladeira, comprada em março..." Agora o **formulário**: produto, data, defeito, telefone. A mesma história, e dá para separar mil delas em segundos. Quem desenha o formulário escolhe as perguntas.

```animacao
carta-ou-formulario-istio
```

## O jeito rápido

Só quer os campos padrão, em JSON? Uma opção na instalação:

```yaml trecho
meshConfig:
  accessLogFile: /dev/stdout
  accessLogEncoding: JSON
```

## O seu formulário

```yaml mesh-json.yaml
apiVersion: install.istio.io/v1alpha1
kind: IstioOperator
spec:
  profile: ambient
  meshConfig:
    extensionProviders:
      - name: diario
        envoyFileAccessLog:
          path: /dev/stdout
          logFormat:
            labels:
              hora: "%START_TIME%"
              metodo: "%REQ(:METHOD)%"
              caminho: "%PATH(NQ)%"                      # NQ: sem o que vem depois do ?
              codigo: "%RESPONSE_CODE%"
              motivo: "%RESPONSE_FLAGS%"
              detalhe: "%RESPONSE_CODE_DETAILS%"
              ms: "%DURATION%"
              destino: "%UPSTREAM_HOST%"
              de: "%DOWNSTREAM_PEER_URI_SAN%"            # quem chamou, pelo certificado
              rastro: "%TRACE_ID%"
              pedido: "%REQ(X-REQUEST-ID)%"
              cliente: "%REQ(X-CLIENTE)%"                # um cabeçalho seu
```

```yaml usa.yaml
apiVersion: telemetry.istio.io/v1
kind: Telemetry
metadata:
  name: log-de-acesso
  namespace: default
spec:
  accessLogging:
    - providers: [{ name: diario }]
      match: { mode: SERVER }
```

```bash
istioctl install -f mesh-json.yaml -y
kubectl apply -f usa.yaml
```

```bash
kubectl exec deploy/site -- curl -s -o /dev/null -H 'x-cliente: ana' 'pedidos/anything/pedido/42?cupom=NATAL'
kubectl logs deploy/pedidos -c istio-proxy | grep '^{' | head -1 | jq .
```

```text saída
{
  "caminho": "/anything/pedido/42",
  "cliente": "ana",
  "codigo": 200,
  "de": "spiffe://cluster.local/ns/default/sa/site",
  "destino": "10.244.0.252:8080",
  "detalhe": "via_upstream",
  "hora": "2026-12-31T21:57:47.572Z",
  "metodo": "GET",
  "motivo": "-",
  "ms": 0,
  "pedido": "5cd27a37-e23e-4abe-bebd-47fb44ac7e41",
  "rastro": null
}
```

O cupom ficou fora, por causa do `PATH(NQ)`. E `de` traz o nome **provado** de quem chamou, coisa que a linha padrão não tem.

Com campos, a busca vira pergunta:

```bash
kubectl logs deploy/pedidos -c istio-proxy | grep '^{' |
  jq -r 'select(.codigo >= 500) | "\(.metodo) \(.caminho) \(.codigo) \(.detalhe)"'
```

```text saída
GET /status/500 500 via_upstream
```

Repare que `codigo` saiu como **número**: por isso a comparação `>= 500` funciona.

## Comandos que valem conhecer

| Comando | Traz |
| --- | --- |
| `%REQ(NOME)%` | Um cabeçalho do pedido |
| `%RESP(NOME)%` | Um cabeçalho da resposta |
| `%DURATION%` | Tempo total, em ms |
| `%RESPONSE_TX_DURATION%` | Tempo só para entregar a resposta |
| `%UPSTREAM_REQUEST_ATTEMPT_COUNT%` | Quantas tentativas houve |
| `%UPSTREAM_TRANSPORT_FAILURE_REASON%` | O erro de TLS, quando houver |
| `%ROUTE_NAME%` | A rota que bateu |

A lista completa está na documentação do Envoy, na página de *access logging*. Um comando que não existe faz o proxy **recusar** a configuração inteira, então teste em um namespace antes do mesh.

```ramos
Que campos escolher?
Para achar o pedido -> hora, caminho, número do pedido, rastro
Para achar o culpado -> código, motivo, detalhe, destino
Para achar o cliente -> um cabeçalho com o número dele, nunca o nome ou o documento
```

> [!nao] Trocar o formato e quebrar os alertas
>
> Alguém tem uma busca que conta com a **posição** das palavras na linha antiga. Rode os dois formatos ao mesmo tempo por alguns dias: `providers` aceita mais de um.

> [!atencao] Desenhe o formulário
>
> `envoyFileAccessLog` com `labels` dá JSON com os nomes que você quer. Inclua rastro, motivo e detalhe, corte o que vem depois do `?` e não grave dado pessoal.
