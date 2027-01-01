> [!definicao]
>
> O Telemetry aceita um **filtro** no log de acesso. O proxy avalia uma expressão a cada pedido e só escreve a linha se ela for verdadeira. Os outros pedidos continuam contados nas métricas.

> [!analogia] A câmera com sensor
>
> A câmera da garagem que grava **o dia todo** enche o disco com paredes. Com sensor de movimento, ela grava quando algo acontece. Você perde as horas de parede, e acha o momento certo em um minuto.

```animacao
camera-com-sensor-istio
```

## Quanto pesa gravar tudo?

```js peso.mjs
const linha = 480;                       // bytes de uma linha típica
for (const porSegundo of [10, 100, 1000])
  console.log(`${String(porSegundo).padStart(4)} pedidos/s = `
    + `${(porSegundo * linha * 86400 / 1e9).toFixed(1)} GB por dia, em cada lado`);
```

```bash
node peso.mjs
```

```text saída
  10 pedidos/s = 0.4 GB por dia, em cada lado
 100 pedidos/s = 4.1 GB por dia, em cada lado
1000 pedidos/s = 41.5 GB por dia, em cada lado
```

Serviço pago de log cobra por gigabyte. E a linha é escrita **duas vezes**, por quem chama e por quem atende.

## Só erros e lentos

```yaml filtro.yaml
apiVersion: telemetry.istio.io/v1
kind: Telemetry
metadata:
  name: log-de-acesso
  namespace: default
spec:
  accessLogging:
    - providers: [{ name: envoy }]
      match: { mode: SERVER }                 # só quem atende
      filter:
        expression: >-
          response.code >= 500 || request.duration > duration("400ms")
```

Mandamos trinta pedidos bons, um 503, um 404 e um lento, de meio segundo:

```bash
kubectl logs deploy/pedidos -c istio-proxy | grep HTTP/1.1 | cut -d' ' -f2-5
```

```text o que sobrou no diário
"GET /status/503 HTTP/1.1" 503
"GET /delay/0.5 HTTP/1.1" 200
```

De trinta e três pedidos, ficaram os que interessam. O 503 aparece mais de uma vez porque o proxy do `site` [repetiu](/conceitos/novas-tentativas-no-istio) a chamada. O 404 ficou de fora: é erro de quem pediu, e se você quiser vê-lo, troque `500` por `400`.

## A língua do filtro

É a **CEL**, a mesma dos rótulos das métricas:

| Expressão | Grava |
| --- | --- |
| `response.code >= 400` | Erros de quem pediu e do serviço |
| `response.flags != 0` | Tudo em que o proxy interferiu |
| `request.duration > duration("1s")` | Os lentos |
| `request.headers['x-depurar'] == 'sim'` | Só quem pede para ser gravado |
| `connection.mtls == false` | Quem ainda chega sem mTLS |

A terceira e a quarta juntas dão um bom plantão: o normal grava o que dói, e o cabeçalho grava **o seu** teste.

Uma expressão errada não quebra o mesh, mas também não grava nada. Teste com um pedido que deveria aparecer.

## Onde ligar

```ramos
Que serviço é este?
Pagamento, login -> grave tudo: há exigência de saber quem fez o quê
Catálogo, busca -> erros e lentos
Sonda de saúde -> nada
Gateway de entrada -> tudo, se couber: é o começo de toda investigação
```

A regra do namespace **substitui** a do mesh. Então o padrão pode ser "só erros" no `istio-system`, e o namespace do pagamento ter um arquivo próprio, sem filtro.

E para desligar em um lugar:

```yaml trecho
spec:
  accessLogging:
    - providers: [{ name: envoy }]
      disabled: true
```

## O que não gravar

A linha padrão tem o caminho **inteiro**, com o que vem depois do `?`. Se algum programa manda senha, CPF ou token na URL, isso está indo para o log. Conserte o programa, e enquanto isso use um [formato](/conceitos/campos-do-log-de-acesso-do-istio) que corte essa parte.

**Um plano para começar**

```fluxo
Erros e lentos no mesh inteiro, só do lado que atende
Tudo no gateway e nos serviços com exigência de auditoria
Um cabeçalho de depuração para gravar o próprio teste
Rever o tamanho depois de uma semana
```

> [!nao] Desligar tudo para economizar
>
> No primeiro incidente, a equipe liga o log com o problema em curso, e a causa já passou. Erros e lentos somam quase nada em volume. Mantenha esses sempre.

> [!atencao] Sensor, e não gravação contínua
>
> `filter.expression` escolhe por código, tempo ou cabeçalho. Erros e lentos por padrão, tudo onde há auditoria, e as métricas continuam contando o resto.
