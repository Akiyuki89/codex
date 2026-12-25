```css-vivo
.galeria {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 10px;
}
```

```css-oculto
:where(.item) { background: #0f766e; color: #fff; padding: 10px 14px; border-radius: 8px; font-weight: 600; }
:where(.item:nth-child(even)) { background: #7c3aed; }
```

```html-vivo redimensionar
<div class="galeria">
  <div class="item">1</div> <div class="item">2</div> <div class="item">3</div>
  <div class="item">4</div> <div class="item">5</div> <div class="item">6</div>
</div>
```

Como ler: “crie **quantas colunas couberem**, cada uma com pelo menos 140 px, e divida a sobra entre elas”.

## auto-fit ou auto-fill?

A diferença só aparece quando há **poucos itens**.

```css-vivo
.fit  { grid-template-columns: repeat(auto-fit, minmax(90px, 1fr)); }
.fill { grid-template-columns: repeat(auto-fill, minmax(90px, 1fr)); }
```

```css-oculto
:where(.item) { background: #0f766e; color: #fff; padding: 10px 14px; border-radius: 8px; font-weight: 600; }
:where(.item:nth-child(even)) { background: #7c3aed; }
```

```html-oculto
<style>.g{display:grid;gap:8px;margin:4px 0 12px;background:#e2e8f0;padding:6px;border-radius:8px}</style>
<code>auto-fit</code><div class="g fit"><div class="item">1</div><div class="item">2</div></div><code>auto-fill</code><div class="g fill"><div class="item">1</div><div class="item">2</div></div>
```

- **`auto-fit`:** as colunas vazias somem, e os itens esticam.
- **`auto-fill`:** as colunas vazias ficam, e os itens mantêm o tamanho.

> [!atencao] Um mínimo maior que a tela
>
> Com `minmax(400px, 1fr)` em um celular de 360 px, a coluna vaza. Proteja o mínimo: `minmax(min(100%, 400px), 1fr)`.

## Preencher os buracos

Quando alguns itens ocupam duas células, sobram espaços vazios. `grid-auto-flow: dense` puxa itens menores para lá. Como isso muda a ordem visual, use só onde a ordem não importa, como em uma galeria de fotos.

E o layout em alturas diferentes, estilo Pinterest? O CSS está ganhando um modo próprio, o Grid Lanes, mas ele ainda não funciona na maioria dos navegadores.
