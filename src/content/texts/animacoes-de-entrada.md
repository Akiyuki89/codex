Uma transição vai de um valor **antes** para um **depois**. Um elemento que estava em `display: none` não tem “antes”, então ele simplesmente aparece.

```animacao
entrada-com-starting-style
```

- **`@starting-style`:** os valores **de partida**, usados só no momento em que o elemento aparece.
- **`allow-discrete`:** permite incluir o `display` na transição. Na saída, ele só vira `none` no fim.

```css-vivo altura=210
.painel {
  /* 3. fechado: para onde ele vai ao sair */
  opacity: 0;
  translate: 0 -12px;
  transition: opacity 300ms, translate 300ms,
              display 300ms allow-discrete, overlay 300ms allow-discrete;
}

/* 2. aberto */
.painel:popover-open { opacity: 1; translate: 0 0; }

/* 1. de onde ele parte ao entrar */
@starting-style {
  .painel:popover-open { opacity: 0; translate: 0 -12px; }
}
```

```html-vivo
<button popovertarget="novidades">Novidades</button>
<div class="painel" id="novidades" popover>Modo escuro disponível!</div>
```

```css-oculto
button { font: inherit; padding: 8px 14px; border: 0; border-radius: 8px; background: #0f766e; color: #fff; } .painel { border: 1px solid #cbd5e1; border-radius: 12px; padding: 18px; }
```

> [!atencao] A ordem no arquivo importa
>
> `@starting-style` tem o mesmo peso da regra comum. Se vier **antes** dela, perde, e a animação não acontece. Escreva-o depois.

## Um item novo na lista

Também funciona quando o JavaScript insere um elemento na página:

```css
.item {
  transition: opacity 300ms, scale 300ms;

  @starting-style { opacity: 0; scale: 0.9; }
}
```

## Pode usar?

Sim: funciona em todos os navegadores principais desde agosto de 2024. Em versões antigas, o elemento aparece sem animação, o que não atrapalha. Só o `overlay` ainda é exclusivo do Chrome e do Edge.
