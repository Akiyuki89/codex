## Os valores

```css-vivo
.visivel  { overflow: visible; }   /* padrão: vaza */
.escondido { overflow: hidden; }   /* corta */
.auto     { overflow: auto; }      /* rola se precisar */
```

```html-oculto
<style>.f{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;padding-bottom:90px}.f div{height:70px;border:2px solid #0f766e;padding:6px;font-size:14px}</style>
<div class="f"><div class="visivel"><b>visible</b><br>Este texto é bem maior que a caixa em que está e continua para fora dela, linha após linha.</div><div class="escondido"><b>hidden</b><br>Este texto é bem maior que a caixa em que está e continua para fora dela, linha após linha.</div><div class="auto" tabindex="0"><b>auto</b><br>Este texto é bem maior que a caixa em que está e continua para fora dela, linha após linha.</div></div>
```

- **`scroll`:** a barra aparece sempre.
- **`clip`:** corta como o `hidden`, mas sem criar uma área de rolagem.

Dá para separar os eixos: `overflow-x: auto; overflow-y: hidden`.

> [!nao] Esconder a rolagem lateral no body
>
> `overflow-x: hidden` só esconde o sintoma e pode quebrar o `sticky`. Ache o elemento largo demais: no DevTools, `* { outline: 1px solid red }` mostra quem está vazando.

## Carrossel sem JavaScript

```css-vivo
.carrossel {
  display: flex;
  gap: 12px;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
}
.carrossel > * { flex: 0 0 70%; scroll-snap-align: center; }
```

```css-oculto
:where(.item) { background: #0f766e; color: #fff; padding: 10px 14px; border-radius: 8px; font-weight: 600; }
:where(.item:nth-child(even)) { background: #7c3aed; }
```

```html-oculto
<div class="carrossel" tabindex="0" role="region" aria-label="Destaques"><div class="item" style="height:80px">1</div><div class="item" style="height:80px">2</div><div class="item" style="height:80px">3</div><div class="item" style="height:80px">4</div></div>
```

Role de lado: ele sempre para com um item no centro.

## Detalhes que ajudam

```css
html { scroll-padding-top: 80px; }        /* altura do cabeçalho fixo */

@media (prefers-reduced-motion: no-preference) {
  html { scroll-behavior: smooth; }       /* links internos deslizam */
}

.painel { scrollbar-gutter: stable; }     /* a barra não empurra o texto */
.modal  { overscroll-behavior: contain; } /* não rola a página de trás */
```

> [!atencao] A área que rola precisa do teclado
>
> Coloque `tabindex="0"` e um nome, com `aria-label`, em uma caixa rolável sem links ou botões dentro. Nem todo navegador deixa focar nela sozinho.
