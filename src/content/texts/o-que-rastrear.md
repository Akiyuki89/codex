> [!definicao]
>
> Um bom trace conta a história em **poucos spans que importam**. Cada span custa processamento, rede, armazenamento e a atenção de quem lê.

> [!analogia] O diário de viagem
>
> “Levantei o pé direito, levantei o pé esquerdo” é um relato completo e inútil. “Peguei o trem às 9h, almocei em Ouro Preto” conta a viagem.

```animacao
diario-de-viagem
```

## Merece um span?

```ramos
Este trecho...
Sai do processo? Rede, banco, fila -> Sim, e quase sempre já vem pronto
É uma etapa que o negócio reconhece? -> Sim, como reservar estoque
Dura mais de alguns milissegundos? -> Provavelmente
É uma função pequena, sem espera? -> Não, use um atributo
```

## O laço que vira avalanche

```ts Um span por item
import { trace } from "@opentelemetry/api";
declare const itens: string[];
declare function validar(item: string): void;
const tracer = trace.getTracer("loja");

for (const item of itens) {
  const span = tracer.startSpan("validar item"); // mil itens, mil spans
  validar(item);
  span.end();
}
```

```ts Um span para o laço
import { trace } from "@opentelemetry/api";
declare const itens: string[];
declare function validar(item: string): void;
const tracer = trace.getTracer("loja");

const span = tracer.startSpan("validar itens");
span.setAttribute("loja.itens.quantidade", itens.length);
for (const item of itens) validar(item);
span.end();
```

## Desligando o barulho

No nosso teste, uma requisição simples do Express gerou **8 spans só no serviço de pedidos**, e 5 deles eram de middlewares e handlers. Para tirá-los:

```js instrumentacao.mjs
getNodeAutoInstrumentations({
  "@opentelemetry/instrumentation-fs": { enabled: false },
  "@opentelemetry/instrumentation-net": { enabled: false },
  "@opentelemetry/instrumentation-router": { enabled: false },
  "@opentelemetry/instrumentation-express": {
    ignoreLayersType: ["middleware", "request_handler"],
  },
})
```

A rota continua no nome do span HTTP, porque quem a define é a própria instrumentação do Express.

> [!sim] O teste do plantão
>
> Às três da manhã, este span ajudaria a achar o problema? Se a resposta é não, ele não precisa existir.
