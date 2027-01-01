> [!definicao]
>
> As métricas do Istio vêm com uns vinte **rótulos**. O recurso **Telemetry** deixa você acrescentar um que faz falta, como o método HTTP, ou remover os que ocupam espaço à toa.

> [!analogia] As colunas da planilha de vendas
>
> A planilha tem data, loja e valor. O gerente pede **"forma de pagamento"**: uma coluna, quatro respostas possíveis, ótimo. Alguém pede **"nome do cliente"**: agora cada linha é única, a planilha tem cem mil linhas e não abre mais.

```animacao
colunas-da-planilha-istio
```

## Falta o método

Um `GET` e um `POST` caem na mesma conta:

```bash
mostra() {
  kubectl exec deploy/pedidos -c istio-proxy -- pilot-agent request GET stats/prometheus |
    grep '^istio_requests_total' |
    grep -oE '(request_method|request_host|response_code|source_principal)="[^"]*"|} [0-9]+' | paste -sd' '
}
```

```text dois GET e um POST, de fábrica
source_principal="spiffe://cluster.local/ns/default/sa/site" source_version="v1" response_code="200" } 3 
```

## Uma coluna a mais, duas a menos

```yaml rotulos.yaml
apiVersion: telemetry.istio.io/v1
kind: Telemetry
metadata:
  name: rotulos
  namespace: default
spec:
  metrics:
    - providers: [{ name: prometheus }]
      overrides:
        - match: { metric: REQUEST_COUNT }     # só o istio_requests_total
          tagOverrides:
            metodo:
              value: request.method            # expressão, sem aspas
            source_version:
              operation: REMOVE
            source_principal:
              operation: REMOVE
```

```bash
kubectl apply -f rotulos.yaml
kubectl rollout restart deployment pedidos
```

```text os mesmos três pedidos
response_code="200" metodo="GET" } 2 
response_code="200" metodo="POST" } 1 
```

Agora há duas linhas, uma por método, e os rótulos removidos sumiram. O reinício não é obrigatório: serviu para zerar as contas antigas.

## De onde tirar o valor

O `value` é uma expressão em **CEL**, a mesma linguagem das regras de validação do Kubernetes:

| Expressão | Dá |
| --- | --- |
| `request.method` | `GET`, `POST` |
| `request.host` | O domínio pedido |
| `request.headers['x-plano']` | Um cabeçalho seu |
| `string(response.code >= 500)` | `true` ou `false` |

Um campo que não existe naquele pedido vira `unknown`.

## Em que lado?

O `match` aceita `mode: SERVER` (quem recebe), `CLIENT` (quem chama) ou os dois, que é o padrão. O nome da métrica segue o do recurso, e não o do Prometheus:

| No Telemetry | No Prometheus |
| --- | --- |
| `REQUEST_COUNT` | `istio_requests_total` |
| `REQUEST_DURATION` | `istio_request_duration_milliseconds` |
| `TCP_OPENED_CONNECTIONS` | `istio_tcp_connections_opened_total` |
| `ALL_METRICS` | Todas |

## Antes de criar

```ramos
Quantos valores diferentes esse rótulo pode ter?
Até dez: método, plano, região -> pode criar
Centenas: caminho com números, versão do aplicativo -> agrupe antes
Sem limite: pessoa, pedido, endereço de rede -> não crie: isso é assunto de log
```

O [próximo assunto](/conceitos/cardinalidade-no-istio) mede o estrago de errar nessa escolha.

> [!nao] Pôr o caminho do pedido como rótulo
>
> `request.path` traz `/pedidos/1`, `/pedidos/2`, `/pedidos/3`. Cada número vira uma série nova, para sempre. Se precisar do caminho, crie um rótulo com o **modelo** da rota, em um cabeçalho escrito pelo programa.

> [!atencao] Coluna nova, com poucos valores
>
> `tagOverrides` acrescenta com `value` e tira com `REMOVE`. Prefira tirar: a maioria das equipes nunca usou metade dos rótulos que guarda.
