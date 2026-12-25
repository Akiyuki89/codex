| | Flexbox | Grid |
| --- | --- | --- |
| Direção | Uma por vez | Linhas e colunas juntas |
| Quem manda no tamanho | O conteúdo | A grade |
| Itens alinhados entre linhas | Não | Sim |
| Sobrepor itens | Não | Sim, na mesma célula |

## A diferença aparece quando a linha quebra

```css-vivo
.flex { display: flex; flex-wrap: wrap; gap: 8px; }
.flex > * { flex: 1 1 120px; }

.grid {
  display: grid;
  gap: 8px;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
}
```

```css-oculto
:where(.item) { background: #0f766e; color: #fff; padding: 10px 14px; border-radius: 8px; font-weight: 600; }
:where(.item:nth-child(even)) { background: #7c3aed; }
```

```html-oculto redimensionar
<code>flex</code><div class="flex"><div class="item">1</div><div class="item">2</div><div class="item">3</div><div class="item">4</div><div class="item">5</div><div class="item">6</div><div class="item">7</div></div><br><code>grid</code><div class="grid"><div class="item">1</div><div class="item">2</div><div class="item">3</div><div class="item">4</div><div class="item">5</div><div class="item">6</div><div class="item">7</div></div>
```

No Flexbox, cada linha se resolve sozinha: os últimos itens esticam. No Grid, todos seguem as mesmas colunas.

## Como escolher

> [!sim] Flexbox quando:
>
> - Os itens estão em uma linha ou coluna só
> - Cada item tem o tamanho do próprio conteúdo
> - Exemplos: menu, botões, etiquetas, ícone com texto

> [!sim] Grid quando:
>
> - É preciso alinhar em duas direções
> - Você quer definir o desenho antes do conteúdo
> - Exemplos: página, galeria, painel, formulário com rótulos

## Os dois juntos

```css-vivo
.produtos {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
  gap: 12px;
}
.cartao   { display: flex; flex-direction: column; gap: 6px; }
.cartao button { margin-top: auto; }      /* botão sempre no rodapé do cartão */
```

```css-oculto
:where(.cartao) { border: 1px solid #cbd5e1; border-radius: 12px; padding: 16px; background: #fff; }
:where(.cartao) :where(h3, p) { margin: 0 0 6px; }
:where(button) { font: inherit; padding: 8px 14px; border: 0; border-radius: 8px; background: #0f766e; color: #fff; cursor: pointer; }
```

```html-vivo
<div class="produtos">
  <div class="cartao"><h3>Caneta</h3><p>Azul.</p><button>Comprar</button></div>
  <div class="cartao">
    <h3>Caderno</h3>
    <p>Capa dura, cem folhas e papel reciclado.</p>
    <button>Comprar</button>
  </div>
</div>
```

O Grid organiza os cartões. O Flexbox organiza o que há dentro de cada um.
