> [!definicao]
>
> O shader não lê as suas variáveis. Os dados entram por três portas. **Uniform**: um valor só, para todo mundo. **Attribute**: um valor para cada vértice. **Varying**: um recado do vertex shader para o fragment.

> [!analogia] A festa do crachá
>
> No telão está a **hora**: igual para todos. No peito, cada um tem o **seu nome** no crachá. E a conversa no meio do salão, entre alguém da ponta esquerda e alguém da direita, é uma **mistura** dos dois assuntos. Telão, crachá e meio do salão são as três portas.

```animacao
festa-do-cracha-threejs
```

## As três portas juntas

```js cena.js
import * as THREE from "three";
import { cena, camera, renderer, aCadaQuadro } from "./palco.js";

const forma = new THREE.IcosahedronGeometry(1.4, 12);

// attribute: um sorteio para cada triângulo, repetido nos três cantos
const sorteio = new Float32Array(forma.attributes.position.count);
for (let i = 0; i < sorteio.length; i += 3) sorteio.fill(Math.random(), i, i + 3);
forma.setAttribute("sorteio", new THREE.BufferAttribute(sorteio, 1)); // 1 número por vértice

const uniforms = {
  tempo: { value: 0 },
  abertura: { value: 0 },
  corA: { value: new THREE.Color("tomato") },
  corB: { value: new THREE.Color("gold") },
};
const material = new THREE.ShaderMaterial({
  uniforms,
  vertexShader: `
    uniform float tempo;
    uniform float abertura;
    attribute float sorteio;
    varying float vSorteio;
    varying vec3 vNormal;
    void main() {
      vSorteio = sorteio;                  // sem isto, o fragment não fica sabendo
      vNormal = normalize(normalMatrix * normal);
      float pulo = abertura * sorteio * 0.5 * (0.8 + 0.2 * sin(tempo * 3.0 + sorteio * 20.0));
      vec3 p = position + normal * pulo;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    }`,
  fragmentShader: `
    uniform vec3 corA;
    uniform vec3 corB;
    varying float vSorteio;
    varying vec3 vNormal;
    void main() {
      float luz = 0.4 + 0.6 * max(dot(vNormal, normalize(vec3(1.0, 1.0, 1.0))), 0.0);
      gl_FragColor = vec4(mix(corA, corB, vSorteio) * luz, 1.0);
      #include <colorspace_fragment>
    }`,
});
cena.add(new THREE.Mesh(forma, material));
camera.position.set(0, 0, 6);

let meta = 1;
renderer.domElement.addEventListener("click", () => { meta = 1 - meta; });
aCadaQuadro((segundos, delta) => {
  uniforms.tempo.value = segundos;
  uniforms.abertura.value = THREE.MathUtils.damp(uniforms.abertura.value, meta, 3, delta);
});
```

Uma bola de triângulos laranja e amarelos se abre como uma pinha, cada escama até uma altura. Clique para fechar.

O sorteio veio pelo **attribute**: cada triângulo tem o seu. A abertura veio pelo **uniform**: um número só comanda todos. E a cor precisou do **varying**, porque o fragment não enxerga attributes.

## Quem vê o quê

| | Quantos valores | Quem muda | Vertex vê | Fragment vê |
| --- | --- | --- | --- | --- |
| `uniform` | Um para o objeto | O JavaScript, barato | Sim | Sim |
| `attribute` | Um por vértice | O JavaScript, caro | Sim | Não |
| `varying` | Um por pixel | O vertex shader | Escreve | Lê |

## A mistura do varying

O vertex anota um valor em cada canto do triângulo. O pixel do meio recebe a **média**, pesada pela distância a cada canto:

```js mistura.js
const cantos = { A: 0, B: 10, C: 20 };
const pesos = { "no canto A": [1, 0, 0], "no meio de A e B": [0.5, 0.5, 0], "no centro": [1 / 3, 1 / 3, 1 / 3] };
for (const [onde, [a, b, c]] of Object.entries(pesos)) {
  console.log(onde.padEnd(18), "->", (cantos.A * a + cantos.B * b + cantos.C * c).toFixed(1));
}
```

```bash
node mistura.js
```

```text saída
no canto A         -> 0.0
no meio de A e B   -> 5.0
no centro          -> 10.0
```

É assim que `uv` vira um degradê, e que uma normal por canto dá uma bola lisa. Depois da mistura, uma direção **encolhe** um pouco: use `normalize` nela, no fragment.

Se você **não** quer mistura, repita o mesmo valor nos três cantos, como fez o sorteio.

## Do JavaScript para o GLSL

| No JavaScript | No shader |
| --- | --- |
| `{ value: 1.5 }` | `uniform float` |
| `new THREE.Vector2()` | `uniform vec2` |
| `new THREE.Color()` | `uniform vec3` |
| `new THREE.Matrix4()` | `uniform mat4` |
| Uma textura | `uniform sampler2D` |
| `[1, 2, 3]` | `uniform float lista[3]` |

Para dividir o **mesmo** relógio entre vários materiais, passe o mesmo objeto a todos: `const tempo = { value: 0 }`. Muda em um lugar, e muda em todos.

> [!nao] Mudei o valor e nada aconteceu
>
> Você escreveu `uniforms.tempo = segundos`, e trocou a caixinha inteira. É `uniforms.tempo.value = segundos`. Com cores e vetores, use `.value.set(...)`, que aproveita o objeto.

> [!atencao] O v na frente
>
> Um `varying` chamado `vNormal`, e não `normal`, evita confusão com o attribute do mesmo nome. É só costume, e quase todo shader que você ler segue assim: `v` para varying, `u` para uniform, `a` para attribute.
