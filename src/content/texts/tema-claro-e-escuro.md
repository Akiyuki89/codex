## O caminho curto

```css-vivo
:root { color-scheme: light dark; }

.cartao {
  background: light-dark(#ffffff, #1e293b);
  color: light-dark(#0f172a, #f1f5f9);
  border: 1px solid light-dark(#cbd5e1, #475569);
}

.claro  { color-scheme: light; }
.escuro { color-scheme: dark; }
```

```html-vivo
<div class="cartao claro">Tema claro <input value="campo"></div>
<div class="cartao escuro">Tema escuro <input value="campo"></div>
```

```css-oculto
.cartao { padding: 14px; border-radius: 10px; margin-bottom: 8px; }
```

- **`color-scheme`:** diz quais temas a página aceita. O navegador adapta também os campos, as barras de rolagem e o fundo padrão.
- **`light-dark()`:** recebe duas cores. Usa a primeira no claro e a segunda no escuro.

Com `light dark`, vale a preferência do sistema da pessoa. Repare que até o campo de texto mudou no exemplo.

## Quando muda mais que a cor

`light-dark()` só aceita cores. Para trocar uma imagem ou uma sombra, use a media query:

```css
@media (prefers-color-scheme: dark) {
  .logo { filter: brightness(1.2); }
}
```

## Um botão para escolher

O atributo no `<html>` força um tema. Sem ele, vale o do sistema.

```css
:root { color-scheme: light dark; }
:root[data-tema="claro"]  { color-scheme: light; }
:root[data-tema="escuro"] { color-scheme: dark; }
```

```html
<!-- no <head>, antes do CSS: evita piscar o tema errado ao abrir -->
<script>
  const tema = localStorage.getItem("tema");
  if (tema) document.documentElement.dataset.tema = tema;
</script>
```

> [!atencao] Escuro não é o claro invertido
>
> - Evite preto puro com branco puro: o contraste cansa
> - Suavize cores muito vivas
> - Confira o contraste nos dois temas, um por um

## Pode usar?

`light-dark()` funciona em todos os navegadores principais desde maio de 2024, e `color-scheme`, desde 2022. Para organizar muitas cores, veja [Temas no CSS](/conceitos/temas-no-css).
