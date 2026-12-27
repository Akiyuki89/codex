> [!definicao]
>
> Um modelo de linguagem escreve a resposta **palavra por palavra**. Com **streaming**, seu servidor repassa cada pedaço assim que chega. A pessoa começa a ler em um instante, em vez de olhar para uma tela parada.

> [!analogia] O intérprete simultâneo
>
> A palestra é em japonês. Um tradutor que esperasse o fim entregaria uma folha perfeita **uma hora depois**. O intérprete fala no seu ouvido enquanto o palestrante fala. Você ouve frases incompletas, e acompanha tudo.

```animacao
interprete-simultaneo-nextjs
```

## O caminho do texto

**Do modelo até a tela**

```fluxo
A pessoa envia a pergunta para uma rota sua
A rota confere login, tamanho e limite de uso
A rota chama o modelo com a chave secreta
Cada pedaço da resposta atravessa a rota e chega ao navegador
```

## A rota

O **AI SDK** é uma biblioteca aberta, feita pela equipe do Next.js, que fala com vários modelos do mesmo jeito.

```bash
npm install ai
```

```ts lib/modelo.ts
export const modelo = "anthropic/claude-sonnet-5"; // empresa/modelo
```

```ts app/api/sugestao/route.ts
import { createTextStreamResponse, streamText, toTextStream } from "ai";
import { modelo } from "@/lib/modelo";

export async function POST(request: Request) {
  const corpo = await request.json().catch(() => null);
  const gosto = corpo?.gosto;
  if (typeof gosto !== "string" || !gosto.trim() || gosto.length > 200) {
    return Response.json({ erro: "Conte do que você gosta, em até 200 letras" }, { status: 400 });
  }

  const resultado = streamText({
    model: modelo,
    system: "Você é garçom. Sugira um prato do cardápio em até duas frases.",
    prompt: gosto,
    abortSignal: request.signal, // a pessoa saiu? pare de gastar
  });

  return createTextStreamResponse({
    stream: toTextStream({ stream: resultado.stream }),
  });
}
```

Um nome como `"empresa/modelo"` passa pelo **AI Gateway** da Vercel, um serviço pago por uso. Ele lê a chave em `AI_GATEWAY_API_KEY`. Se preferir falar direto com uma empresa, instale o pacote dela e troque só a linha do `modelo`.

> [!atencao] Teste sem gastar
>
> Este exemplo foi conferido com um modelo de mentira, que o próprio AI SDK oferece em `ai/test`. Ele devolve um texto fixo em pedaços. Use o mesmo truque nos seus testes: é grátis e sempre igual.

## Ler no navegador

O corpo da resposta chega em pedaços. O laço soma cada um ao texto na tela:

```tsx components/sugestao.tsx
"use client";

import { useState } from "react";

export function Sugestao() {
  const [texto, setTexto] = useState("");
  const [ocupado, setOcupado] = useState(false);

  async function pedir(formData: FormData) {
    setTexto("");
    setOcupado(true);
    try {
      const resposta = await fetch("/api/sugestao", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gosto: formData.get("gosto") }),
      });
      if (!resposta.ok || !resposta.body) throw new Error("falhou");

      const pedacos = resposta.body.pipeThrough(new TextDecoderStream()).getReader();
      while (true) {
        const { done, value } = await pedacos.read();
        if (done) break;
        setTexto((antes) => antes + value);
      }
    } catch {
      setTexto("O garçom se perdeu. Tente de novo.");
    } finally {
      setOcupado(false);
    }
  }

  return (
    <form action={pedir}>
      <input name="gosto" placeholder="Do que você gosta?" maxLength={200} required />
      <button disabled={ocupado}>Sugerir</button>
      <p aria-live="polite">{texto}</p>
    </form>
  );
}
```

O `TextDecoderStream` transforma bytes em letras e não quebra um “ã” que chegou pela metade. O `aria-live` faz o leitor de tela anunciar o texto.

Para um chat completo, com histórico e ferramentas, o AI SDK tem o hook `useChat`.

## Antes de publicar

- **Exija login.** Uma rota aberta é um cartão de crédito esquecido na mesa.
- **Limite por pessoa**, como em [limite de requisições](/conceitos/limite-de-requisicoes-no-nextjs).
- **Não confie na resposta.** Mostre como texto, e nunca como HTML. O modelo pode errar e pode ser enganado pelo que a pessoa escreveu.

## Erro comum: o texto chega todo de uma vez

A rota faz streaming, mas alguém no caminho junta tudo antes de entregar. O suspeito de sempre é o servidor à frente, como o [Nginx](/conceitos/nginx-como-proxy-reverso). O cabeçalho `X-Accel-Buffering: no` na resposta pede a ele que não segure.

> [!atencao] Server Action não serve aqui
>
> As [Server Actions](/conceitos/use-server) de uma pessoa rodam uma por vez, em fila. Uma resposta de trinta segundos travaria todos os outros botões. Para texto que chega aos poucos, use uma rota.
