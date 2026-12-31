> [!definicao]
>
> O **Workers AI** roda modelos de inteligência artificial nos computadores da Cloudflare. Você escolhe um modelo pelo nome, manda a pergunta e recebe a resposta. Há modelos que escrevem, traduzem, ouvem, desenham e classificam. Não há máquina para ligar nem para desligar.

> [!analogia] O balcão de especialistas
>
> Num salão, há um tradutor, um desenhista, um redator e um taquígrafo. Você não contrata nenhum: vai ao balcão, **diz o nome de quem precisa**, entrega o papel e paga pelo serviço. Eles não conhecem a sua empresa. Se você não contar, eles inventam.

```animacao
balcao-de-especialistas-cloudflare
```

## A chamada

```js index.js
export default {
  async fetch(request, env) {
    const { texto } = await request.json();

    const r = await env.AI.run("@cf/google/gemma-4-26b-a4b-it", {
      messages: [
        { role: "system", content: "Resuma o recado do cliente em uma frase, em português." },
        { role: "user", content: texto.slice(0, 4000) },
      ],
      max_tokens: 100,
    });

    return Response.json({ resumo: r.choices[0].message.content, gasto: r.usage });
  },
};
```

```json trecho do wrangler.jsonc
{ "ai": { "binding": "AI" } }
```

São três partes: o **nome** do modelo, a **conversa** e os **limites**. A mensagem `system` diz como se comportar. A `user` traz o que a pessoa escreveu.

## No computador

Não existe Workers AI local: o `wrangler dev` chama os modelos **na sua conta, e isso é cobrado**. Para testar o resto do código sem conta e sem gasto, dá para pôr no lugar uma **imitação** com o mesmo método:

```js local.js
import { WorkerEntrypoint } from "cloudflare:workers";
export { default } from "./index.js";

export class IaDeMentira extends WorkerEntrypoint {
  run(modelo, { messages, max_tokens }) {
    console.log("chamaram", modelo, "| limite de", max_tokens);
    const conteudo = "Cliente quer trocar a caneca que chegou quebrada.";
    return { choices: [{ message: { role: "assistant", content: conteudo } }], usage: { prompt_tokens: 41, completion_tokens: 12 } };
  }
}
```

```json wrangler.jsonc
{
  "name": "resumos",
  "main": "local.js",
  "compatibility_date": "2026-12-01",
  "services": [{ "binding": "AI", "service": "resumos", "entrypoint": "IaDeMentira" }]
}
```

```text com a IA de mentira: a frase já estava escrita
{"resumo":"Cliente quer trocar a caneca que chegou quebrada.","gasto":{"prompt_tokens":41,"completion_tokens":12}}
chamaram @cf/google/gemma-4-26b-a4b-it | limite de 100
```

O código do `index.js` não mudou nada. Esse truque aparece em todo este módulo: as respostas mostradas são **sempre da imitação**, nunca de um modelo real.

## Neurons: a moeda

Cada modelo gasta um tanto de placa de vídeo. A Cloudflare mede isso em **Neurons**. De dezembro de 2026:

| | Grátis | Depois |
| --- | --- | --- |
| Plano grátis | 10 mil Neurons **por dia** | Para até o dia seguinte |
| Plano pago | 10 mil Neurons por dia | US$ 0,011 por mil |

Quanto isso rende? Para o modelo do exemplo, a tabela diz 9.091 Neurons por milhão de tokens de entrada e 27.273 por milhão de saída. Um **token** é um pedaço de palavra:

```js conta.mjs
const entrada = 500, saida = 200;                             // tokens de uma conversa curta
const porConversa = (entrada * 9091 + saida * 27273) / 1e6;
console.log("uma conversa:", porConversa.toFixed(1), "Neurons");
console.log("cabem na cota do dia:", Math.floor(10_000 / porConversa));
console.log("10 mil conversas por dia, 30 dias: US$", ((porConversa * 10_000 - 10_000) * 30 * 0.011 / 1000).toFixed(2));
```

```text quanto rende a cota
uma conversa: 10.0 Neurons
cabem na cota do dia: 999
10 mil conversas por dia, 30 dias: US$ 29.70
```

## O que ele faz e o que não faz

```ramos
IA é a ferramenta certa?
Pense em como seria um erro
Resumir, traduzir, sugerir -> sim, com alguém olhando
Classificar em três opções -> sim: há modelos feitos para isso
Somar, comparar datas, aplicar regra -> não: escreva o código
Decidir sozinho sobre dinheiro ou saúde -> não
```

## Os dados que você manda

Segundo a documentação, a Cloudflare **não treina** modelos com o que passa pelo Workers AI e não guarda o texto depois de responder. Isso muda se você ligar registros, cache ou outro serviço que armazena. E modelos de **outras empresas**, chamados pelo [AI Gateway](/conceitos/ai-gateway-da-cloudflare), seguem as regras de cada uma.

> [!nao] O nome do modelo vai mudar
>
> Modelos novos chegam todo mês, e os velhos são aposentados. Guarde o nome numa variável, num lugar só do código, e acompanhe os avisos de retirada. Os citados aqui são de dezembro de 2026.

> [!atencao] Ponha teto em tudo
>
> O `slice` limita o que entra, e o `max_tokens`, o que sai. Sem os dois, uma pessoa cola um livro na caixa de texto e gasta a cota do dia numa tacada.
