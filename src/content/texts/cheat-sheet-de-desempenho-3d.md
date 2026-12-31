> [!definicao]
>
> Uma **cola** para quando a cena engasga. A ordem completa de investigação está no [checklist](/conceitos/checklist-de-desempenho-do-threejs). Aqui ficam só os números, os testes e os trechos.

> [!analogia] O cartão do extintor
>
> Na parede, ao lado dele, há quatro desenhos: puxe, aponte, aperte, varra. O curso de brigada dura um dia. Na hora do fogo, ninguém lê apostila. Lê o **cartão**.

## O prazo

| Aparelho | Quadros por segundo | Tempo para cada quadro |
| --- | --- | --- |
| Celular e notebook | 60 | 16,7 ms |
| Tela rápida | 120 | 8,3 ms |
| Óculos de VR | 72 a 90 | 13,9 a 11,1 ms |
| Economia de bateria | 30 | 33,3 ms |

## Qual é o problema?

```ramos
Faça o teste e veja
Janela pequena ficou rápida -> pixels: resolução, efeitos, transparência
Esconder objetos ajudou -> pedidos ou vértices: veja renderer.info
Nada disso mudou -> JavaScript: aba Performance
Só engasga de vez em quando -> shader compilando ou lixo de memória
Piora com os minutos -> falta dispose, ou o aparelho esquentou
```

## Tetos para começar

São pontos de partida comuns em projetos, e não limites da biblioteca. O seu aparelho mais fraco decide.

| Medida | Celular | Computador |
| --- | --- | --- |
| Pedidos por quadro | 100 | 500 |
| Triângulos por quadro | 300 mil | 2 milhões |
| Luzes com sombra | 1 | 2 ou 3 |
| Lado da textura | 1024 | 2048 |
| `pixelRatio` | 1,5 | 2 |

## Ver os números

```js trecho
import * as THREE from "three";
import { cena, camera, renderer } from "./palco.js";

renderer.render(cena, camera);
const { render, memory, programs } = renderer.info;
console.table({
  pedidos: render.calls,
  triangulos: render.triangles,
  geometrias: memory.geometries,
  texturas: memory.textures,
  shaders: programs.length,
});
```

## Ajustes de uma linha

```js trecho
import * as THREE from "three";
import { cena, camera, renderer, objeto } from "./palco.js";

renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.autoUpdate = false;     // sombra parada
renderer.shadowMap.needsUpdate = true;     // ... e desenhe uma vez
objeto.matrixAutoUpdate = false;           // objeto parado
objeto.updateMatrix();
camera.far = 50;
camera.updateProjectionMatrix();
await renderer.compileAsync(cena, camera); // sem tranco na primeira aparição
```

## Muitas cópias

```js copias.js
import * as THREE from "three";
import { cena, camera, renderer } from "./palco.js";

const total = 2000;
const pedras = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.06), new THREE.MeshStandardMaterial(), total);
const lugar = new THREE.Matrix4();
const tinta = new THREE.Color();
for (let i = 0; i < total; i++) {
  const ponto = new THREE.Vector3().setFromSphericalCoords(1.6, Math.acos(1 - (2 * i) / total), i * 2.4);
  pedras.setMatrixAt(i, lugar.setPosition(ponto));
  pedras.setColorAt(i, tinta.setHSL(i / total, 0.7, 0.55));
}
cena.add(pedras);

renderer.render(cena, camera);
console.log(total, "pedras em", renderer.info.render.calls, "pedido");
```

A linha que aparece no console:

```text console
2000 pedras em 1 pedido
```

| Situação | Use |
| --- | --- |
| Mesma forma, mesmo material | `InstancedMesh` |
| Formas diferentes, mesmo material | `BatchedMesh` |
| Tudo parado, mesmo material | `mergeGeometries` |
| Longe e perto | `LOD` |
| Raio em modelo pesado | `three-mesh-bvh` |

## Memória

```js memoria.js
const MB = 1024 * 1024;
const textura = (lado, mipmaps = true) => (lado * lado * 4 * (mipmaps ? 4 / 3 : 1)) / MB;

for (const lado of [512, 1024, 2048, 4096]) {
  console.log(`${String(lado).padStart(4)} x ${lado}:`, textura(lado).toFixed(1), "MB na placa");
}
```

```bash
node memoria.js
```

```text saída
 512 x 512: 1.3 MB na placa
1024 x 1024: 5.3 MB na placa
2048 x 2048: 21.3 MB na placa
4096 x 4096: 85.3 MB na placa
```

Dobrou o lado, quadruplicou a memória. O arquivo JPG pode ter 200 KB e ocupar isso do mesmo jeito. Só o **KTX2** continua comprimido na placa.

## Laço sem desperdício

```js trecho
import * as THREE from "three";
import { cena, camera, renderer, controles } from "./palco.js";

const direcao = new THREE.Vector3();     // criado uma vez, fora do desenho
let pedido = false;
function desenhar() {
  pedido = false;
  camera.getWorldDirection(direcao);     // reaproveita: nada de "new" aqui
  renderer.render(cena, camera);
}
function pedir() {
  if (!pedido) requestAnimationFrame(desenhar);
  pedido = true;
}
renderer.setAnimationLoop(null);         // nada de desenhar parado
controles.addEventListener("change", pedir);
pedir();
```

> [!nao] O FPS trava em 60 e não sei se sobrou folga
>
> O navegador segura o desenho no ritmo da tela. Olhe o **tempo de quadro**, e não o FPS: 4 ms e 15 ms aparecem os dois como 60. Só um deles tem folga.
