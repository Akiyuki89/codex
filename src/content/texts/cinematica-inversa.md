> [!definicao]
>
> Na **cinemática direta**, você gira cada osso, e a mão cai onde cair. Na **inversa** (*inverse kinematics*, ou IK), você escolhe o ponto da mão, e a conta acha os ângulos dos ossos que chegam até ele.

> [!analogia] A luminária de mesa
>
> Você pega a **ponta**, com a lâmpada, e leva para cima do livro. As duas hastes se ajeitam sozinhas. Ninguém pensa "vou dobrar a primeira haste 40 graus e a segunda 65". A mão decide o **fim**, e o meio obedece.

```animacao
luminaria-de-mesa-threejs
```

## Um braço que segue a bolinha

```js cena.js
import * as THREE from "three";
import { CCDIKSolver } from "three/addons/animation/CCDIKSolver.js";
import { cena, camera, controles, aCadaQuadro } from "./palco.js";

// um braço: base, dois segmentos e a ponta
const trecho = 1.4;
const forma = new THREE.CylinderGeometry(0.12, 0.2, trecho * 2, 24, 30).translate(0, trecho, 0);
const indices = [];
const pesos = [];
for (let i = 0; i < forma.attributes.position.count; i++) {
  const y = forma.attributes.position.getY(i);
  const segundo = THREE.MathUtils.smoothstep(y, trecho - 0.25, trecho + 0.25);
  indices.push(0, 1, 0, 0);
  pesos.push(1 - segundo, segundo, 0, 0);
}
forma.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(indices, 4));
forma.setAttribute("skinWeight", new THREE.Float32BufferAttribute(pesos, 4));

const ombro = new THREE.Bone();
const cotovelo = new THREE.Bone();
const mao = new THREE.Bone();
const alvo = new THREE.Bone(); // o alvo também precisa ser um osso do esqueleto
cotovelo.position.y = trecho;
mao.position.y = trecho;
ombro.add(cotovelo);
cotovelo.add(mao);

const braco = new THREE.SkinnedMesh(forma, new THREE.MeshStandardMaterial({ color: "steelblue" }));
braco.add(ombro, alvo);
braco.bind(new THREE.Skeleton([ombro, cotovelo, mao, alvo])); // 0, 1, 2, 3
cotovelo.rotation.z = 0.3; // dobre só depois do bind, para o lado certo
cena.add(braco);

const solucao = new CCDIKSolver(braco, [{
  target: 3,                                  // o alvo
  effector: 2,                                // quem deve chegar lá
  links: [                                    // quem pode girar, da ponta para a base
    { index: 1, rotationMin: new THREE.Vector3(0, 0, 0.05), rotationMax: new THREE.Vector3(0, 0, 2.6) },
    { index: 0 },
  ],
  iteration: 10,
}]);

const bolinha = new THREE.Mesh(new THREE.SphereGeometry(0.14, 32, 16), new THREE.MeshStandardMaterial({ color: "tomato" }));
cena.add(bolinha);
camera.position.set(0, 1.5, 6);
controles.target.set(0, 1.2, 0);

aCadaQuadro((segundos) => {
  alvo.position.set(Math.sin(segundos) * 1.6, 1.5 + Math.sin(segundos * 1.7) * 0.7, 0);
  bolinha.position.copy(alvo.position);
  braco.updateMatrixWorld(); // conta à solução onde o alvo está agora
  solucao.update();
});
```

Um braço azul dobra e estica para manter a ponta na bolinha vermelha, onde quer que ela passe.

O `braco.updateMatrixWorld()` não é enfeite. A solução lê as matrizes prontas, e não `position`. Sem essa linha, no primeiro quadro ela acha que o alvo está em cima do ombro, na origem. Não existe direção de um ponto até ele mesmo, a conta estraga o giro do ombro, e ele fica **travado para sempre**.

## Como a conta chega lá

O método se chama **CCD**, e a ideia é de criança: começa no osso mais perto da mão e pergunta "que giro **meu** aponta a mão para o alvo?". Gira. Passa ao osso anterior e pergunta de novo. Dez voltas, e a mão está em cima.

```js ccd.js
let ombro = 0.2, cotovelo = 0.4; // ângulos, em radianos
const alvo = [1.2, 0.9];
const cotoveloEm = () => [Math.cos(ombro), Math.sin(ombro)]; // cada osso mede 1
const maoEm = () => [Math.cos(ombro) + Math.cos(ombro + cotovelo), Math.sin(ombro) + Math.sin(ombro + cotovelo)];
const angulo = ([ax, ay], [bx, by]) => Math.atan2(by - ay, bx - ax);
const falta = () => Math.hypot(maoEm()[0] - alvo[0], maoEm()[1] - alvo[1]).toFixed(3);

console.log("no começo:", falta());
for (let volta = 1; volta <= 5; volta++) {
  cotovelo += angulo(cotoveloEm(), alvo) - angulo(cotoveloEm(), maoEm());
  ombro += angulo([0, 0], alvo) - angulo([0, 0], maoEm());
  console.log("volta", volta, "- falta", falta());
}
```

```bash
node ccd.js
```

```text saída
no começo: 0.621
volta 1 - falta 0.222
volta 2 - falta 0.147
volta 3 - falta 0.092
volta 4 - falta 0.055
volta 5 - falta 0.032
```

Cada volta chega mais perto. Para o olho, poucas já bastam.

## Limites

Um cotovelo dobra para um lado só. Sem `rotationMin` e `rotationMax`, a conta pode dobrá-lo **ao contrário**: a mão está no lugar certo, e o braço, quebrado. Começar levemente dobrado ajuda a escolher o lado.

Se o alvo está **fora do alcance**, o braço estica e aponta para ele. Limite a distância do alvo, ou o personagem parece um zumbi com o braço duro.

## Onde se usa

| Uso | Alvo |
| --- | --- |
| Pé no degrau | O ponto em que um raio para baixo acha o chão |
| Mão na maçaneta | Um objeto vazio preso à porta |
| Duas mãos no volante | Dois pontos do volante |
| Cabeça que olha | Não precisa de IK: um [lookAt](/conceitos/lookat) com limite |

## A ordem no quadro

**A cada quadro**

```fluxo
mixer.update: a gravação -> mover os alvos -> solucao.update: corrigir -> render
```

A animação gravada dá o movimento bonito. A IK só **corrige o final**: os últimos dez centímetros até a maçaneta. Para ligar e desligar com suavidade, use `blendFactor` na lista: 0 é só a gravação, e 1 é só a IK.

> [!nao] Erro ou braço parado ao criar a solução
>
> O `CCDIKSolver` trabalha com os **números** dos ossos no `skeleton.bones`, e o alvo precisa estar nessa lista. Em um modelo pronto, o jeito é criar o osso-alvo no Blender, ou acrescentá-lo à lista antes do `bind`.

> [!atencao] Dois ossos têm fórmula exata
>
> Para um braço ou uma perna, com dois segmentos, a lei dos cossenos dá os ângulos de uma vez, sem voltas. Se você só precisa disso, são vinte linhas. O CCD compensa em rabos, tentáculos e colunas.
