> [!definicao]
>
> O `CSS3DRenderer` usa as transformações 3D do **CSS** para pôr elementos HTML dentro do espaço da cena, com perspectiva. O elemento continua vivo: o campo aceita texto, o vídeo toca, o link abre.

> [!analogia] O jornal colado na parede
>
> No cenário da peça, a página do jornal está colada na parede do quarto. Quem olha de lado a vê **inclinada**, junto com a parede. E, chegando perto, dá para **ler** a notícia: é um jornal de verdade, e não uma pintura.

```animacao
jornal-na-parede-threejs
```

## Um monitor que funciona

```js cena.js
import * as THREE from "three";
import { CSS3DRenderer, CSS3DObject } from "three/addons/renderers/CSS3DRenderer.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const cena = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 100);
camera.position.set(1.6, 0.6, 3);

// camada de baixo: o HTML
const camadaHTML = new CSS3DRenderer();
camadaHTML.setSize(innerWidth, innerHeight);
document.body.append(camadaHTML.domElement);

// camada de cima: a cena, com fundo transparente
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(innerWidth, innerHeight);
renderer.domElement.style.cssText = "position:absolute;inset:0;pointer-events:none";
document.body.append(renderer.domElement);
document.body.style.background = "#1a1d29";

const pagina = document.createElement("div");
pagina.style.cssText = "width:640px;height:400px;background:white;font:28px sans-serif;padding:24px;box-sizing:border-box";
pagina.innerHTML = `<h1>Olá!</h1><label>Seu nome: <input style="font:inherit"></label>`;

const monitor = new THREE.Group();
const tela = new CSS3DObject(pagina);
tela.scale.setScalar(2 / 640); // 640 pixels viram 2 unidades
monitor.add(tela);

// o buraco: um plano que apaga o canvas e deixa ver o HTML embaixo
const buraco = new THREE.Mesh(
  new THREE.PlaneGeometry(2, 1.25),
  new THREE.MeshBasicMaterial({ color: "black", opacity: 0, blending: THREE.NoBlending }),
);
const moldura = new THREE.Mesh(
  new THREE.BoxGeometry(2.2, 1.45, 0.1),
  new THREE.MeshStandardMaterial({ color: "slategray" }),
);
moldura.position.z = -0.06;
monitor.add(buraco, moldura);

const caneca = new THREE.Mesh(
  new THREE.CylinderGeometry(0.2, 0.18, 0.45, 32),
  new THREE.MeshStandardMaterial({ color: "tomato" }),
);
caneca.position.set(0.7, -0.5, 0.6);
const sol = new THREE.DirectionalLight("white", 3);
sol.position.set(2, 3, 4);
cena.add(monitor, caneca, sol, new THREE.AmbientLight("white", 0.7));

const controles = new OrbitControls(camera, camadaHTML.domElement);
renderer.setAnimationLoop(() => {
  controles.update();
  renderer.render(cena, camera);
  camadaHTML.render(cena, camera);
});
```

Aparece um monitor cinza com uma página dentro. O campo aceita texto, e a caneca vermelha passa **na frente** da tela.

## O truque do buraco

São duas camadas, uma sobre a outra. O HTML nunca entra no canvas. O que a pessoa vê é o canvas **furado**: onde está o plano invisível, os pixels ficam transparentes, e o HTML de baixo aparece.

```ramos
Um ponto da tela
A caneca está na frente do plano -> pixel vermelho, tapa o HTML
O plano é o mais próximo -> pixel transparente, mostra o HTML
Nada ali -> transparente, mostra o fundo da página
```

Por isso a caneca consegue tapar a tela: ela é desenhada na frente do buraco.

## O tamanho

No CSS 3D, um pixel vale uma unidade. Um elemento de 640 pixels teria 640 metros na sua cena. A escala corrige:

```js escala.js
const larguraEmMetros = 2;
for (const pixels of [320, 640, 1280]) {
  console.log(`${pixels} px de largura: escala ${(larguraEmMetros / pixels).toFixed(5)}`);
}
```

```bash
node escala.js
```

```text saída
320 px de largura: escala 0.00625
640 px de largura: escala 0.00313
1280 px de largura: escala 0.00156
```

Mais pixels, com escala menor, dão o mesmo tamanho na cena e letras **mais finas**. Escolha a largura como se fosse a de um celular ou de uma janela.

## Quando usar

| Você quer | Use |
| --- | --- |
| Nome flutuando sobre um objeto | [CSS2DRenderer](/conceitos/css2drenderer) |
| Formulário ou página que se usa ali | `CSS3DRenderer` |
| Vídeo que recebe luz e reflexo | [Vídeo como textura](/conceitos/video-como-textura) |
| Painel com números que mudam | [Canvas como textura](/conceitos/canvas-como-textura) |

O HTML não recebe luz, não faz sombra e não aparece em espelhos. Efeitos como brilho e desfoque também passam direto por ele.

## Páginas dos outros

Um `<iframe>` funciona, com um limite: o site de fora precisa **permitir** ser mostrado dentro do seu. Muitos bloqueiam, e a tela fica em branco. Vídeos de plataformas têm um endereço próprio para isso, o de incorporar.

> [!nao] A câmera para quando o mouse passa na tela
>
> O `iframe` engole o mouse. Deixe `pointer-events: none` nele e ligue só depois que a pessoa clicar em "usar a tela".

> [!atencao] Cuidado com as letras tortas
>
> Em movimento, o texto inclinado perde nitidez. Aproxime a câmera de frente quando a pessoa for ler ou digitar, como em [enquadrar um objeto](/conceitos/enquadrar-objeto).
