> [!definicao]
>
> **Injetar erro** é mandar o proxy responder com um código de falha sem chamar o serviço. É o jeito de saber se a loja continua de pé quando o frete cai, **com o frete de pé**.

> [!analogia] O detector de fumaça
>
> Uma vez por mês, você aperta o **botão de teste**. Não há fogo. O que você quer saber é outra coisa: a sirene toca? As pessoas acordam? O portão abre? Quem nunca apertou só descobre a pilha gasta na noite errada.

```animacao
botao-de-teste-istio
```

## Todo mundo recebe 503

```yaml erro.yaml
apiVersion: networking.istio.io/v1
kind: VirtualService
metadata:
  name: frete
spec:
  hosts: [frete]
  http:
    - fault:
        abort:
          percentage: { value: 100 }
          httpStatus: 503
      route:
        - destination: { host: frete }
```

```bash
kubectl exec deploy/site -- curl -si frete
```

```text saída
HTTP/1.1 503 Service Unavailable
content-length: 18
content-type: text/plain
date: Thu, 31 Dec 2026 18:06:27 GMT
server: envoy

fault filter abort
```

O texto **`fault filter abort`** denuncia: o erro é de laboratório. No [log de acesso](/conceitos/logs-de-acesso-do-envoy) do proxy, a marca é `FI`, de *fault injected*:

```bash
kubectl logs deploy/site -c istio-proxy --tail=1
```

```text saída
[hora] "GET / HTTP/1.1" 503 FI fault_filter_abort -
```

## A repetição não ajuda aqui

Metade com erro, e a mesma regra pedindo três repetições:

```yaml metade.yaml
apiVersion: networking.istio.io/v1
kind: VirtualService
metadata:
  name: frete
spec:
  hosts: [frete]
  http:
    - fault:
        abort: { percentage: { value: 50 }, httpStatus: 503 }
      retries: { attempts: 3, retryOn: 5xx }
      route:
        - destination: { host: frete }
```

```text 60 chamadas
     28 200
     32 503
```

Continuou perto da metade. O filtro que inventa o erro vem **antes** da peça que repete. O que você está testando é **quem chama**, e não as repetições do Istio.

Para testar as repetições, a falha precisa vir do serviço. O caminho `/unstable` do `pedidos` serve, e foi usado em [novas tentativas](/conceitos/novas-tentativas-no-istio).

## O que cada código ensina

| Código | O que imita | O que conferir |
| --- | --- | --- |
| **500** | Defeito no programa | Aparece uma mensagem boa? |
| **503** | Serviço fora do ar | A página abre sem esse pedaço? |
| **429** | Limite estourado | Quem chama espera, ou insiste? |
| **401** | Acesso vencido | O usuário é levado ao login? |
| **404** | Dado que sumiu | A lista mostra o resto? |

Para gRPC, use `grpcStatus`, com um nome como `UNAVAILABLE`.

## Erro e atraso juntos

```yaml trecho
fault:
  delay: { percentage: { value: 30 }, fixedDelay: 1s }
  abort: { percentage: { value: 10 }, httpStatus: 503 }
```

As duas porcentagens são sorteadas **separadas**. É um bom retrato de um serviço em um dia ruim.

## Em que lugar da corrente?

```ramos
O frete caiu. E agora?
A página inteira dá erro -> o frete é obrigatório por acidente; conserte
A página abre com "frete a combinar" -> está certo
A página abre com o frete errado -> pior de todos: erro disfarçado
```

> [!nao] Injetar no gateway de um site no ar
>
> Erro injetado é erro de verdade para quem está do outro lado. Restrinja por cabeçalho, comece com você mesmo e tenha o comando de desfazer já digitado em outra janela.

> [!atencao] Aperte o botão todo mês
>
> O valor não está no erro, está em **repetir** o teste. Ponha um ensaio curto na rotina, porque o código muda e a defesa de janeiro pode não existir em junho.
