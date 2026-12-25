> [!definicao]
>
> **SVG** desenha com **formas**, que são elementos como os do HTML. **Canvas** é uma **tela de pixels** em branco, que o JavaScript pinta.

## SVG

```html-vivo
<svg viewBox="0 0 220 90" width="220" height="90" role="img"
     aria-label="Um círculo e um quadrado verdes">
  <circle cx="45" cy="45" r="36" />
  <rect x="110" y="12" width="66" height="66" rx="10" />
</svg>
```

```css-vivo
svg { fill: teal; }
rect:hover { fill: tomato; }
```

Passe o mouse no quadrado: cada forma responde ao CSS.

O `viewBox` define o **sistema de coordenadas** do desenho. Com ele, o mesmo arquivo serve para 16 ou 1.600 pixels.

### No meio do HTML

Aceita CSS, animação e a cor do texto, com `currentColor`. Bom para **ícones**.

### Em um img

Fica em cache e não polui o HTML, mas o CSS da página não entra nele. Bom para **ilustrações**.

---

## Canvas

```html
<canvas id="tela" width="300" height="150">Gráfico: 3 pães vendidos</canvas>

<script>
  const pincel = document.querySelector("#tela").getContext("2d");
  pincel.fillStyle = "teal";
  pincel.fillRect(20, 20, 100, 60);
</script>
```

Depois de pintado, o quadrado **não existe mais** como elemento: são só pixels. Para movê-lo, apague e pinte de novo.

## Qual escolher

| | SVG | Canvas |
| --- | --- | --- |
| Ampliar | Sempre nítido | Borra |
| Clicar em uma parte | Cada forma é um elemento | Você calcula a posição |
| Muitos objetos | Fica lento com milhares | Aguenta bem |
| Bom para | Ícones, gráficos, mapas | Jogos, efeitos, edição de foto |

Para 3D, o canvas tem os modos WebGL e WebGPU, usados por bibliotecas como o Three.js.

> [!atencao] Quem não vê o desenho
>
> No SVG, use `role="img"` e `aria-label`, ou `aria-hidden="true"` se for enfeite. No canvas, escreva o conteúdo **entre as tags**: é o que o leitor de tela encontra.
