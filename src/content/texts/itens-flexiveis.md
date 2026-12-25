São propriedades dos **filhos** de um contêiner `display: flex`.

- **`flex-basis`:** o tamanho de partida, antes de dividir o espaço.
- **`flex-grow`:** a parte que ele recebe do espaço que **sobra**. O padrão é 0.
- **`flex-shrink`:** quanto ele cede quando **falta** espaço. O padrão é 1.

```animacao
divisao-do-espaco-no-flex
```

## O atalho flex

| Escreva | Significa | Efeito |
| --- | --- | --- |
| `flex: 1` | `1 1 0` | Divide o espaço por igual |
| `flex: auto` | `1 1 auto` | Cresce a partir do próprio conteúdo |
| `flex: none` | `0 0 auto` | Tamanho do conteúdo, sem mudar |
| `flex: 0 0 200px` | — | Fixo em 200 px |

```css-vivo
.linha { display: flex; gap: 8px; }
.fixo  { flex: 0 0 90px; }
.resto { flex: 1; }
.dobro { flex: 2; }
```

```css-oculto
:where(.item) { background: #0f766e; color: #fff; padding: 10px 14px; border-radius: 8px; font-weight: 600; }
:where(.item:nth-child(even)) { background: #7c3aed; }
```

```html-vivo redimensionar
<div class="linha">
  <div class="item fixo">90 px</div>
  <div class="item resto">1 parte</div>
  <div class="item dobro">2 partes</div>
</div>
```

## O texto que não encolhe

Por padrão, um item não fica menor que o próprio conteúdo. Um texto longo com reticências acaba empurrando os vizinhos para fora.

```css-vivo
.texto { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.linha {
  display: flex;
  gap: 8px;
  width: 260px;
  border: 2px dashed #94a3b8;
  padding: 6px;
}
```

```html-vivo
<div class="linha">
  <div class="texto">relatorio-final-de-vendas-2026.pdf</div>
  <button>Abrir</button>
</div>
```

Aqui funciona porque `overflow: hidden` libera o encolhimento. Quando o texto está **dentro** de outro elemento do item, é preciso dizer no item: `min-width: 0`.

## Empurrar para a ponta

Uma margem `auto` engole todo o espaço livre. É ótima para separar um item dos outros.

```css-vivo
.menu { display: flex; gap: 8px; }
.sair { margin-inline-start: auto; }
```

```css-oculto
:where(.item) { background: #0f766e; color: #fff; padding: 10px 14px; border-radius: 8px; font-weight: 600; }
:where(.item:nth-child(even)) { background: #7c3aed; }
```

```html-vivo
<nav class="menu">
  <span class="item">Início</span> <span class="item">Preços</span>
  <span class="item sair">Sair</span>
</nav>
```

Para alinhar **um só** item de outro jeito, use `align-self`, com os mesmos valores de `align-items`.
