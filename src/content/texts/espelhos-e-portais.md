> [!definicao]
>
> Os três são um desenho em uma **textura**, mostrado em uma superfície. A diferença é a câmera. Na **câmera de segurança**, ela fica parada. No **espelho**, é a sua câmera **refletida** pelo plano do vidro. No **portal**, é a sua câmera **levada** para a outra ponta.

> [!analogia] O espelho do provador
>
> Você anda para o lado, e a imagem anda junto. Parece haver uma pessoa atrás do vidro, na **mesma distância** que você, do outro lado. O programa faz exatamente isso: põe uma câmera atrás da parede, no lugar daquela pessoa, e pinta no vidro o que ela vê.

```animacao
espelho-do-provador-threejs
```

## Um espelho e um monitor

```js cena.js
import * as THREE from "three";
import { Reflector } from "three/addons/objects/Reflector.js";
import { cena, camera, renderer, controles, aCadaQuadro } from "./palco.js";

const boneco = new THREE.Group();
const corpo = new THREE.Mesh(new THREE.CapsuleGeometry(0.35, 0.8, 8, 24), new THREE.MeshStandardMaterial({ color: "tomato" }));
const nariz = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.35, 16).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: "gold" }));
nariz.position.set(0, 0.45, 0.45);
boneco.add(corpo, nariz);
boneco.position.set(-0.2, -0.05, 0);
const chao = new THREE.Mesh(new THREE.PlaneGeometry(9, 7).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#6d7f63" }));
chao.position.y = -0.8;
cena.add(boneco, chao);

// o espelho pronto
const espelho = new Reflector(new THREE.PlaneGeometry(2.8, 2.4), { textureWidth: 1024, textureHeight: 1024, multisample: 4, color: "#a8a8a8" });
espelho.position.set(-0.9, 0.35, -1.6);
espelho.rotation.y = 0.35;
cena.add(espelho);

// a câmera de segurança, lá do alto
const vigia = new THREE.PerspectiveCamera(60, 4 / 3, 0.1, 20);
vigia.position.set(1.4, 1.9, 1.4);
vigia.lookAt(boneco.position);
const imagem = new THREE.WebGLRenderTarget(320, 240);
const monitor = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.12), new THREE.MeshBasicMaterial({ map: imagem.texture }));
monitor.position.set(1.7, 0.6, -0.8);
monitor.rotation.y = -0.3;
cena.add(monitor);
camera.position.set(0.8, 1, 4.6);
controles.target.set(0.3, 0.2, 0);

aCadaQuadro((segundos) => {
  boneco.rotation.y = segundos * 0.8;
  monitor.visible = false; // o monitor não filma a si mesmo
  renderer.setRenderTarget(imagem);
  renderer.render(cena, vigia);
  renderer.setRenderTarget(null);
  monitor.visible = true;
});
```

Um boneco vermelho de nariz amarelo gira. O espelho mostra o lado que você **não** vê, e o monitor da direita, a mesma cena filmada do alto. Mexa a câmera: o espelho acompanha, e o monitor não.

## Por que o espelho acompanha

O `Reflector` faz quatro coisas antes de cada desenho:

**Dentro do Reflector**

```fluxo
Pegar a sua câmera -> onde está e para onde olha
Refletir -> o mesmo lugar, do outro lado do vidro
Cortar -> ignorar o que está atrás do espelho
Desenhar -> em uma textura, colada no vidro
```

O corte importa: entre a câmera refletida e o vidro existe a **parede**, que taparia tudo.

## Um portal

Leve a câmera em vez de refletir. A distância até a porta de entrada vira a mesma distância até a porta de saída:

```js portal.js
import * as THREE from "three";
import { cena, camera, renderer, aCadaQuadro } from "./palco.js";

const outroMundo = new THREE.Scene();
outroMundo.background = new THREE.Color("salmon");
for (let i = 0; i < 60; i++) {
  const pedra = new THREE.Mesh(new THREE.IcosahedronGeometry(0.3), new THREE.MeshNormalMaterial({ flatShading: true }));
  pedra.position.set((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 5, -1.5 - Math.random() * 6);
  outroMundo.add(pedra);
}

const visao = new THREE.WebGLRenderTarget(1, 1, { samples: 4 });
const tamanho = new THREE.Vector2();
const porta = new THREE.Mesh(new THREE.CircleGeometry(1.1, 64), new THREE.ShaderMaterial({
  uniforms: { visao: { value: visao.texture }, tela: { value: tamanho } },
  vertexShader: "void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
  fragmentShader: `
    uniform sampler2D visao; uniform vec2 tela;
    void main() {
      gl_FragColor = texture2D(visao, gl_FragCoord.xy / tela); // o mesmo lugar da tela
      #include <colorspace_fragment>
    }`,
}));
const aro = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.07, 16, 80), new THREE.MeshStandardMaterial({ color: "gold" }));
cena.add(porta, aro);
camera.position.set(1, 0.4, 3.6);

aCadaQuadro(() => {
  renderer.getDrawingBufferSize(tamanho);
  if (visao.width !== tamanho.x || visao.height !== tamanho.y) visao.setSize(tamanho.x, tamanho.y);
  renderer.setRenderTarget(visao);
  renderer.render(outroMundo, camera); // a mesma câmera, no outro mundo
  renderer.setRenderTarget(null);
});
```

Um aro dourado com outro mundo dentro, cor de salmão e cheio de pedras. Gire em volta: as pedras mudam de posição como em uma **janela**, e não como em um quadro.

O segredo está em uma linha: o desenho é lido pelo lugar **na tela** (`gl_FragCoord`), e não pelo endereço do círculo. As duas pontas aqui estão na mesma posição. Para portas em lugares diferentes, mova a câmera: `entrada.matrixWorld` invertida, vezes `saida.matrixWorld`.

## Com WebGPURenderer

```js trecho
import * as THREE from "three/webgpu";
import { pass, reflector, screenUV } from "three/tsl";

const reflexo = reflector({ resolutionScale: 0.5 }); // espelho no chão
reflexo.target.rotateX(-Math.PI / 2);
cena.add(reflexo.target);
const chao = new THREE.MeshStandardNodeMaterial({ colorNode: reflexo });

const outroMundo = new THREE.Scene();
const janela = new THREE.MeshBasicNodeMaterial();
janela.colorNode = pass(outroMundo, camera).context({ getUV: () => screenUV }); // portal
```

| Quero | WebGL | WebGPU |
| --- | --- | --- |
| Espelho plano | `Reflector` | `reflector()` |
| Portal | Alvo e `gl_FragCoord` | `pass` com `screenUV` |
| Esfera espelhada | `CubeCamera` | `CubeCamera` |

> [!nao] Espelho diante de espelho trava a página
>
> Cada um tenta desenhar o outro, sem fim. O Three.js corta depois de um nível, e o espelho de dentro aparece vazio. Dois já custam caro: evite que se vejam.

> [!atencao] Desligue o que ninguém vê
>
> Um espelho atrás da câmera não se desenha: o `Reflector` confere sozinho. O seu alvo manual, não. Antes de desenhar o monitor, pergunte se ele está na tela, com o `intersectsObject` de um `Frustum`.
