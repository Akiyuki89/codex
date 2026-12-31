> [!definicao]
>
> **GLSL** (*OpenGL Shading Language*) é a linguagem dos shaders no WebGL. Lembra o C: toda variável tem **tipo**, toda linha acaba em ponto e vírgula. Em troca, ela sabe fazer contas com **vetores** como se fossem números.

> [!analogia] A farmácia de manipulação
>
> "Um pouco de cada" não serve. A receita diz **2,0 gramas**, e não "2". O frasco tem rótulo: líquido é líquido, pó é pó, e ninguém põe um no lugar do outro. A balança recusa o que está fora do padrão. É chato, e é por isso que funciona.

```animacao
farmacia-de-manipulacao-threejs
```

## Os tipos

| Tipo | Guarda | Exemplo |
| --- | --- | --- |
| `float` | Número com casa decimal | `float forca = 0.5;` |
| `int` | Número inteiro, para contar | `for (int i = 0; i < 5; i++)` |
| `bool` | Verdadeiro ou falso | `bool dentro = x > 0.5;` |
| `vec2` | Dois números | Lugar na textura |
| `vec3` | Três números | Lugar, direção ou cor |
| `vec4` | Quatro números | Cor com opacidade |
| `mat4` | Uma matriz | Câmera, objeto |
| `sampler2D` | Uma textura | `texture2D(mapa, uv)` |

Os vetores aceitam pedaços em qualquer ordem. Chama-se *swizzle*:

```c
vec3 cor = vec3(1.0, 0.5, 0.2);
cor.r;                 // 1.0  (r g b e x y z são os mesmos três)
cor.bgr;               // vec3(0.2, 0.5, 1.0): invertida
vec4 pronta = vec4(cor, 1.0);  // completa com a opacidade
cor * 0.5;             // escurece os três de uma vez
```

## As quatro que aparecem em tudo

Em JavaScript, elas ficam assim:

```js funcoes.js
const mix = (a, b, t) => a + (b - a) * t;
const step = (borda, x) => (x < borda ? 0 : 1);
const smoothstep = (a, b, x) => { const t = Math.min(Math.max((x - a) / (b - a), 0), 1); return t * t * (3 - 2 * t); };
const fract = (x) => x - Math.floor(x);

console.log("   x | mix(10,20,x) | step(0.5,x) | smoothstep(0.2,0.8,x) | fract(x*3)");
for (const x of [0, 0.25, 0.5, 0.75, 1]) {
  console.log(x.toFixed(2), "|", mix(10, 20, x).toFixed(1).padStart(12), "|", String(step(0.5, x)).padStart(11), "|",
    smoothstep(0.2, 0.8, x).toFixed(2).padStart(21), "|", fract(x * 3).toFixed(2).padStart(10));
}
```

```bash
node funcoes.js
```

```text saída
   x | mix(10,20,x) | step(0.5,x) | smoothstep(0.2,0.8,x) | fract(x*3)
0.00 |         10.0 |           0 |                  0.00 |       0.00
0.25 |         12.5 |           0 |                  0.02 |       0.75
0.50 |         15.0 |           1 |                  0.50 |       0.50
0.75 |         17.5 |           1 |                  0.98 |       0.25
1.00 |         20.0 |           1 |                  1.00 |       0.00
```

- **`mix`** mistura dois valores. O `lerp` do Three.js.
- **`step`** é um degrau: antes da borda 0, depois 1. É o `if` sem `if`.
- **`smoothstep`** é o degrau com rampa: borda macia.
- **`fract`** joga fora a parte inteira. O valor sobe até 1 e recomeça: é o que **repete**.

## Ver as quatro

```js cena.js
import * as THREE from "three";
import { cena, camera } from "./palco.js";

const exemplos = [
  "mix(azul, ouro, x)",
  "mix(azul, ouro, step(0.5, x))",
  "mix(azul, ouro, smoothstep(0.35, 0.65, x))",
  "mix(azul, ouro, fract(x * 5.0))",
];
exemplos.forEach((conta, i) => {
  const material = new THREE.ShaderMaterial({
    vertexShader: "varying float x; void main() { x = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `
      varying float x;
      void main() {
        vec3 azul = vec3(0.05, 0.15, 0.5);
        vec3 ouro = vec3(1.0, 0.75, 0.2);
        gl_FragColor = vec4(${conta}, 1.0);
      }`,
  });
  const faixa = new THREE.Mesh(new THREE.PlaneGeometry(5, 0.7), material);
  faixa.position.y = 1.35 - i * 0.9;
  cena.add(faixa);
});
camera.position.set(0, 0, 4.6);
```

Quatro faixas do azul ao dourado: um degradê, um corte seco, um corte macio e cinco degradês repetidos.

## Outras que vale conhecer

| Função | Serve para |
| --- | --- |
| `length(v)` e `distance(a, b)` | Círculos e brilhos |
| `dot(a, b)` | Luz: quanto duas direções concordam |
| `normalize(v)` | Direção com tamanho 1 |
| `clamp(x, 0.0, 1.0)` | Não deixar passar do limite |
| `abs(x)` | Espelhar |
| `mod(x, 2.0)` | Alternar, como `%` |
| `pow(x, 3.0)` | Concentrar um brilho |

A lista completa está na cola de TSL e GLSL, no fim da trilha.

> [!nao] `cannot convert from 'const int' to 'highp float'`
>
> Você escreveu `float x = 1;`. O GLSL não converte sozinho: é `1.0` ou `1.`. O mesmo vale em contas: `uv.x * 2` não compila, e `uv.x * 2.0` compila. Para um `int` de verdade, converta com `float(i)`.

> [!atencao] Troque o if por conta
>
> A placa roda os pixels em grupos. Se metade do grupo entra em um `if` pesado e a outra metade não, todos esperam. Para escolher entre dois valores, `mix` com `step` é o caminho comum. Um `if` curto não faz mal.
