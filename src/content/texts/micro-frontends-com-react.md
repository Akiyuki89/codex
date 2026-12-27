> [!definicao]
>
> **Micro-frontends** dividem uma aplicação em **partes publicadas separadamente**. Para a pessoa, é um site. Para a empresa, são vários projetos, cada um com o seu time.

> [!analogia] A praça de alimentação
>
> Cada restaurante tem dono, cardápio e horário de reforma próprios. O cliente vê **um lugar só**: as mesas, a limpeza e a entrada são do shopping. Se a pizzaria fecha para obra, o resto continua servindo. Em troca, o shopping precisa de regras: ninguém inventa a própria tomada.

```animacao
praca-de-alimentacao-react
```

## O problema que resolve

Oitenta pessoas mexendo no mesmo projeto. O time de pagamentos está pronto, mas a publicação espera o conserto do time de busca. O gargalo é **gente esperando gente**.

| Sintoma | Micro-frontend ajuda? |
| --- | --- |
| Times esperam uns pelos outros para publicar | Sim |
| Código bagunçado | Não: [organize por funcionalidade](/conceitos/organizar-por-funcionalidade-no-react) |
| Página lenta para abrir | Não, costuma piorar: use [divisão do bundle](/conceitos/tamanho-do-bundle-no-react) |
| Trocar uma aplicação antiga aos poucos | Sim |

## Os jeitos de juntar

- **Por página:** `/loja` é um projeto, `/conta` é outro, e o servidor escolhe pelo endereço. É o mais barato e resolve muita coisa.
- **Por pacote:** cada time publica um pacote no npm. É simples, só que a página principal precisa ser publicada de novo a cada versão.
- **Enquanto roda:** a página principal baixa os pedaços no navegador. É a **Module Federation**.

## Module Federation com Vite

Quem oferece um pedaço é o *remote*. Quem monta a página é o *host*.

```ts pagamentos/vite.config.ts
import { federation } from "@module-federation/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [
    react(),
    federation({
      name: "pagamentos",
      filename: "remoteEntry.js",
      exposes: { "./Checkout": "./src/Checkout.tsx" }, // o que está no balcão
      shared: { react: { singleton: true }, "react-dom": { singleton: true } },
    }),
  ],
});
```

```ts loja/vite.config.ts
import { federation } from "@module-federation/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [
    react(),
    federation({
      name: "loja",
      remotes: {
        pagamentos: {
          type: "module",
          name: "pagamentos",
          entry: "https://pagamentos.exemplo.com/remoteEntry.js",
        },
      },
      shared: { react: { singleton: true }, "react-dom": { singleton: true } },
    }),
  ],
});
```

```tsx loja/src/Caixa.tsx
import { lazy, Suspense } from "react";
import { ErrorBoundary } from "react-error-boundary";

const Checkout = lazy(() => import("pagamentos/Checkout"));

export function Caixa() {
  return (
    <ErrorBoundary fallback={<p>O pagamento está fora do ar. Tente em instantes.</p>}>
      <Suspense fallback={<p>Abrindo o pagamento…</p>}>
        <Checkout />
      </Suspense>
    </ErrorBoundary>
  );
}
```

O `singleton` obriga todos a usar **uma cópia** do React. Com duas, os hooks quebram. O [error boundary](/conceitos/error-boundaries) é obrigatório na prática: aquele pedaço vem de outro servidor, que pode cair.

O TypeScript não conhece o que vem de fora. Declare o combinado:

```ts loja/src/remotos.d.ts
declare module "pagamentos/Checkout" {
  import type { ComponentType } from "react";
  const Checkout: ComponentType;
  export default Checkout;
}
```

## As regras do shopping

Sem elas, vira um quarteirão de camelôs:

- **Versões:** quem decide quando todos atualizam o React?
- **Aparência:** um [design system](/conceitos/design-system-e-storybook) comum, ou cada parte terá um azul.
- **Conversa entre partes:** pela URL ou por eventos simples. Um estado global dividido volta a amarrar todo mundo.
- **CSS:** nomes que não se misturam, como [CSS Modules](/conceitos/css-modules-no-react).
- **Testes do conjunto:** alguém precisa testar a página montada.

> [!sim] Faz sentido
>
> Vários times, com ritmos diferentes, e uma pessoa ou um time para cuidar da base comum.

> [!nao] Um time de cinco pessoas
>
> Vocês ganham cinco publicações, cinco configurações e nenhuma independência, porque as cinco pessoas são as mesmas.

> [!atencao] Contrato quebrado aparece só no navegador
>
> Se pagamentos renomeia uma prop, o build da loja passa: ela não viu a mudança. O erro surge na tela do cliente. Trate o que está em `exposes` como uma API pública: mudanças compatíveis, e aviso antes de remover.
