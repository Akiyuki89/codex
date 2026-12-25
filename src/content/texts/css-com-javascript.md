A regra que evita bagunça: o JavaScript diz **o que aconteceu**, e o CSS decide **como isso aparece**.

## Trocar de estado — classes e atributos

```js
menu.classList.toggle("aberto");

botao.setAttribute("aria-expanded", "true");   // o CSS pode usar o mesmo atributo
```

```css
.menu.aberto { translate: 0 0; }

[aria-expanded="true"] .seta { rotate: 180deg; }
```

> [!nao] Montar o visual linha por linha
>
> `el.style.background = "red"`, `el.style.padding = "8px"`… espalha o design pelo JavaScript e vence quase todas as regras do arquivo.

## Passar um valor — variáveis

Para algo que só o código sabe, como a posição do mouse:

```js
area.addEventListener("pointermove", (evento) => {
  const caixa = area.getBoundingClientRect();
  area.style.setProperty("--x", `${evento.clientX - caixa.left}px`);
  area.style.setProperty("--y", `${evento.clientY - caixa.top}px`);
});
```

```css
.area {
  background: radial-gradient(circle at var(--x, 50%) var(--y, 50%), white, teal);
}
```

Para ler o valor final de uma propriedade: `getComputedStyle(el).color`.

## Animar por código

```js
const animacao = caixa.animate(
  [{ translate: "0 0" }, { translate: "200px 0" }],
  { duration: 600, easing: "ease-out", fill: "both" },
);

animacao.pause();
animacao.play();
await animacao.finished;       // espera terminar
```

É a **Web Animations API**, que já vem no navegador. Para uma animação feita em CSS, há os eventos `transitionend` e `animationend`.

> [!sim] Quando vale uma biblioteca
>
> Sequências longas, com várias peças sincronizadas, ficam mais fáceis no GSAP ou no Motion. Para um botão ou um menu, o CSS basta.

O JavaScript também precisa respeitar quem pediu menos movimento:

```js
const reduzir = matchMedia("(prefers-reduced-motion: reduce)").matches;
```

## CSS dentro do JavaScript

Em projetos com React, há três caminhos comuns:

| Caminho | Como é |
| --- | --- |
| [CSS Modules](/conceitos/css-modules-no-react) | Arquivo CSS comum, com classes que não colidem |
| [Classes utilitárias](/conceitos/classes-utilitarias) | Classes prontas no HTML, como no Tailwind |
| [CSS-in-JS](/conceitos/styled-components-no-react) | Estilos escritos no componente |

O styled-components, que popularizou o CSS-in-JS, entrou em modo de manutenção em 2025 e voltou a ganhar recursos em 2026. Ele monta o CSS enquanto a página roda, e os dois primeiros não. Veja [Versões e situação da biblioteca](/conceitos/versoes-do-styled-components).
