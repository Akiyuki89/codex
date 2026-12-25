> [!definicao]
>
> Um **mapa de imagem** divide uma figura em **áreas clicáveis**, cada uma com o seu link. Serve para plantas, mapas e diagramas.

```html-vivo
<img src="/exemplos/planta.svg" alt="Planta do apartamento" usemap="#planta"
     width="480" height="240">

<map name="planta">
  <area shape="rect" coords="0,0,236,240" href="#sala" alt="Sala">
  <area shape="rect" coords="236,0,480,116" href="#cozinha" alt="Cozinha">
  <area shape="rect" coords="236,116,480,240" href="#quarto" alt="Quarto">
</map>
```

O `usemap` da imagem leva `#` e o `name` do mapa. Passe o mouse sobre os cômodos: cada um é um link. Com a tecla Tab, o foco também passa por eles.

## As formas

| `shape` | `coords` |
| --- | --- |
| `rect` | esquerda, topo, direita, base |
| `circle` | centro x, centro y, raio |
| `poly` | x e y de cada ponto, em sequência |

Os números são pixels contados a partir do canto superior esquerdo. Cada `<area>` precisa do seu `alt`: é o nome do link.

> [!atencao] As áreas não encolhem
>
> As coordenadas são fixas. Se o CSS reduz a imagem no celular, as áreas ficam no lugar antigo, e o clique cai no cômodo errado.

## A alternativa atual — SVG

No [SVG](/conceitos/svg-e-canvas), a forma **é** o link. Ela acompanha o tamanho da figura e aceita CSS.

```html-vivo redimensionar
<svg viewBox="0 0 480 160" role="group" aria-label="Planta do apartamento">
  <a href="#sala" aria-label="Sala">
    <rect width="236" height="160" /><text x="118" y="88">Sala</text>
  </a>
  <a href="#quarto" aria-label="Quarto">
    <rect x="244" width="236" height="160" /><text x="362" y="88">Quarto</text>
  </a>
</svg>
```

```css-vivo
svg { max-width: 100%; }
rect { fill: #d8f5ee; }
a:hover rect, a:focus-visible rect { fill: #7fdcc4; }
text { text-anchor: middle; font-weight: bold; }
```
