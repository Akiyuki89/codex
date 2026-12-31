> [!definicao]
>
> Adaptar a cena é refazer duas medidas quando o espaço muda: a **proporção da câmera** (largura dividida pela altura) e a **quantidade de pixels** do renderizador.

> [!analogia] A janela do ônibus
>
> Você olha a rua por uma janela larga. O ônibus troca de lugar com outro, de janela alta e estreita. A rua é **a mesma**. O que muda é o recorte. Se alguém espremesse a paisagem larga para caber na janela fina, todos na calçada pareceriam palitos.

```animacao
janela-do-onibus-threejs
```

## A receita

```js cena.js
import * as THREE from "three";

const cena = new THREE.Scene();
cena.background = new THREE.Color("#1a1d29");
cena.add(new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), new THREE.MeshNormalMaterial()));

const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
camera.position.z = 5;

const renderer = new THREE.WebGLRenderer({ antialias: true });
const canvas = renderer.domElement;
canvas.style.cssText = "display:block; width:100vw; height:100vh";
document.body.append(canvas);

function ajustar() {
  const { clientWidth: largura, clientHeight: altura } = canvas;
  if (largura === 0 || altura === 0) return;

  camera.aspect = largura / altura;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(largura, altura, false);
  renderer.render(cena, camera);
  console.log(`${largura} x ${altura}, proporção ${camera.aspect.toFixed(2)}`);
}

new ResizeObserver(ajustar).observe(canvas);
```

Abrindo em uma janela de 640 por 400 e depois mudando para 300 por 600:

```text console
640 x 400, proporção 1.60
300 x 600, proporção 0.50
```

A bola continua redonda nas duas. O observador avisa uma vez ao começar, então não é preciso chamar `ajustar()` à mão.

## Linha por linha

| Linha | Se faltar |
| --- | --- |
| `camera.aspect = …` | A bola vira um ovo |
| `camera.updateProjectionMatrix()` | A linha de cima não tem efeito nenhum |
| `renderer.setSize(…)` | A imagem borra ou fica serrilhada |
| `renderer.render(…)` | O canvas pisca em branco até o próximo quadro |

A câmera guarda a conta da perspectiva já pronta. Mudar `aspect`, `fov`, `near` ou `far` **não refaz a conta**. Quem refaz é `updateProjectionMatrix`.

## Por que `ResizeObserver`

O evento `resize` só avisa quando a **janela** muda. Se um menu lateral abre e a área da cena encolhe, a janela é a mesma, e ele fica calado. O `ResizeObserver` vigia o próprio elemento.

Para uma cena que ocupa a tela inteira, o `resize` do [palco.js](/conceitos/threejs-com-vite) dá conta.

## O celular em pé

O campo de visão da câmera é medido na **vertical**. Em uma tela alta e estreita, a altura visível continua igual, e os lados são cortados:

```js visivel.js
import * as THREE from "three";

for (const [nome, largura, altura] of [["computador", 1600, 900], ["celular", 390, 844]]) {
  const camera = new THREE.PerspectiveCamera(50, largura / altura, 0.1, 100);
  const tamanho = camera.getViewSize(5, new THREE.Vector2());
  console.log(`${nome}: cabem ${tamanho.x.toFixed(1)} de largura e ${tamanho.y.toFixed(1)} de altura`);
}
```

```bash
node visivel.js
```

```text saída
computador: cabem 8.3 de largura e 4.7 de altura
celular: cabem 2.2 de largura e 4.7 de altura
```

`getViewSize` diz quanto da cena cabe a certa distância, aqui 5. Um carro com 4 de comprimento aparece inteiro no computador e **cortado** no celular.

A saída é abrir o ângulo quando a tela é estreita, até caber a largura que você precisa:

```js abrir.js
import * as THREE from "three";

export function caberNaLargura(camera, larguraMinima, distancia, fovNormal) {
  const alturaMinima = larguraMinima / camera.aspect;
  const fovPreciso = THREE.MathUtils.radToDeg(2 * Math.atan(alturaMinima / 2 / distancia));
  camera.fov = Math.max(fovNormal, fovPreciso);
  camera.updateProjectionMatrix();
}

const celular = new THREE.PerspectiveCamera(50, 390 / 844, 0.1, 100);
caberNaLargura(celular, 4, 5, 50);
const { x } = celular.getViewSize(5, new THREE.Vector2());
console.log("ângulo:", celular.fov.toFixed(1), "largura visível:", x.toFixed(1));
```

```bash
node abrir.js
```

```text saída
ângulo: 81.8 largura visível: 4.0
```

Outra opção é afastar a câmera. Ângulos acima de 75 graus deformam as bordas, então o recuo fica mais natural.

> [!nao] Recriar o renderizador a cada mudança
>
> Cada um abre um contexto na placa de vídeo. O navegador permite poucos, cerca de 16 no Chrome, e derruba os mais antigos. Ajuste o que já existe.

> [!atencao] A barra de endereço do celular
>
> Ao rolar, ela some e volta, e `100vh` muda de sentido no meio do caminho. Use `height: 100svh` no CSS para a altura menor, que não mexe. A cena para de dar pulinhos.
