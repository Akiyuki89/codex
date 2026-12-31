> [!definicao]
>
> Um **storage buffer** é uma lista de números na memória da placa, em que um shader pode **ler e escrever**. O uniform é pequeno e só de leitura. A textura é imagem. O storage buffer é um arquivo de gavetas: grande, numerado e com memória de um quadro para o outro.

> [!analogia] Os armários da academia
>
> Há duzentos armários numerados. Você guarda a mochila no **87** e volta amanhã: ela está lá. Todos podem abrir o próprio armário ao mesmo tempo, sem fila. A confusão só começa quando dois querem o mesmo, e aí precisa de alguém organizando a vez.

```animacao
armarios-da-academia-threejs
```

## Uma parede que lembra

Cada cubinho tem uma gaveta com o seu **calor**. A bola esquenta quem está perto, e todos esfriam devagar:

```js cena.js
import * as THREE from "three/webgpu";
import {
  Fn, color, distance, instancedArray, instanceIndex, mix, positionLocal, smoothstep, uniform, vec3,
} from "three/tsl";
import { cena, camera, renderer, aCadaQuadro } from "./palco-gpu.js";

const colunas = 60, linhas = 36, total = colunas * linhas;
const lugares = new Float32Array(total * 3);
for (let i = 0; i < total; i++) {
  lugares.set([(i % colunas) * 0.1 - 2.95, Math.floor(i / colunas) * 0.1 - 1.75, 0], i * 3);
}
const casas = instancedArray(lugares, "vec3"); // já nasce cheia
const calores = instancedArray(total, "float"); // nasce com zeros
const dedo = uniform(new THREE.Vector3());

const esquentar = Fn(() => {
  const calor = calores.element(instanceIndex);
  const perto = smoothstep(0.45, 0.0, distance(casas.element(instanceIndex), dedo));
  calor.assign(calor.mul(0.985).max(perto)); // o de ontem, um pouco mais frio
})().compute(total);

const calor = calores.element(instanceIndex);
const material = new THREE.MeshStandardNodeMaterial({ roughness: 0.5 });
material.positionNode = positionLocal.add(casas.element(instanceIndex)).add(vec3(0, 0, calor.mul(0.6)));
material.colorNode = mix(color("#22304a"), color("orangered"), calor);

const parede = new THREE.InstancedMesh(new THREE.BoxGeometry(0.085, 0.085, 0.085), material, total);
const matriz = new THREE.Matrix4();
for (let i = 0; i < total; i++) parede.setMatrixAt(i, matriz); // o lugar vem do buffer
parede.frustumCulled = false;
cena.add(parede);
camera.position.set(1.2, 0.8, 4.6);

aCadaQuadro((segundos) => {
  dedo.value.set(Math.sin(segundos * 1.1) * 2.4, Math.sin(segundos * 1.7) * 1.3, 0);
  renderer.compute(esquentar);
});
```

Uma parede azul de 2.160 cubinhos. Uma mancha laranja passeia, empurra os cubos para fora e deixa um **rastro** que some aos poucos. O rastro é a memória: nenhum JavaScript sabe quais cubos estão quentes.

## Criar a lista

| Função | Um valor por | Uso |
| --- | --- | --- |
| `instancedArray(total, "vec3")` | Cópia, partícula ou item | O mais comum |
| `instancedArray(listaPronta, "vec3")` | Idem, já cheia | Lugares calculados no JavaScript |
| `attributeArray(total, "vec3")` | Vértice | Deformar uma malha |
| `storage(atributo, tipo, total)` | O que você definir | Aproveitar um atributo existente |

Os tipos são os da TSL: `float`, `int`, `uint`, `vec2`, `vec3`, `vec4`, `mat4`.

## Fichas em vez de listas soltas

Quando cada item tem vários campos, `struct` junta tudo em uma ficha:

```js ficha.js
import { WebGPURenderer } from "three/webgpu";
import { Fn, hash, instancedArray, instanceIndex, struct } from "three/tsl";

const renderer = new WebGPURenderer();
await renderer.init();

const Aluno = struct({ idade: "float", nota: "float" }, "Aluno");
const turma = instancedArray(3, Aluno);
const preencher = Fn(() => {
  const aluno = turma.element(instanceIndex);
  aluno.get("idade").assign(instanceIndex.toFloat().add(15));
  aluno.get("nota").assign(hash(instanceIndex).mul(10).floor());
})().compute(3);

renderer.compute(preencher);
const cru = new Float32Array(await renderer.getArrayBufferAsync(turma.value));
for (let i = 0; i < 3; i++) console.log(`armário ${i}: idade ${cru[i * 2]}, nota ${cru[i * 2 + 1]}`);
```

No console, com WebGPU:

```text console
armário 0: idade 15, nota 0
armário 1: idade 16, nota 6
armário 2: idade 17, nota 4
```

## Muitos na mesma casa

Duas execuções que somam 1 no mesmo lugar podem **perder** uma soma: as duas leem 5, e as duas escrevem 6. O contador **atômico** faz ler e escrever de uma vez só:

```js trecho
import { Fn, atomicAdd, hash, instancedArray, instanceIndex } from "three/tsl";

const faixas = instancedArray(10, "uint").toAtomic();
const contar = Fn(() => {
  const faixa = hash(instanceIndex).mul(10).toUint();
  atomicAdd(faixas.element(faixa), 1);
})().compute(5000);
```

Só números inteiros, e só no WebGPU de verdade. O plano B em WebGL não tem.

## Entre o JavaScript e a placa

- **Mandar:** mude `lista.value.array` e marque `lista.value.needsUpdate = true`. Vai a lista inteira.
- **Trazer:** `await renderer.getArrayBufferAsync(lista.value)`. É uma cópia, e demora.
- **Tamanho:** a garantia mínima do WebGPU é de 128 MB por lista. Placas boas aceitam mais.

> [!nao] Trouxe um `vec3` e os números vieram fora do lugar
>
> No WebGPU, cada `vec3` ocupa **quatro** casas. O item `i` começa em `i * 4`, e não em `i * 3`. No plano B, são três. Quando for ler de volta, prefira `vec4`: dá no mesmo nos dois.

> [!atencao] Um buffer, dois usos
>
> Lugar e calor entram no compute **e** no material, sem cópia. Antes de criar outra lista, veja se a conta não cabe em quem já existe. Na placa, memória é o recurso que acaba sem avisar.
