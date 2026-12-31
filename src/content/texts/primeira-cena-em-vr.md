> [!definicao]
>
> Para uma cena do Three.js abrir em VR, bastam três linhas: ligar o `xr` do renderizador, pôr o **`VRButton`** na página, e usar o `setAnimationLoop`. Dali em diante, o aparelho informa onde está a cabeça, e o Three.js desenha **uma imagem para cada olho**.

> [!analogia] O binóculo
>
> O binóculo tem duas lentes, um pouco afastadas. Cada olho recebe uma vista quase igual, e a diferença entre as duas é o que faz a montanha parecer longe e o galho parecer perto. Tape um lado, e a cena fica **chapada**. A VR é esse par de vistas, refeito a cada movimento da cabeça.

```animacao
binoculo-threejs
```

## O palco dos óculos

Este arquivo prepara a cena, a câmera e o botão. Os próximos artigos também o usam:

```js palco-xr.js
import * as THREE from "three";
import { VRButton } from "three/addons/webxr/VRButton.js";

export const cena = new THREE.Scene();
cena.background = new THREE.Color("#b9d3ea");
cena.add(new THREE.HemisphereLight("white", "#8a7a66", 2.5));

const chao = new THREE.Mesh(
  new THREE.CircleGeometry(12, 48).rotateX(-Math.PI / 2),
  new THREE.MeshStandardMaterial({ color: "#8fae6b" }),
);
export const grade = new THREE.GridHelper(20, 20, "#5d7a45", "#7c9a5e");
grade.position.y = 0.005;
cena.add(chao, grade);

export const camera = new THREE.PerspectiveCamera(70, innerWidth / innerHeight, 0.05, 100);
camera.position.set(0, 1.6, 0); // só vale fora dos óculos

export const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.xr.enabled = true;
document.body.append(renderer.domElement, VRButton.createButton(renderer));

let tarefa = () => {};
export function aCadaQuadro(funcao) {
  tarefa = funcao;
}

const relogio = new THREE.Timer();
renderer.setAnimationLoop((tempo, quadro) => {
  relogio.update(tempo);
  tarefa(relogio.getDelta(), quadro);
  renderer.render(cena, camera);
});
```

As linhas da VR são estas: `renderer.xr.enabled = true`, o `VRButton` e o `setAnimationLoop`. O resto é uma cena comum.

O `requestAnimationFrame` segue o monitor, e **para** quando a sessão abre. O `setAnimationLoop` troca de relógio sozinho.

## Uma mesa na altura certa

```js cena.js
import "./emulador.js";
import * as THREE from "three";
import { cena, renderer } from "./palco-xr.js";

const madeira = new THREE.MeshStandardMaterial({ color: "#8a5a34" });
const tampo = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.04, 0.6), madeira);
tampo.position.set(0, 0.75, -1); // 75 cm do chão, um metro à frente
cena.add(tampo);
for (const [x, z] of [[-0.55, -0.75], [0.55, -0.75], [-0.55, -1.25], [0.55, -1.25]]) {
  const perna = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.75, 0.05), madeira);
  perna.position.set(x, 0.375, z);
  cena.add(perna);
}

const cores = ["tomato", "gold", "royalblue"];
cores.forEach((cor, i) => {
  const caneca = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.035, 0.1, 32), new THREE.MeshStandardMaterial({ color: cor }));
  caneca.position.set((i - 1) * 0.3, 0.82, -0.9);
  cena.add(caneca);
});

renderer.xr.addEventListener("sessionstart", () => {
  setTimeout(() => {
    const [esquerdo, direito] = renderer.xr.getCamera().cameras;
    console.log("altura dos olhos:", esquerdo.position.y.toFixed(2), "m");
    console.log("distância entre os olhos:", (esquerdo.position.distanceTo(direito.position) * 1000).toFixed(0), "mm");
  }, 500);
});
```

Clique em **ENTER VR**:

```text console
altura dos olhos: 1.60 m
distância entre os olhos: 63 mm
```

As duas câmeras ficam afastadas como os olhos de uma pessoa. O Three.js cria e posiciona as duas; você nunca mexe nelas.

Uma caneca tem 10 **centímetros**, e por isso `0.1`. Em uma tela comum, ninguém nota se a caneca tem um metro. Em VR, a pessoa dá um passo para trás.

## O chão

O Three.js pede ao aparelho o espaço `local-floor`: o zero fica **no chão da sala** da pessoa. Quem é alto vê de mais alto, e quem está sentado vê de mais baixo, sem você fazer nada.

| Espaço | Onde fica o zero | Uso |
| --- | --- | --- |
| `local-floor` | No chão, onde a pessoa estava | O padrão, em pé ou sentado |
| `local` | Na altura da cabeça, no início | Cena sentada, AR no celular |
| `bounded-floor` | No chão, com a área livre marcada | Andar pela sala |

A troca é feita antes de abrir a sessão, com `renderer.xr.setReferenceSpaceType("local")`.

Por causa disso, a posição da sua câmera **é ignorada** dentro da sessão. O `camera.position` só vale para quem vê a página sem óculos.

## Onde colocar as coisas

| Coisa | Distância e altura |
| --- | --- |
| O que se pega com a mão | De 0,4 a 0,7 m, entre a cintura e o peito |
| Texto e painel | De 1 a 2 m, um pouco abaixo dos olhos |
| Cenário | De 3 m para longe |
| Nada, nunca | A menos de 0,3 m do rosto |

Perto demais, os olhos precisam cruzar para focar, e cansa em segundos.

O texto precisa ser **grande**: letras de 2 cm a um metro são o mínimo confortável. Escrever em 3D é o assunto de [Texto 3D](/conceitos/texto-3d) e do [Canvas como textura](/conceitos/canvas-como-textura).

## Entrar e sair

```js trecho
import { renderer } from "./palco.js";

renderer.xr.addEventListener("sessionstart", () => console.log("entrou"));
renderer.xr.addEventListener("sessionend", () => console.log("saiu"));
```

Use os dois para ligar e desligar o que só serve em um dos lados. O `OrbitControls`, por exemplo, não faz sentido lá dentro. E o `renderer.xr.isPresenting` responde, a qualquer hora, se a pessoa está nos óculos.

> [!nao] A pessoa nasce enterrada no chão, ou voando
>
> Houve alguém movendo a cena para "acertar" a altura no monitor. Deixe o chão em `y = 0`, com tudo apoiado nele. No monitor, quem sobe é a câmera, para 1,60.

> [!atencao] Pense em quem tira os óculos
>
> A página continua aberta embaixo. Ela deve mostrar a mesma cena, para girar com o mouse, porque a maioria das visitas nunca vai apertar aquele botão.
