> [!definicao]
>
> Uma **cola** das duas linguagens de shader do Three.js. A coluna da esquerda é o **GLSL**, usado com `WebGLRenderer`. A da direita é a **TSL**, usada com `WebGPURenderer`. As receitas rodaram no Three.js r188.

> [!analogia] O livrinho de frases de viagem
>
> Você não vira fluente com ele. Mas acha "onde fica o banheiro?" em dois segundos, com a sua língua de um lado e **a deles** do outro.

## Contas

| GLSL | TSL |
| --- | --- |
| `a + b`, `a - b` | `a.add(b)`, `a.sub(b)` |
| `a * b`, `a / b` | `a.mul(b)`, `a.div(b)` |
| `a > b`, `a == b` | `a.greaterThan(b)`, `a.equal(b)` |
| `a && b` | `a.and(b)` |
| `1.0 - a` | `a.oneMinus()` |
| `clamp(a, 0.0, 1.0)` | `a.saturate()` |
| `mix(a, b, t)` | `mix(a, b, t)` |
| `step(0.5, x)` | `step(0.5, x)` |
| `smoothstep(0.2, 0.8, x)` | `smoothstep(0.2, 0.8, x)` |
| `fract`, `floor`, `abs`, `sin`, `pow` | Os mesmos nomes |
| `length`, `distance`, `dot`, `cross`, `normalize` | Os mesmos nomes |
| `x > 0.5 ? a : b` | `select(x.greaterThan(0.5), a, b)` |

## Tipos e variáveis

| GLSL | TSL |
| --- | --- |
| `float x = 1.0;` | `const x = float(1)` |
| `vec3 cor = vec3(1.0, 0.0, 0.0);` | `const cor = vec3(1, 0, 0)`, ou `color("red")` |
| `cor.rg`, `cor.zyx` | `cor.rg`, `cor.zyx` |
| Variável que muda | `.toVar()`, e depois `.assign()` ou `.addAssign()` |
| `uniform float forca;` | `const forca = uniform(0.5)` |
| `varying vec2 vUv;` | `uv()` direto; em outros casos, `varying(...)` |
| `texture2D(mapa, vUv)` | `texture(mapa, uv())` |

## O que o Three.js já entrega

| Quero | GLSL (`ShaderMaterial`) | TSL |
| --- | --- | --- |
| Posição do vértice | `position` | `positionLocal` |
| Posição no mundo | `(modelMatrix * vec4(position, 1.0)).xyz` | `positionWorld` |
| Normal | `normal` | `normalLocal`, `normalWorld` |
| Endereço na textura | `uv` | `uv()` |
| Onde está a câmera | `cameraPosition` | `cameraPosition` |
| Pixel da tela | `gl_FragCoord.xy` | `screenCoordinate` |
| Tempo | Você cria o uniform | `time` |
| Número da cópia | `gl_InstanceID` | `instanceIndex` |

## Os encaixes da TSL

| Propriedade | Troca |
| --- | --- |
| `colorNode` | A cor, antes da luz |
| `roughnessNode`, `metalnessNode` | O acabamento |
| `emissiveNode` | O que acende |
| `normalNode` | O relevo |
| `opacityNode` | A transparência |
| `positionNode` | O lugar do vértice |
| `fragmentNode` | Tudo: a cor final, sem luz |

## Esqueleto em GLSL

```js glsl.js
import * as THREE from "three";
import { cena, aCadaQuadro } from "./palco.js";

const material = new THREE.ShaderMaterial({
  uniforms: { tempo: { value: 0 }, cor: { value: new THREE.Color("orange") } },
  vertexShader: `
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vOlhar;
    void main() {
      vUv = uv;
      vNormal = normalMatrix * normal;
      vec4 visto = modelViewMatrix * vec4(position, 1.0);
      vOlhar = -visto.xyz;
      gl_Position = projectionMatrix * visto;
    }`,
  fragmentShader: `
    uniform float tempo;
    uniform vec3 cor;
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vOlhar;
    void main() {
      float listras = step(0.5, fract(vUv.y * 10.0 + tempo));
      float borda = pow(1.0 - max(dot(normalize(vNormal), normalize(vOlhar)), 0.0), 3.0);
      gl_FragColor = vec4(mix(cor, cor * 0.3, listras) + borda, 1.0);
      #include <colorspace_fragment>
    }`,
});
cena.add(new THREE.Mesh(new THREE.SphereGeometry(1.2, 48, 32), material));
aCadaQuadro((segundos) => { material.uniforms.tempo.value = segundos * 0.3; });
```

## O mesmo em TSL

```js tsl.js
import * as THREE from "three/webgpu";
import { color, dot, fract, mix, normalView, positionViewDirection, step, time, uv } from "three/tsl";
import { cena } from "./palco-gpu.js";

const cor = color("orange");
const listras = step(0.5, fract(uv().y.mul(10).add(time.mul(0.3))));
const borda = dot(normalView, positionViewDirection).max(0).oneMinus().pow(3);

const material = new THREE.MeshBasicNodeMaterial();
material.colorNode = mix(cor, cor.mul(0.3), listras).add(borda);
cena.add(new THREE.Mesh(new THREE.SphereGeometry(1.2, 48, 32), material));
```

## Receitas em TSL

```js trecho
import * as THREE from "three/webgpu";
import { Fn, If, Loop, color, float, mix, mx_noise_float, normalLocal, positionLocal, sin, smoothstep, time, uniform, uv, vec3 } from "three/tsl";

const circulo = smoothstep(0.3, 0.31, uv().distance(0.5));          // 0 dentro, 1 fora
const xadrez = uv().mul(8).floor().dot(1).mod(2);                   // 0 ou 1
const nuvem = mx_noise_float(positionLocal.mul(3)).mul(0.5).add(0.5);
const onda = positionLocal.add(normalLocal.mul(sin(positionLocal.y.mul(6).add(time)).mul(0.05)));

const forca = uniform(0.5);                                         // depois: forca.value = 0.9
const camadas = Fn(() => {
  const soma = float(0).toVar();
  Loop(4, ({ i }) => { soma.addAssign(mx_noise_float(uv().mul(float(i).add(1).mul(4))).mul(0.25)); });
  If(soma.lessThan(0), () => { soma.assign(0); });
  return vec3(soma.mul(forca));
});

const material = new THREE.MeshStandardNodeMaterial();
material.colorNode = mix(color("navy"), color("gold"), nuvem.mul(xadrez)).mul(circulo.add(0.5)).add(camadas());
material.positionNode = onda;
```

## Mensagens que aparecem

| Mensagem | Conserto |
| --- | --- |
| `cannot convert from 'const int' to 'highp float'` | Falta o ponto: `1.0` |
| `undeclared identifier` | Nome errado, ou `varying` só em um dos dois shaders |
| `l-value required` | Você tentou mudar algo só de leitura. Copie para uma variável |
| `Cannot read properties of null (reading 'If')` | O `If` está fora de um `Fn` |

> [!nao] Usei o `ShaderMaterial` com o `WebGPURenderer`
>
> Não funciona: o renderizador novo não lê GLSL solto, nem com o plano B ligado. Converta o shader para TSL, ou fique no `WebGLRenderer`.
