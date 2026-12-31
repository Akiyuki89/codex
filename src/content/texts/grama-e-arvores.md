> [!definicao]
>
> Vegetação em 3D é **repetição com variedade**. O **`InstancedMesh`** guarda uma forma só e uma lista de lugares, e a placa desenha todas as cópias em **uma** chamada. Um giro, um tamanho e um tom diferentes escondem que são iguais.

> [!analogia] Os fios do tapete
>
> Um tapete felpudo são milhares de fios **iguais**, presos pela base. Passe a mão: as pontas deitam, e as raízes não saem do lugar. De perto você vê os fios. De longe, só uma cor macia.

```animacao
fios-do-tapete-threejs
```

## Um gramado com vento

```js cena.js
import * as THREE from "three";
import { cena, camera, controles, aCadaQuadro } from "./palco.js";

const { randFloat, randFloatSpread } = THREE.MathUtils;
const CAMPO = 14;
const molde = new THREE.Object3D(); // serve só para montar a matriz de cada cópia
const cor = new THREE.Color();

// 1. a folha: uma tira fina, larga na raiz e pontuda em cima
const folha = new THREE.PlaneGeometry(0.06, 0.45, 1, 4).translate(0, 0.225, 0);
const p = folha.attributes.position;
for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) * (1 - p.getY(i) / 0.46));
folha.computeVertexNormals();

// 2. o vento, dentro da placa de vídeo
const tempo = { value: 0 };
const verde = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.9 });
verde.onBeforeCompile = (shader) => {
  shader.uniforms.tempo = tempo;
  shader.vertexShader = "uniform float tempo;\n" + shader.vertexShader.replace("#include <begin_vertex>", `
    #include <begin_vertex>
    vec2 raiz = instanceMatrix[3].xz;                        // onde esta folha está plantada
    float sopro = sin(tempo * 1.8 + raiz.x * 0.7 + raiz.y * 0.4) * 0.5 + 0.5;
    transformed.z += sopro * pow(position.y / 0.45, 2.0) * 0.22; // raiz: nada; ponta: tudo
  `);
};

// 3. trinta mil cópias
const grama = new THREE.InstancedMesh(folha, verde, 30000);
for (let i = 0; i < grama.count; i++) {
  molde.position.set(randFloatSpread(CAMPO), 0, randFloatSpread(CAMPO));
  molde.rotation.y = randFloatSpread(1.6);
  molde.scale.setScalar(randFloat(0.6, 1.3));
  molde.updateMatrix();
  grama.setMatrixAt(i, molde.matrix);
  grama.setColorAt(i, cor.setHSL(randFloat(0.22, 0.31), 0.6, randFloat(0.25, 0.42)));
}
cena.add(grama);

// 4. árvores: dois InstancedMesh com os mesmos lugares
const lugares = [];
for (let tentativa = 0; tentativa < 400 && lugares.length < 14; tentativa++) {
  const novo = new THREE.Vector2(randFloatSpread(CAMPO - 2), randFloatSpread(CAMPO - 2));
  if (novo.length() > 2.5 && lugares.every((outro) => outro.distanceTo(novo) > 2)) lugares.push(novo);
}
const troncos = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.1, 0.16, 1.2, 8).translate(0, 0.6, 0), new THREE.MeshStandardMaterial({ color: "#6b4a2f" }), lugares.length);
const copas = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.8, 1).translate(0, 1.8, 0), new THREE.MeshStandardMaterial({ flatShading: true }), lugares.length);
lugares.forEach((lugar, i) => {
  molde.position.set(lugar.x, 0, lugar.y);
  molde.rotation.y = Math.random() * 6;
  molde.scale.setScalar(randFloat(0.7, 1.3));
  molde.updateMatrix();
  troncos.setMatrixAt(i, molde.matrix);
  copas.setMatrixAt(i, molde.matrix);
  copas.setColorAt(i, cor.setHSL(randFloat(0.24, 0.36), 0.5, 0.35));
});
const chao = new THREE.Mesh(new THREE.PlaneGeometry(CAMPO, CAMPO).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#3f5a22" }));
cena.add(troncos, copas, chao);

cena.background = new THREE.Color("#bfe3f5");
camera.position.set(0, 2.2, 9);
controles.target.set(0, 0.8, 0);
aCadaQuadro((segundos) => { tempo.value = segundos; });
```

Um gramado ondula em faixas, e as árvores de copa facetada têm cada uma o seu verde. São **quatro** chamadas de desenho para a paisagem inteira.

## O que faz parecer vivo

| Detalhe | Sem ele |
| --- | --- |
| Giro sorteado | As folhas somem quando vistas de lado |
| Tamanho entre 0,6 e 1,3 | Parece grama de plástico |
| Tom sorteado | Um tapete de uma cor só |
| Vento com atraso pelo lugar | Todas balançam juntas, como soldados |
| Chão da cor da grama | Falhas claras entre as folhas |

O `pow(..., 2.0)` é a raiz firme: o quadrado de um número pequeno é menor ainda, e a curva só aparece perto da ponta.

## Distância mínima

Sortear e pronto põe uma árvore dentro da outra. A saída é tentar de novo quando o lugar está ocupado:

```js plantar.js
function plantar(quantas, minimo) {
  const lugares = [];
  let tentativas = 0;
  while (lugares.length < quantas && tentativas < 5000) {
    tentativas++;
    const [x, z] = [Math.random() * 20, Math.random() * 20];
    if (lugares.every(([a, b]) => Math.hypot(a - x, b - z) >= minimo)) lugares.push([x, z]);
  }
  return `pedi ${quantas} a ${minimo} m: couberam ${lugares.length}`;
}
console.log(plantar(50, 1));
console.log(plantar(50, 5));
```

```bash
node plantar.js
```

```text saída
pedi 50 a 1 m: couberam 50
pedi 50 a 5 m: couberam 15
```

O limite de tentativas é importante. Sem ele, pedir mais do que cabe trava a página para sempre.

## No relevo e no caminho

- **Morro.** Troque o `y` zero pela função de altura do [terreno](/conceitos/terreno-com-ruido).
- **Trilha.** Não plante onde a distância até o caminho for pequena.
- **Horizonte.** Plante só em volta da câmera. Longe, o chão verde engana bem.

> [!nao] A árvore some, ou some a metade do gramado
>
> O `InstancedMesh` mede a esfera em volta das cópias uma vez. Se você mudou matrizes depois de desenhar, chame `computeBoundingSphere()` e ligue `instanceMatrix.needsUpdate = true`.

> [!atencao] Folha é geometria, e não foto
>
> Uma foto de grama transparente em uma placa parece leve, mas a placa de vídeo pinta também o que é invisível, camada sobre camada. Uma tira de poucos triângulos costuma sair mais barata.
