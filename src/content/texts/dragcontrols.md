> [!definicao]
>
> O `DragControls` deixa **pegar** um objeto com o ponteiro e levá-lo pela tela. Você entrega uma lista de objetos, e ele cuida do clique, do dedo e do movimento.

> [!analogia] O ímã da geladeira
>
> Você põe o dedo no ímã e **desliza**. Ele vai junto, sempre colado na porta. Nunca vem na sua direção nem entra na geladeira: existe uma superfície, e o movimento acontece **nela**.

```animacao
ima-da-geladeira-threejs
```

## Peças de tabuleiro

```js cena.js
import * as THREE from "three";
import { DragControls } from "three/addons/controls/DragControls.js";
import { cena, camera, renderer, controles } from "./palco.js";

const tabuleiro = new THREE.Mesh(
  new THREE.BoxGeometry(6, 0.1, 6),
  new THREE.MeshStandardMaterial({ color: "burlywood" }),
);
tabuleiro.position.y = -0.05;
cena.add(tabuleiro, new THREE.GridHelper(6, 6, "saddlebrown", "saddlebrown"));

const pecas = ["tomato", "royalblue", "gold"].map((color, i) => {
  const peca = new THREE.Mesh(
    new THREE.CylinderGeometry(0.35, 0.35, 0.3, 32),
    new THREE.MeshStandardMaterial({ color }),
  );
  peca.position.set(i * 2 - 1.5, 0.15, 0.5);
  cena.add(peca);
  return peca;
});

const arraste = new DragControls(pecas, camera, renderer.domElement);
const dentro = (v) => THREE.MathUtils.clamp(v, -2.5, 2.5);

arraste.addEventListener("dragstart", (evento) => {
  controles.enabled = false;                     // a câmera espera
  evento.object.material.emissive.set("#333333"); // acende um pouco
});
arraste.addEventListener("drag", (evento) => {
  const { position } = evento.object;
  position.set(dentro(position.x), 0.5, dentro(position.z)); // erguida, dentro do tabuleiro
});
arraste.addEventListener("dragend", (evento) => {
  controles.enabled = true;
  const { position, material } = evento.object;
  material.emissive.set("black");
  position.set(Math.floor(position.x) + 0.5, 0.15, Math.floor(position.z) + 0.5); // casa mais perto
});
```

As três peças podem ser levadas pelo tabuleiro. Ao soltar, cada uma se encaixa no centro da casa mais próxima.

## Em que superfície ela anda

O mouse tem duas direções, e o espaço tem três. O `DragControls` resolve movendo a peça em um plano **de frente para a câmera**, na distância em que ela estava. De lado, a peça sobe e desce. De cima, ela anda pelo chão.

No exemplo, a altura é corrigida a cada movimento. Com a câmera inclinada, isso deixa a peça um pouco **fora do ponteiro**. Quando isso incomodar, faça a conta direto no chão:

```js trecho
const raio = new THREE.Raycaster();
const chao = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0); // plano da altura zero
const ponto = new THREE.Vector3();
renderer.domElement.addEventListener("pointermove", (evento) => {
  raio.setFromCamera(new THREE.Vector2(
    (evento.clientX / innerWidth) * 2 - 1,
    -(evento.clientY / innerHeight) * 2 + 1,
  ), camera);
  if (raio.ray.intersectPlane(chao, ponto)) cubo.position.copy(ponto);
});
```

O raio sai da câmera, passa pelo ponteiro e encontra o chão. A peça fica exatamente embaixo do dedo.

## Encaixar na casa

O arredondamento do `dragend` é uma conta curta, que vale entender:

```js casas.js
const casa = (v) => Math.floor(v) + 0.5;
for (const solta of [0.1, 0.9, 1.2, -0.3]) {
  console.log(`soltou em ${solta}`.padEnd(16), "-> fica em", casa(solta));
}
```

```bash
node casas.js
```

```text saída
soltou em 0.1    -> fica em 0.5
soltou em 0.9    -> fica em 0.5
soltou em 1.2    -> fica em 1.5
soltou em -0.3   -> fica em -0.5
```

As linhas da grade estão nos números inteiros, e o meio de cada casa, no meio do caminho entre eles.

## Os eventos

| Evento | Quando | Bom para |
| --- | --- | --- |
| `hoveron` e `hoveroff` | O ponteiro entrou ou saiu | Mudar o cursor, destacar |
| `dragstart` | Pegou | Guardar o lugar de origem |
| `drag` | Moveu | Limitar e corrigir |
| `dragend` | Soltou | Encaixar, validar, salvar |

Com a origem guardada, uma jogada proibida volta para o lugar: `position.copy(origem)`.

## Um conjunto de cada vez

Se a peça é um grupo, como uma cadeira de um modelo, o clique pega só o **encosto**. Ligue `arraste.transformGroup = true` e passe uma lista com **um** grupo: ele se move inteiro.

Com muitos móveis, é mais claro fazer a própria versão com o raio e subir pelos pais até achar o móvel, como em [passar o mouse e clicar](/conceitos/passar-o-mouse-e-clicar-no-3d).

> [!nao] A câmera gira enquanto a peça anda
>
> Os dois controles ouvem o mesmo mouse. Desligue o OrbitControls no `dragstart` e religue no `dragend`.

> [!atencao] Arrastar não pode ser o único jeito
>
> Quem usa teclado, ou tem dificuldade nas mãos, não arrasta. Ofereça também "clique na peça, clique no destino". Fica acessível e, no celular, mais confortável para todo mundo.
