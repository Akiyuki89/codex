> [!definicao]
>
> Três efeitos de luz que aparecem juntos em jogos e aberturas. O **rastro** é uma fita que segue o objeto e apaga na ponta. O **raio** é uma linha quebrada, sorteada de novo a todo momento. O **brilho** é uma mancha clara em volta de algo que acende.

> [!analogia] A estrelinha de São João
>
> A criança escreve o nome no ar com a estrelinha acesa. Só existe **um ponto** de luz, mas você vê a letra inteira, porque o olho guarda por um instante **onde ele esteve**. O rastro no 3D faz isso de propósito: guarda os últimos lugares.

```animacao
estrelinha-de-sao-joao-threejs
```

## Um cometa com rastro e brilho

```js cena.js
import * as THREE from "three";
import { cena, camera, aCadaQuadro } from "./palco.js";

// o brilho: uma mancha macia que sempre olha para a câmera
const tela = document.createElement("canvas");
tela.width = tela.height = 128;
const ctx = tela.getContext("2d");
const degrade = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
degrade.addColorStop(0, "white");
degrade.addColorStop(0.25, "rgba(255, 255, 255, 0.35)");
degrade.addColorStop(1, "transparent");
ctx.fillStyle = degrade;
ctx.fillRect(0, 0, 128, 128);
const brilho = new THREE.Sprite(new THREE.SpriteMaterial({
  map: new THREE.CanvasTexture(tela), color: "orange", blending: THREE.AdditiveBlending, depthWrite: false,
}));
brilho.scale.setScalar(1.6);
const cometa = new THREE.Mesh(new THREE.SphereGeometry(0.12, 24, 16), new THREE.MeshBasicMaterial({ color: "#fff3c4" }));
cometa.add(brilho);
cena.add(cometa);

// o rastro: uma fita com dois pontos, esquerda e direita, por lugar lembrado
const MEMORIA = 80;
const lugares = [];
const forma = new THREE.BufferGeometry();
const pontos = new THREE.BufferAttribute(new Float32Array(MEMORIA * 6), 3);
const cores = new THREE.BufferAttribute(new Float32Array(MEMORIA * 6), 3);
const faces = [];
for (let i = 0; i < MEMORIA - 1; i++) {
  const a = i * 2;
  faces.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
}
forma.setAttribute("position", pontos).setAttribute("color", cores).setIndex(faces);
const fita = new THREE.Mesh(forma, new THREE.MeshBasicMaterial({
  vertexColors: true, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false,
}));
fita.frustumCulled = false;
cena.add(fita);

const cor = new THREE.Color(), andar = new THREE.Vector3(), lado = new THREE.Vector3();
aCadaQuadro((t) => {
  cometa.position.set(Math.sin(t * 2) * 2.4, Math.sin(t * 3) * 1.1, Math.cos(t * 2) * 1.2);

  // só guarda quando andou um pouco: o rastro não depende dos quadros por segundo
  if (!lugares[0] || lugares[0].distanceTo(cometa.position) > 0.06) lugares.unshift(cometa.position.clone());
  if (lugares.length > MEMORIA) lugares.pop();

  forma.setDrawRange(0, Math.max(0, lugares.length - 1) * 6);
  lugares.forEach((lugar, i) => {
    andar.subVectors(lugares[Math.max(i - 1, 0)], lugares[Math.min(i + 1, lugares.length - 1)]);
    const forca = 1 - i / MEMORIA;                                       // 1 no cometa, 0 na ponta
    lado.subVectors(camera.position, lugar).cross(andar).setLength(0.1 * forca); // de frente para a câmera
    pontos.setXYZ(i * 2, lugar.x + lado.x, lugar.y + lado.y, lugar.z + lado.z);
    pontos.setXYZ(i * 2 + 1, lugar.x - lado.x, lugar.y - lado.y, lugar.z - lado.z);
    cor.set("orangered").multiplyScalar(forca * forca);                  // escurecer é apagar
    cores.setXYZ(i * 2, cor.r, cor.g, cor.b);
    cores.setXYZ(i * 2 + 1, cor.r, cor.g, cor.b);
  });
  pontos.needsUpdate = cores.needsUpdate = true;
});
```

Uma bolinha acesa voa em curva, com um halo laranja e uma fita vermelha que afina e apaga. Não há transparência na fita: somar **preto** não muda nada, e por isso a ponta escura desaparece.

## O raio

A receita: uma linha reta entre dois pontos. Parta no meio, empurre o meio para um lado qualquer e repita em cada metade, com empurrões cada vez menores.

```js raio.js
import * as THREE from "three";
import { Line2 } from "three/addons/lines/Line2.js";
import { LineGeometry } from "three/addons/lines/LineGeometry.js";
import { LineMaterial } from "three/addons/lines/LineMaterial.js";
import { cena, camera, aCadaQuadro } from "./palco.js";

function quebrar(de, ate, empurrao, vezes) {
  if (vezes === 0) return [ate];
  const meio = de.clone().lerp(ate, 0.5).add(new THREE.Vector3().randomDirection().multiplyScalar(empurrao));
  return [...quebrar(de, meio, empurrao / 2, vezes - 1), ...quebrar(meio, ate, empurrao / 2, vezes - 1)];
}

const metal = new THREE.MeshStandardMaterial({ color: "silver", metalness: 0.4, roughness: 0.3 });
const polos = [-1.8, 1.8].map((x) => {
  const polo = new THREE.Mesh(new THREE.SphereGeometry(0.35, 32, 16), metal);
  polo.position.x = x;
  cena.add(polo);
  return polo.position;
});
// a mesma linha duas vezes: larga e azul por fora, fina e clara por dentro
const linhas = [["#3355ff", 7], ["#e8eeff", 2.5]].map(([color, linewidth], ordem) => {
  const linha = new Line2(new LineGeometry(), new LineMaterial({ color, linewidth, depthWrite: false }));
  linha.renderOrder = ordem; // a clara por cima
  linha.frustumCulled = false;
  cena.add(linha);
  return linha;
});
const clarao = new THREE.PointLight("#6080ff", 6, 8);
cena.add(clarao);
camera.position.set(0, 1, 5);

let proximo = 0;
aCadaQuadro((segundos) => {
  if (segundos < proximo) return;
  proximo = segundos + 0.12; // um desenho novo de tempos em tempos
  const caminho = [polos[0], ...quebrar(polos[0], polos[1], 0.8, 6)].flatMap((p) => p.toArray());
  for (const linha of linhas) {
    linha.geometry.dispose();
    linha.geometry = new LineGeometry().setPositions(caminho);
  }
});
```

Um arco azul salta entre duas bolas de metal e troca de caminho sem parar. Seis repetições transformam 1 pedaço em 64.

## Qual brilho

| Quero | Use |
| --- | --- |
| Um halo em poucos objetos | Sprite aditivo, como no cometa |
| Tudo o que é claro brilhar | O efeito *bloom*, feito na imagem pronta |
| Reflexos na lente da câmera | O addon `Lensflare`, preso a uma luz |
| Luz que ilumina os vizinhos | Uma [luz pontual](/conceitos/luz-pontual): brilho nenhum ilumina |

Acender um material com `emissive` deixa o objeto claro e **não** cria halo nem luz em volta. Quem precisa dos três junta os três.

> [!nao] O rastro corta de um lado a outro da tela
>
> O objeto foi teletransportado, e a fita ligou o lugar velho ao novo. Ao mudar de lugar de repente, esvazie a memória: `lugares.length = 0`.

> [!atencao] Cuidado com o pisca-pisca
>
> Clarões fortes na tela toda, mais de três por segundo, podem provocar crise em quem tem epilepsia fotossensível. Mantenha o raio pequeno, a luz ambiente estável e siga o [movimento reduzido](/conceitos/menos-movimento-no-3d).
