Uma **transição** acontece quando um valor muda: no `:hover`, no foco, ou quando uma classe é trocada. Ela preenche o caminho entre o antes e o depois.

```css-vivo
.botao {
  background: #0f766e;
  transition: background-color 250ms ease, translate 250ms ease;
}
.botao:hover { background: #7c3aed; translate: 0 -4px; }
```

```css-oculto
:where(.cartao) { border: 1px solid #cbd5e1; border-radius: 12px; padding: 16px; background: #fff; }
:where(.cartao) :where(h3, p) { margin: 0 0 6px; }
:where(button) { font: inherit; padding: 8px 14px; border: 0; border-radius: 8px; background: #0f766e; color: #fff; cursor: pointer; }
```

```html-vivo
<button class="botao">Passe o mouse</button>
<button>Sem transição</button>
```

```css-oculto
button:hover { background: #7c3aed; } body { padding-top: 6px; }
```

> [!atencao] Onde escrever
>
> No estado **normal**. Se a transição estiver só no `:hover`, a volta acontece de repente.

## As quatro partes

- **O que:** `background-color`. Evite `all`, que anima até o que você não queria.
- **Duração:** `250ms`.
- **Ritmo:** `ease`, `linear`, `ease-out`…
- **Atraso:** um segundo tempo, como em `250ms ease 100ms`.

## O ritmo

Passe o mouse na área:

```css-vivo
.linear   { transition-timing-function: linear; }
.ease-out { transition-timing-function: ease-out; }
.elastico { transition-timing-function: cubic-bezier(0.3, 1.8, 0.5, 1); }
```

```html-oculto
<style>.p{background:#e2e8f0;padding:12px;border-radius:10px;display:grid;gap:8px}.p div{width:96px;padding:6px 8px;border-radius:8px;background:#0f766e;color:#fff;font-size:14px;transition:translate 1s}.p:hover div{translate:150px 0}</style>
<div class="p"><div class="linear" style="transition-timing-function:linear">linear</div><div style="transition-timing-function:ease-out">ease-out</div><div style="transition-timing-function:cubic-bezier(.3,1.8,.5,1)">elástico</div></div>
```

- **`ease-out`:** começa rápido e freia. Bom para o que **entra** na tela.
- **`ease-in`:** começa devagar. Bom para o que **sai**.
- **`linear`:** velocidade constante. Bom para barras de progresso.

> [!sim] Anime transform e opacity
>
> O navegador consegue movê-los sem refazer a página. Animar `width`, `height`, `top` ou `margin` recalcula o layout a cada quadro e pode travar.

> [!nao] Animar altura até auto
>
> `height: 0` para `height: auto` não anima na maioria dos navegadores. O truque que funciona é uma grade: `grid-template-rows: 0fr` para `1fr`, com `overflow: hidden` no filho.

Para um elemento que **aparece** vindo de `display: none`, veja [Animações de entrada](/conceitos/animacoes-de-entrada).
