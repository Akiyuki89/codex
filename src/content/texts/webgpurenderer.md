> [!definicao]
>
> O **`WebGPURenderer`** é o renderizador novo do Three.js. Apesar do nome, ele fala **duas línguas**: WebGPU, quando o navegador tem, e WebGL 2, quando não tem. Geometrias, luzes, câmera e materiais comuns são os mesmos.

> [!analogia] A lâmpada de LED
>
> Você troca a lâmpada antiga por uma de LED. O **bocal é o mesmo**, o interruptor também, e a sala não mudou de lugar. Por dentro, outra tecnologia. E há um detalhe de comportamento: alguns modelos levam um instante para acender. Quem não sabe, acha que queimou.

```animacao
lampada-de-led-threejs
```

## O palco novo

Os artigos anteriores usam um arquivo `palco.js`, com cena, câmera, luz e controles. Esta é a versão dele para o renderizador novo. **Guarde**: todos os artigos de TSL desta trilha usam o `palco-gpu.js`.

```js palco-gpu.js
import * as THREE from "three/webgpu"; // o mesmo THREE, com o renderizador novo
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

export const cena = new THREE.Scene();
cena.background = new THREE.Color("#1a1d29");

export const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 100);
camera.position.set(3, 2, 5);

export const renderer = new THREE.WebGPURenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
document.body.append(renderer.domElement);
await renderer.init(); // espera a placa responder

export const sol = new THREE.DirectionalLight("white", 3);
sol.position.set(3, 5, 4);
cena.add(sol, new THREE.AmbientLight("white", 0.6));

export const controles = new OrbitControls(camera, renderer.domElement);

addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

let tarefa = () => {};
export function aCadaQuadro(funcao) {
  tarefa = funcao;
}

const relogio = new THREE.Timer();
relogio.connect(document);

renderer.setAnimationLoop(() => {
  relogio.update();
  tarefa(relogio.getElapsed(), relogio.getDelta());
  if (controles.enabled) controles.update();
  renderer.render(cena, camera);
});
```

## Uma cena para testar

```js cena.js
import * as THREE from "three/webgpu";
import { renderer, cena, camera, aCadaQuadro } from "./palco-gpu.js";

const no = new THREE.Mesh(
  new THREE.TorusKnotGeometry(0.9, 0.3, 160, 24),
  new THREE.MeshStandardMaterial({ color: "gold", metalness: 0.4, roughness: 0.3 }),
);
cena.add(no);
camera.position.set(0, 1, 5);
aCadaQuadro((segundos) => { no.rotation.y = segundos * 0.6; });

console.log(renderer.backend.isWebGPUBackend ? "desenhando com WebGPU" : "desenhando com WebGL 2");
```

Em um navegador com WebGPU, o console mostra:

```text console
desenhando com WebGPU
```

O nó dourado gira como girava antes. O mesmo arquivo, em um navegador sem WebGPU, escreve:

```text console
desenhando com WebGL 2
```

## As três mudanças

| Antes | Agora |
| --- | --- |
| `import * as THREE from "three"` | `import * as THREE from "three/webgpu"` |
| `new THREE.WebGLRenderer()` | `new THREE.WebGPURenderer()` |
| Usar logo em seguida | `await renderer.init()` antes de usar |

Por que esperar? O WebGL responde na hora. O WebGPU **pede** a placa ao navegador, e a resposta chega um pouco depois. O `setAnimationLoop` espera sozinho. Já `render()`, `compute()` e a leitura de `renderer.backend`, logo após criar, precisam do `init()`.

O `await` solto no arquivo funciona em módulos (`type="module"`). Com Vite, funciona também na versão final.

## Opções úteis

| Opção | Efeito |
| --- | --- |
| `antialias: true` | Bordas lisas |
| `forceWebGL: true` | Usa WebGL 2 mesmo com WebGPU disponível: bom para testar |
| `alpha: false` | Canvas sem transparência |
| `powerPreference: "high-performance"` | Pede a placa forte, em notebook com duas |

## O peso

Medimos com o Vite uma página com um cubo só, comprimida: perto de **130 kB** com o renderizador antigo e **225 kB** com o novo. A diferença são os dois tradutores e a TSL. Em um site com modelos e texturas, isso se dilui. Em uma página que precisa abrir voando, conta.

> [!nao] "THREE.MeshStandardNodeMaterial is not a constructor"
>
> Metade do projeto importou de `three`, e a outra de `three/webgpu`. Os dois dividem o mesmo núcleo, mas as classes de material com nós só existem no segundo. Escolha **um** endereço e use em todo lugar.

> [!atencao] Teste os dois caminhos sempre
>
> Abra o site normal e depois com `forceWebGL: true`. Um endereço como `?webgl=1`, lido no código, deixa qualquer pessoa da equipe conferir o plano B no próprio computador.
