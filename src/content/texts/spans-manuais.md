> [!definicao]
>
> Um **span** é um trecho de trabalho com nome, começo, fim e atributos. Criar um span manual é dizer: **isto aqui importa para o negócio**.

> [!analogia] O cronômetro do cozinheiro
>
> Ele aperta ao colocar o bolo no forno e aperta de novo ao tirar. No papel, anota: *bolo de cenoura, 180 graus*.
>
> Se esquecer de apertar no fim, o bolo nunca saiu do forno, pelo menos para o papel.

```animacao
cronometro-do-span
```

## O modelo para copiar

```ts frete.ts
import { SpanStatusCode, trace } from "@opentelemetry/api";

const tracer = trace.getTracer("loja.pedidos", "1.0.0");

type Pedido = { itens: string[]; cep: string };
declare function consultarTransportadora(p: Pedido): Promise<number>;

export function calcularFrete(pedido: Pedido) {
  return tracer.startActiveSpan("calcular frete", async (span) => {
    try {
      span.setAttribute("loja.pedido.itens", pedido.itens.length);
      return await consultarTransportadora(pedido);
    } catch (erro) {
      span.recordException(erro as Error);
      span.setStatus({ code: SpanStatusCode.ERROR });
      throw erro;
    } finally {
      span.end();
    }
  });
}
```

## Linha por linha

| Trecho | Para quê |
| --- | --- |
| `startActiveSpan` | Deixa o span **ativo**: a chamada HTTP feita dentro dele vira filha |
| `setAttribute` | Um detalhe pesquisável |
| `recordException` | Guarda a mensagem e a pilha do erro |
| `setStatus` | Pinta o span de vermelho |
| `span.end()` | Fecha e libera o envio |

> [!nao] Só registrar a exceção
>
> `recordException` **não** marca o span como erro. Sem `setStatus`, ele continua parecendo um sucesso, e a busca por erros não o encontra.

## Evento ou atributo?

```ts
import { trace } from "@opentelemetry/api";

const span = trace.getActiveSpan(); // o span que já está aberto
span?.setAttribute("loja.cupom", "NATAL10");
span?.addEvent("estoque reservado", { "loja.deposito": "SP" });
```

- **Atributo** descreve o span inteiro.
- **Evento** marca **um momento** dentro dele.

## Os cinco tipos de span

| Kind | Quando |
| --- | --- |
| `SERVER` | Recebeu uma requisição |
| `CLIENT` | Fez uma requisição e esperou |
| `PRODUCER` | Publicou uma mensagem |
| `CONSUMER` | Processou uma mensagem |
| `INTERNAL` | Trabalho interno. É o padrão |
