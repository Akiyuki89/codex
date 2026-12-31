> [!definicao]
>
> Um **atlas** é uma textura única que reúne várias imagens, lado a lado. Cada objeto usa as coordenadas UV para mostrar só o pedaço que lhe cabe.

> [!analogia] A cartela de adesivos
>
> Vinte adesivos soltos se perdem na gaveta. Na cartela, você carrega **uma folha** e descola o que quiser. O sol fica na linha 1, coluna 3, e sempre estará lá.

```animacao
cartela-de-adesivos-threejs
```

## Por que juntar

Trocar de material interrompe a placa de vídeo. Dez caixas com dez imagens são dez materiais e dez pedidos. Com um atlas, as dez usam **um** material, e a geometria delas pode ser [juntada](/conceitos/juntar-geometrias) em uma peça só.

```js cena.js
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { cena, camera, renderer } from "./palco.js";

// a cartela: 4 colunas por 4 linhas, desenhada em um canvas
const n = 4;
const tela = document.createElement("canvas");
tela.width = tela.height = 512;
const ctx = tela.getContext("2d");
ctx.textAlign = "center";
ctx.textBaseline = "middle";
ctx.font = "bold 80px sans-serif";
for (let i = 0; i < n * n; i++) {
  const x = (i % n) * 128;
  const y = Math.floor(i / n) * 128;
  ctx.fillStyle = `hsl(${i * 23}, 70%, 45%)`;
  ctx.fillRect(x, y, 128, 128);
  ctx.fillStyle = "white";
  ctx.fillText(String.fromCharCode(65 + i), x + 64, y + 70); // A, B, C...
}
const cartela = new THREE.CanvasTexture(tela);
cartela.colorSpace = THREE.SRGBColorSpace;

// recorta a UV para mostrar só o adesivo i
function comAdesivo(forma, i) {
  const coluna = i % n;
  const linha = n - 1 - Math.floor(i / n); // a UV conta de baixo para cima
  const uv = forma.attributes.uv;
  for (let k = 0; k < uv.count; k++) {
    uv.setXY(k, (uv.getX(k) + coluna) / n, (uv.getY(k) + linha) / n);
  }
  return forma;
}

const caixas = [];
for (let i = 0; i < 16; i++) {
  const caixa = comAdesivo(new THREE.BoxGeometry(0.7, 0.7, 0.7), i);
  caixas.push(caixa.translate((i % n - 1.5) * 0.85, (1.5 - Math.floor(i / n)) * 0.85, 0));
}
cena.add(new THREE.Mesh(mergeGeometries(caixas), new THREE.MeshStandardMaterial({ map: cartela })));

renderer.render(cena, camera);
console.log("caixas:", caixas.length, "| pedidos de desenho:", renderer.info.render.calls);
```

O console mostra:

```text saída
caixas: 16 | pedidos de desenho: 1
```

Aparecem 16 cubos, cada um com uma letra e uma cor, desenhados de uma vez.

## O vizinho que vaza

De longe, a letra A ganha um fio da cor do B. A placa mistura pixels vizinhos, e nas cópias menores ([mipmaps](/conceitos/filtros-e-mipmaps)) os quadros se encostam cada vez mais. Três cuidados:

1. **Folga**: repita a cor da borda por alguns pixels em volta de cada desenho.
2. **Encolher a UV**: use de 1% a 99% do quadro, e não de 0 a 100%.
3. **Tamanhos em potência de dois**: quadros de 128 ou 256 continuam alinhados nas cópias menores.

## Animação quadro a quadro

Um desenho animado também cabe em uma cartela. Aqui a peça é uma, e quem anda é a janela sobre a folha:

```js animado.js
import * as THREE from "three";
import { cena, aCadaQuadro } from "./palco.js";

const quadros = 8;
const tela = document.createElement("canvas");
tela.width = 128 * quadros;
tela.height = 128;
const ctx = tela.getContext("2d");
for (let i = 0; i < quadros; i++) {
  ctx.fillStyle = "#1e3a8a";
  ctx.fillRect(i * 128, 0, 128, 128);
  ctx.fillStyle = "gold";
  const altura = Math.sin((i / quadros) * Math.PI) * 70; // bola pulando
  ctx.beginPath();
  ctx.arc(i * 128 + 64, 104 - altura, 20, 0, Math.PI * 2);
  ctx.fill();
}

const folha = new THREE.CanvasTexture(tela);
folha.colorSpace = THREE.SRGBColorSpace;
folha.repeat.x = 1 / quadros; // mostra um oitavo da largura

cena.add(new THREE.Mesh(
  new THREE.PlaneGeometry(2, 2),
  new THREE.MeshBasicMaterial({ map: folha }),
));

aCadaQuadro((segundos) => {
  folha.offset.x = Math.floor((segundos * 12) % quadros) / quadros; // 12 por segundo
});
```

Aparece uma bola amarela pulando em um quadro azul. O `Math.floor` faz a janela **saltar** de um quadro para o outro. Sem ele, a folha deslizaria.

## O que não combina com atlas

| Situação | Por quê |
| --- | --- |
| Textura que se repete, como piso | O `repeat` repetiria a cartela inteira |
| Imagens de tamanhos muito diferentes | Sobra espaço vazio pago em memória |
| Só uma imagem visível por vez | Você carrega todas para ver uma |

Para imagens do **mesmo tamanho** que se repetem, existe a `DataArrayTexture`: uma pilha de folhas, em que cada uma pode ter `repeat` sem vazar para a vizinha. Ela pede um shader próprio.

> [!nao] Mudar o `offset` de uma textura usada por várias peças
>
> Todas mudam juntas, porque a textura é uma só. Para quadros independentes, mude a UV de cada geometria, como no primeiro exemplo, ou use `textura.clone()`, que divide a mesma imagem.

> [!atencao] Deixe a ferramenta montar
>
> Programas de empacotar sprites juntam os arquivos e escrevem um JSON com a posição de cada um. Para modelos, o glTF Transform faz isso com o comando `palette`, que reúne cores chapadas em uma imagem pequena.
