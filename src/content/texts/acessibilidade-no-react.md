> [!definicao]
>
> Uma aplicação React é **acessível** quando todo mundo consegue usá-la, com mouse, teclado, toque ou leitor de tela. O [básico do HTML](/conceitos/acessibilidade-no-html) vale inteiro aqui. Este artigo trata do que muda **por ser React**.

> [!analogia] O semáforo que apita
>
> O sinal verde diz “pode atravessar” para quem enxerga. O apito diz **a mesma coisa** para quem não enxerga. São duas formas de um aviso só. Quando a sua tela mostra “Item salvo” em verde e não apita, uma parte das pessoas continua parada na calçada.

```animacao
semaforo-que-apita-react
```

## No JSX, dois nomes mudam

| HTML | JSX |
| --- | --- |
| `for` | `htmlFor` |
| `tabindex` | `tabIndex` |
| `aria-label`, `aria-expanded`… | Iguais, com hífen |

Para ligar rótulo e campo dentro de um componente reutilizável, o [`useId`](/conceitos/use-layout-effect-e-use-id) cria um id que não se repete.

## O erro número um: a div clicável

```tsx Curtir.tsx
export function CurtirErrado({ aoCurtir }: { aoCurtir: () => void }) {
  return <div className="botao" onClick={aoCurtir}>Curtir</div>;
}

export function Curtir({ aoCurtir }: { aoCurtir: () => void }) {
  return <button className="botao" onClick={aoCurtir}>Curtir</button>;
}
```

Na tela, são gêmeos. Só que a tecla Tab **pula** a `<div>`, o Enter não faz nada e o leitor de tela lê um texto solto. O `<button>` traz tudo isso pronto, e o CSS tira a aparência de botão se você quiser.

## A troca de página que ninguém ouviu

Em um site comum, mudar de página faz o leitor de tela ler o novo título. Em uma aplicação React, só um pedaço do HTML muda, **em silêncio**. Avise você:

```tsx TituloDaPagina.tsx
import { useEffect, useRef } from "react";

export function TituloDaPagina({ children }: { children: string }) {
  const titulo = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    titulo.current?.focus();
  }, [children]);

  return (
    <>
      <title>{`${children} · Minha loja`}</title>
      <h1 ref={titulo} tabIndex={-1}>{children}</h1>
    </>
  );
}
```

O foco vai para o título, que é lido em voz alta. O `tabIndex={-1}` permite focar por código sem colocar o título no caminho do Tab.

## A mensagem que apareceu

“Item salvo” surge no canto, e quem não vê não fica sabendo. Uma **região viva** é lida quando o texto dela muda:

```tsx Salvar.tsx
import { useState } from "react";

export function Salvar({ gravar }: { gravar: () => Promise<void> }) {
  const [aviso, setAviso] = useState("");

  async function aoClicar() {
    setAviso("");
    await gravar();
    setAviso("Item salvo.");
  }

  return (
    <>
      <button onClick={aoClicar}>Salvar</button>
      <p role="status">{aviso}</p>
    </>
  );
}
```

- **`role="status"`** espera uma pausa para falar. É o certo para confirmações.
- **`role="alert"`** interrompe. Guarde para erros.

Repare que o `<p>` **já existe vazio**. Alguns leitores não percebem uma região que nasce junto com o texto.

## Confira em três níveis

### 1. O lint, enquanto você escreve

Ele acusa imagem sem `alt`, `<div>` com clique e ARIA inválida. No ESLint, é o plugin `eslint-plugin-jsx-a11y`. No Oxlint, que vem no projeto do Vite, basta ligar o que já está incluído:

```json .oxlintrc.json
{
  "plugins": ["react", "jsx-a11y"]
}
```

### 2. O axe, na página pronta

```ts acessibilidade.spec.ts
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("a página inicial não tem falhas conhecidas", async ({ page }) => {
  await page.goto("/");
  const resultado = await new AxeBuilder({ page }).analyze();
  expect(resultado.violations).toEqual([]);
});
```

Ele mede contraste, procura campos sem nome e títulos fora de ordem.

### 3. Você, sem o mouse

Deixe o mouse de lado e faça uma compra só com Tab, Enter, espaço e Esc. Você sempre sabe onde está? Consegue sair de tudo o que abriu?

---

> [!nao] ARIA para consertar a div
>
> `role="button"`, `tabIndex={0}`, `onKeyDown` para Enter, outro para espaço. São quatro linhas para imitar mal um `<button>`.

> [!atencao] Zero falhas não quer dizer acessível
>
> As ferramentas automáticas encontram só uma parte dos problemas. Nenhuma sabe se o `alt="imagem"` ajuda alguém ou se a ordem faz sentido. O passeio pelo teclado, de cinco minutos, acha o que elas não acham.
