> [!definicao]
>
> O arquivo **`error.tsx`** é a tela que aparece quando algo **quebra** ao montar a página. Ele funciona como uma barreira: o erro para ali, e o resto do site continua.

> [!analogia] As redes do circo
>
> Embaixo de cada trapézio há uma rede. Se um trapezista cai, a rede dele segura, e o malabarista do outro lado **nem percebe**. Uma rede só, no centro, pararia o espetáculo inteiro a cada queda. Cada pasta pode ter a sua rede.

```animacao
redes-do-circo-nextjs
```

## Dois tipos de problema

| Tipo | Exemplo | O que fazer |
| --- | --- | --- |
| **Esperado** | Campo vazio, senha errada, cupom vencido | [Devolver uma mensagem](/conceitos/erros-em-server-actions) |
| **Inesperado** | Banco fora do ar, defeito no código | Deixar cair na rede: `error.tsx` |

## A rede de uma pasta

```tsx app/pedidos/error.tsx
"use client";

export default function ErroPedidos({ error, retry }: { error: unknown; retry: () => void }) {
  const codigo = error instanceof Error && "digest" in error ? String(error.digest) : null;

  return (
    <div role="alert">
      <h2>Não conseguimos carregar os pedidos.</h2>
      <button onClick={() => retry()}>Tentar de novo</button>
      {codigo && <p>Código para o suporte: {codigo}</p>}
    </div>
  );
}
```

```tsx app/pedidos/page.tsx
import { Suspense } from "react";

export default function Page() {
  return (
    <Suspense fallback={<p>Carregando…</p>}>
      <Pedidos />
    </Suspense>
  );
}

async function Pedidos() {
  await new Promise((pronto) => setTimeout(pronto, 100));
  throw new Error("Senha do banco recusada para o usuário admin");
  return null;
}
```

- **`"use client"`** é obrigatório: a barreira de erros do React só funciona no navegador.
- **`retry()`** busca os dados outra vez e tenta remontar o pedaço. Resolve falhas passageiras.

O menu do layout continua vivo, e a pessoa pode ir para outra página.

## Por que a mensagem some em produção

Em `next dev`, você lê o erro original. Em produção, o navegador recebe um texto genérico e um código:

```text
No navegador:  Error: Minified React error #441; visit https://react.dev/errors/441 …
No servidor:   ⨯ Error: Senha do banco recusada para o usuário admin
               digest: '3867658753'
Na tela:       Código para o suporte: 3867658753
```

É proteção: a mensagem original fala da **senha do banco**. Ela fica no registro do servidor, com o **mesmo código** (`digest`). A pessoa informa o código, e você acha a linha certa.

## Até onde a rede alcança

O `error.tsx` segura a página e o que há nas pastas de dentro. Ele **não** segura:

- o `layout.tsx` da mesma pasta, porque o layout está por fora. Quem segura é o `error.tsx` da pasta de cima;
- erros dentro de um `onClick`, porque acontecem depois de a tela estar pronta. Ali, use `try/catch` e guarde a mensagem no estado.

## A última rede

Se o próprio layout da raiz quebrar, resta o `global-error.tsx`. Ele **substitui** tudo, então escreve o `<html>` de novo:

```tsx app/global-error.tsx
"use client";

export default function ErroGlobal({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="pt-BR">
      <body>
        <h1>O restaurante teve um problema.</h1>
        <button onClick={() => retry()}>Tentar de novo</button>
      </body>
    </html>
  );
}
```

## Uma rede menor que a página

O gráfico quebrou, e a tabela está ótima. Não faz sentido derrubar os dois. O `catchError` cria uma barreira para usar em volta de **qualquer pedaço**:

```tsx app/rede.tsx
"use client";

import { catchError, type ErrorInfo } from "next/error";

function Aviso(props: { nome: string }, { retry }: ErrorInfo) {
  return (
    <p>
      {props.nome} indisponível. <button onClick={() => retry()}>Tentar de novo</button>
    </p>
  );
}

export const Rede = catchError(Aviso);
```

```tsx app/painel/page.tsx
import { Rede } from "../rede";

export default function Page() {
  return (
    <>
      <Rede nome="Gráfico de vendas">
        <p>Aqui vai o gráfico.</p>
      </Rede>
      <Rede nome="Tabela de pedidos">
        <p>Aqui vai a tabela.</p>
      </Rede>
    </>
  );
}
```

> [!atencao] Barreira comum engole o redirect
>
> `redirect()` e `notFound()` funcionam lançando erros especiais. Uma barreira de erros feita à mão os apanha por engano. O `catchError` e o `error.tsx` sabem deixá-los passar.
