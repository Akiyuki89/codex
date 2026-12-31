> [!definicao]
>
> Em **terceira pessoa**, você vê o personagem **de fora**, por uma câmera que o segue de trás. São três peças que conversam: a **câmera** que gira com o mouse, o **corpo** que anda para onde ela olha, e a **animação** que combina com a velocidade.

> [!analogia] O cinegrafista da maratona
>
> Ele vai na moto, atrás do corredor. Quer mostrar o lado? A moto **dá a volta**, e o corredor nem percebe. O corredor vira a esquina? A moto demora um segundo e vai atrás. Passou por um túnel estreito? Ela **cola** nas costas dele.

```animacao
cinegrafista-da-maratona-threejs
```

## O robô que passeia

```js cena.js
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { cena, camera, controles, renderer, aCadaQuadro } from "./palco.js";

const { scene: robo, animations } = await new GLTFLoader().loadAsync("/robo.glb");
robo.scale.setScalar(0.4);
const muro = new THREE.Mesh(new THREE.BoxGeometry(6, 3, 0.4), new THREE.MeshStandardMaterial({ color: "firebrick" }));
muro.position.set(0, 1.5, -4);
cena.add(robo, muro, new THREE.HemisphereLight("white", "dimgray", 2), new THREE.GridHelper(40, 40, "gray", "dimgray"));

const mixer = new THREE.AnimationMixer(robo);
const acao = (nome) => mixer.clipAction(THREE.AnimationClip.findByName(animations, nome));
const acoes = { parado: acao("Idle"), andar: acao("Walking"), correr: acao("Running") };
let atual = acoes.parado.play();
function tocar(nome) {
  if (acoes[nome] === atual) return;
  acoes[nome].reset().fadeIn(0.2).play();
  atual.fadeOut(0.2);
  atual = acoes[nome];
}

const teclas = new Set();
addEventListener("keydown", (e) => teclas.add(e.code));
addEventListener("keyup", (e) => teclas.delete(e.code));
addEventListener("blur", () => teclas.clear());
const eixo = (menos, mais) => Number(teclas.has(mais)) - Number(teclas.has(menos));

controles.enabled = false;                 // a câmera agora é nossa
const olhar = { lado: 0, altura: 0.35 };   // radianos em volta do robô
renderer.domElement.addEventListener("pointermove", (e) => {
  if (e.buttons === 0) return;
  olhar.lado -= e.movementX * 0.005;
  olhar.altura = THREE.MathUtils.clamp(olhar.altura + e.movementY * 0.005, 0.05, 1.3);
});

const CIMA = new THREE.Vector3(0, 1, 0);
const rumo = new THREE.Vector3(), alvo = new THREE.Vector3(), giro = new THREE.Quaternion();
const raio = new THREE.Raycaster();
let velocidade = 0;

aCadaQuadro((segundos, delta) => {
  // 1. a tecla, vista pela câmera
  rumo.set(eixo("KeyA", "KeyD"), 0, eixo("KeyW", "KeyS")).normalize().applyAxisAngle(CIMA, olhar.lado);
  const querendo = rumo.lengthSq() > 0;
  const meta = querendo ? (teclas.has("ShiftLeft") ? 5 : 2) : 0;
  velocidade = THREE.MathUtils.damp(velocidade, meta, 8, delta);

  // 2. o corpo vira pelo caminho curto e anda para onde olha
  if (querendo) {
    giro.setFromAxisAngle(CIMA, Math.atan2(rumo.x, rumo.z));
    robo.quaternion.rotateTowards(giro, 8 * delta);
    robo.translateZ(velocidade * delta);
  }
  tocar(velocidade < 0.3 ? "parado" : velocidade < 3 ? "andar" : "correr");
  mixer.update(delta);

  // 3. a câmera, em volta, atrás e com o muro no caminho
  alvo.copy(robo.position).y += 1.5;
  rumo.setFromSphericalCoords(1, Math.PI / 2 - olhar.altura, olhar.lado); // do robô para a câmera
  raio.set(alvo, rumo);
  raio.far = 5;
  const parede = raio.intersectObject(muro)[0];
  camera.position.copy(alvo).addScaledVector(rumo, parede ? parede.distance - 0.2 : 5);
  camera.lookAt(alvo);
});
```

Ande com `W`, `A`, `S` e `D`, corra com o Shift e arraste o mouse para girar a câmera. O robô vira o corpo antes de seguir, e as pernas trocam de ritmo sem pulo.

## A tecla, vista pela câmera

No teclado, `W` é "para cima". No mundo, "para cima" depende de **onde a câmera está**. Se ela olha para o leste, `W` é leste.

O `applyAxisAngle(CIMA, olhar.lado)` faz essa tradução: gira a seta da tecla pelo mesmo ângulo que a câmera girou. Sem ele, a pessoa dá meia-volta com o mouse e os comandos ficam trocados.

**Da tecla ao passo**

```fluxo
W -> seta (0, 0, -1) -> gira com a câmera -> direção no mundo -> o corpo vira e anda
```

## A câmera e a parede

Quando o robô encosta as costas no muro, a câmera ficaria **do outro lado**, vendo tijolo. O raio sai do robô para trás. Se acha algo antes dos 5 metros, a câmera para ali, um pouco antes.

A volta pode ser macia, com `damp` na distância. A ida deve ser **na hora**: um quadro dentro da parede já se nota.

## O que combina com o quê

| Velocidade | Animação | Detalhe |
| --- | --- | --- |
| Perto de 0 | Parado | Respira |
| Até 3 | Andar | Passo casa com a velocidade |
| Acima | Correr | Câmera um pouco mais longe |

Se os pés patinam, ajuste o `timeScale` da ação. A conta está em [controlar ações](/conceitos/controlar-acoes-de-animacao).

## Paredes para o robô

Aqui ele atravessa o muro, e só a câmera respeita. Some o corpo de um [controlador de personagem](/conceitos/personagem-que-anda-e-pula) ou uma [octree](/conceitos/octree-e-bvh). O robô vira um **desenho** que copia o lugar da cápsula.

> [!nao] O personagem gira pelo lado comprido
>
> Interpolar o ângulo como número leva de 350 a 10 graus passando por 180. O `rotateTowards` trabalha com quaternions e vai pelos 20 graus que faltam.

> [!atencao] Mire no ombro, e não no pé
>
> A câmera que olha para a origem do modelo olha para o chão, e metade da tela é piso. Um alvo na altura do peito, um pouco para o lado, deixa livre o meio da tela, para onde se mira.
