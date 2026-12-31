> [!definicao]
>
> Uma **cola** para ter aberta ao lado do editor. Cada bloco foi executado no Three.js r188. A explicação de cada parte está no artigo indicado.

> [!analogia] Colinha da tabuada
>
> Ela não ensina a multiplicar. Serve para quem **já sabe**, e só esqueceu quanto é sete vezes oito.

## O esqueleto

```js cena.js
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const cena = new THREE.Scene();
cena.background = new THREE.Color("#1a1d29");

const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 100);
camera.position.set(3, 2, 5);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
document.body.append(renderer.domElement);

const sol = new THREE.DirectionalLight("white", 3);
sol.position.set(3, 5, 4);
cena.add(sol, new THREE.HemisphereLight("white", "#556", 1));

const cubo = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial({ color: "tomato" }));
cena.add(cubo);

const controles = new OrbitControls(camera, renderer.domElement);
controles.enableDamping = true;

addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

const relogio = new THREE.Timer();
relogio.connect(document);
renderer.setAnimationLoop((tempo) => {
  relogio.update(tempo);
  cubo.rotation.y += relogio.getDelta();
  controles.update();
  renderer.render(cena, camera);
});
```

## Formas

| Forma | Parâmetros principais |
| --- | --- |
| `BoxGeometry(1, 1, 1)` | Largura, altura, fundo |
| `SphereGeometry(1, 32, 16)` | Raio, fatias, andares |
| `CylinderGeometry(1, 1, 2, 32)` | Raio de cima, raio de baixo, altura, lados |
| `ConeGeometry(1, 2, 32)` | Raio, altura, lados |
| `PlaneGeometry(1, 1)` | Largura, altura. Nasce em pé |
| `CircleGeometry(1, 32)` | Raio, lados |
| `TorusGeometry(1, 0.3, 16, 64)` | Raio, grossura, lados do tubo, voltas |
| `CapsuleGeometry(0.5, 1, 8, 16)` | Raio, altura do meio |
| `TubeGeometry(curva, 64, 0.1)` | Curva, divisões, raio |
| `ExtrudeGeometry(contorno, { depth: 1 })` | Um desenho com espessura |

## Posição, giro e tamanho

```js trecho
import * as THREE from "three";
import { cena } from "./palco.js";

const objeto = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshNormalMaterial());
objeto.position.set(1, 0, -2);
objeto.rotation.y = THREE.MathUtils.degToRad(45);
objeto.scale.setScalar(1.5);
objeto.lookAt(0, 1, 0);
objeto.translateZ(0.5);          // anda para a frente dele
objeto.name = "caixa";
objeto.userData.preco = 90;
cena.add(objeto);

const achado = cena.getObjectByName("caixa");
const noMundo = achado.getWorldPosition(new THREE.Vector3());
const caixa = new THREE.Box3().setFromObject(achado);
const tamanho = caixa.getSize(new THREE.Vector3());
```

| Quero | Uso |
| --- | --- |
| Trocar de pai sem sair do lugar | `novoPai.attach(objeto)` |
| Tirar da cena | `objeto.removeFromParent()` |
| Esconder | `objeto.visible = false` |
| Passar por todos | `raiz.traverse((o) => { ... })` |
| Copiar | `objeto.clone()`; com ossos, `SkeletonUtils.clone` |

## Vetores e contas

```js trecho
import * as THREE from "three";

const a = new THREE.Vector3(1, 0, 0);
const b = new THREE.Vector3(0, 2, 0);
const direcao = b.clone().sub(a).normalize();   // de a até b
const distancia = a.distanceTo(b);
const meio = a.clone().lerp(b, 0.5);
const parecidos = a.dot(b);                      // 1 mesma direção, 0 de lado, -1 oposta
const perpendicular = a.clone().cross(b);
const presa = THREE.MathUtils.clamp(distancia, 0, 2);
const faixa = THREE.MathUtils.mapLinear(5, 0, 10, -1, 1);
const suave = THREE.MathUtils.damp(0, 10, 4, 0.016);  // atual, alvo, pressa, delta
```

`add`, `sub`, `normalize` e companhia **mudam o próprio vetor**. Use `clone()` antes, se ainda precisar do original.

## Câmera

```js trecho
import * as THREE from "three";
import { camera, controles } from "./palco.js";

camera.fov = 35;
camera.near = 0.1;
camera.far = 200;
camera.updateProjectionMatrix();                 // sempre depois de mudar estes
controles.target.set(0, 1, 0);                   // com controles, é o alvo que manda
const plana = new THREE.OrthographicCamera(-4, 4, 2.5, -2.5, 0.1, 100);
```

## Clique

```js trecho
import * as THREE from "three";
import { cena, camera, renderer } from "./palco.js";

const raio = new THREE.Raycaster();
const mouse = new THREE.Vector2();
renderer.domElement.addEventListener("click", (evento) => {
  const area = renderer.domElement.getBoundingClientRect();
  mouse.x = ((evento.clientX - area.left) / area.width) * 2 - 1;
  mouse.y = 1 - ((evento.clientY - area.top) / area.height) * 2;
  raio.setFromCamera(mouse, camera);
  const [toque] = raio.intersectObjects(cena.children, true);
  if (toque) console.log(toque.object.name, toque.point, toque.distance);
});
```

## Modelo e animação

```js modelo.js
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { cena, camera, controles, aCadaQuadro } from "./palco.js";

const { scene: modelo, animations } = await new GLTFLoader().loadAsync("/robo.glb");
cena.add(modelo);

const mixer = new THREE.AnimationMixer(modelo);
mixer.clipAction(THREE.AnimationClip.findByName(animations, "Wave")).play();
aCadaQuadro((segundos, delta) => mixer.update(delta));

const caixa = new THREE.Box3().setFromObject(modelo);        // enquadrar
const centro = caixa.getCenter(new THREE.Vector3());
const raio = caixa.getSize(new THREE.Vector3()).length() / 2;
const longe = raio / Math.sin(THREE.MathUtils.degToRad(camera.fov / 2));
camera.position.copy(centro).add(new THREE.Vector3(0.4, 0.2, 1).normalize().multiplyScalar(longe));
controles.target.copy(centro);
```

## Limpar

```js trecho
import { cena, renderer } from "./palco.js";

cena.traverse((objeto) => {
  objeto.geometry?.dispose();
  for (const material of [objeto.material ?? []].flat()) {
    for (const valor of Object.values(material)) if (valor?.isTexture) valor.dispose();
    material.dispose();
  }
});
renderer.setAnimationLoop(null);
renderer.dispose();
```

> [!nao] Colei e deu "Failed to resolve module specifier"
>
> Falta o `npm install three` com um empacotador como o Vite, ou o [mapa de imports](/conceitos/threejs-com-import-map) no HTML. O navegador sozinho não sabe onde está `"three"`.
