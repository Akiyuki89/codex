> [!definicao]
>
> **WebGL** e **WebGPU** são as interfaces que o navegador oferece para o JavaScript usar a placa de vídeo. A primeira é a tradicional. A segunda é a nova geração. O Three.js sabe falar com as duas.

> [!analogia] O garçom e a comanda
>
> No restaurante antigo, você chama o garçom a cada item: "a água", "agora o arroz", "agora o feijão". Ele anota e confere tudo **de novo a cada vez**. No novo, você entrega a **comanda completa**, já conferida, e a cozinha trabalha direto. O prato é o mesmo.

```animacao
garcom-e-comanda-threejs
```

## Lado a lado

| | WebGL 2 | WebGPU |
| --- | --- | --- |
| Baseada em | OpenGL ES 3.0 | Vulkan, Metal e Direct3D 12 |
| Como recebe ordens | Uma a uma, conferindo sempre | Em pacotes preparados antes |
| Cálculo geral na placa | Só com truques | Sim, com *compute shaders* |
| Linguagem dos shaders | GLSL | WGSL |
| No Three.js | `WebGLRenderer` | `WebGPURenderer` |

**Shader** é um programa pequeno que roda na placa. Você não precisa escrever nenhum agora: os materiais prontos já trazem os deles.

## Onde funciona

Segundo a tabela de compatibilidade da MDN, em dezembro de 2026:

| Navegador | WebGL 2 desde | WebGPU desde |
| --- | --- | --- |
| Chrome e Edge | 56 e 79 | 113, no Linux só com parte das placas |
| Chrome no Android | 58 | 121 |
| Safari, Mac e iPhone | 15 | 26 |
| Firefox no Windows | 51 | 141 |
| Firefox no Mac | 51 | 145, só com chip da Apple |
| Firefox no Linux e no Android | 51 | Ainda não |

Ter a versão certa não garante. A placa ou o driver podem estar bloqueados, então **pergunte ao aparelho**.

## Perguntar em código

```js conferir.js
import WebGL from "three/addons/capabilities/WebGL.js";

const adaptador = await navigator.gpu?.requestAdapter();

console.log("WebGL 2:", WebGL.isWebGL2Available());
console.log("WebGPU:", Boolean(adaptador));

if (!WebGL.isWebGL2Available()) {
  document.body.append(WebGL.getWebGL2ErrorMessage());
}
```

O `?.` cuida do navegador que nem conhece `navigator.gpu`. O adaptador vem `null` quando a API existe e nenhuma placa serve.

## Os dois renderizadores

O mais usado:

```js trecho
import * as THREE from "three";

const renderer = new THREE.WebGLRenderer({ antialias: true });
```

O novo muda o endereço do `import`:

```js novo.js
import * as THREE from "three/webgpu";

const cena = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 100);
camera.position.z = 4;

const cubo = new THREE.Mesh(
  new THREE.BoxGeometry(),
  new THREE.MeshStandardMaterial({ color: "tomato" }),
);
cena.add(cubo, new THREE.HemisphereLight("white", "navy", 3));

const renderer = new THREE.WebGPURenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
document.body.append(renderer.domElement);

renderer.setAnimationLoop((tempo) => {
  cubo.rotation.set(tempo / 2000, tempo / 1000, 0);
  renderer.render(cena, camera);
});
```

Cena, câmera, forma e material são iguais. Se o aparelho não tiver WebGPU, esse mesmo renderizador usa **WebGL 2** por baixo, sem você pedir.

## Qual escolher

```ramos
Qual renderizador?
Estou aprendendo -> WebGLRenderer: quase todo tutorial usa
Projeto com shaders GLSL ou EffectComposer -> WebGLRenderer: o outro não os aceita
Projeto novo, com milhões de partículas -> WebGPURenderer
Quero preparar o futuro -> WebGPURenderer, testando também sem WebGPU
```

A documentação do Three.js diz que o `WebGLRenderer` continua mantido e recomendado para aplicações só de WebGL 2. As grandes novidades vão para o `WebGPURenderer`, que ela ainda chama de experimental.

Esta trilha usa `WebGLRenderer` até o módulo de WebGPU. Quase tudo o que você aprender vale para os dois.

> [!nao] Trocar de renderizador esperando ficar mais rápido
>
> Uma cena com cem objetos roda igual nos dois. O ganho aparece com muito cálculo ou muitos objetos, e às vezes o antigo ainda ganha. Meça na sua cena.

> [!atencao] WebGPU só abre em endereço seguro
>
> A propriedade `navigator.gpu` só existe em páginas com HTTPS ou em `localhost`. Se o teste no celular, pelo endereço da rede local, disser que não há WebGPU, desconfie do `http://` antes do aparelho.
