Um menu suspenso precisa ficar **perto do botão**, seguir a rolagem e virar para cima quando falta espaço. Antes, isso exigia uma biblioteca de JavaScript.

```css-vivo altura=230
.botao {
  anchor-name: --menu;               /* 1. a âncora ganha um nome */
}

.opcoes {
  position: fixed;
  position-anchor: --menu;           /* 2. a quem se prender */
  position-area: bottom span-right;  /* 3. onde ficar */
  margin-block: 6px;
  position-try-fallbacks: flip-block; /* 4. se não couber, vira */
}
```

```html-vivo
<button class="botao" popovertarget="opcoes">Opções</button>
<div class="opcoes" id="opcoes" popover>Editar<br>Duplicar<br>Excluir</div>
```

```css-oculto
.botao { font: inherit; margin: 40px 0 0 60px; padding: 8px 16px; border: 0; border-radius: 8px; background: #0f766e; color: #fff; }
.opcoes { inset: auto; border: 1px solid #cbd5e1; border-radius: 10px; padding: 12px 18px; box-shadow: 0 8px 24px rgb(0 0 0 / 18%); }
```

Clique no botão: o menu abre logo abaixo dele.

## position-area — a grade em volta

Imagine a âncora no centro de uma grade de 3 × 3. Você escolhe a casa.

- **`top`:** em cima, centralizado.
- **`bottom`:** embaixo.
- **`right`:** à direita.
- **`top left`:** no canto.
- **`bottom span-right`:** embaixo, começando na mesma borda esquerda e indo para a direita.

## A função anchor()

Para casos mais finos, use a borda da âncora em uma conta:

```css
.dica {
  position: absolute;
  position-anchor: --botao;
  top: calc(anchor(bottom) + 8px);
  left: anchor(left);
  min-width: anchor-size(width);     /* pelo menos a largura da âncora */
}
```

> [!sim] Combine com o popover
>
> O atributo [`popover`](/conceitos/popover) abre, fecha com Esc e põe o menu acima de tudo. O CSS cuida só da posição.

## Pode usar?

O recurso chegou ao último dos navegadores principais em **dezembro de 2026**. Muita gente ainda usa versões anteriores, então deixe uma posição aceitável fora do `@supports`:

```css
.opcoes { position: fixed; inset: auto 16px 16px; }     /* reserva: rodapé */

@supports (position-area: bottom) {
  .opcoes { inset: auto; position-anchor: --menu; position-area: bottom; }
}
```
