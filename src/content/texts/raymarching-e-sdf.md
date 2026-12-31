> [!definicao]
>
> Uma **SDF** (*signed distance function*) responde: "deste ponto, **quão longe** está a superfície mais próxima?". **Raymarching** é usar a resposta para andar: cada pixel lança um raio, que dá passos do tamanho da resposta até encostar em algo.

> [!analogia] Quente ou frio
>
> Você está vendado, e o amigo só diz a distância: "cinco passos". Então dá para andar **cinco** sem medo de bater, em qualquer direção. Ele diz "dois": anda dois. "Nada": chegou. Ninguém contou onde o objeto está. Só **quanto falta**.

```animacao
quente-ou-frio-threejs
```

## Gotas que se juntam

```js cena.js
import * as THREE from "three";
import { cena, camera, aCadaQuadro } from "./palco.js";

const uniforms = { tempo: { value: 0 } };
const caixa = new THREE.Mesh(new THREE.BoxGeometry(4, 3, 3), new THREE.ShaderMaterial({
  uniforms,
  side: THREE.BackSide, // as faces do fundo: funciona até com a câmera dentro
  vertexShader: `
    varying vec3 vLugar;
    void main() {
      vLugar = (modelMatrix * vec4(position, 1.0)).xyz;
      gl_Position = projectionMatrix * viewMatrix * vec4(vLugar, 1.0);
    }`,
  fragmentShader: `
    uniform float tempo;
    varying vec3 vLugar;

    float bola(vec3 p, vec3 centro, float raio) { return length(p - centro) - raio; }
    float juntar(float a, float b, float macio) { // o menor dos dois, com a emenda derretida
      float h = clamp(0.5 + 0.5 * (b - a) / macio, 0.0, 1.0);
      return mix(b, a, h) - macio * h * (1.0 - h);
    }
    float cenario(vec3 p) {
      float d = bola(p, vec3(sin(tempo) * 1.1, 0.0, 0.0), 0.55);
      d = juntar(d, bola(p, vec3(-sin(tempo * 0.8) * 0.9, cos(tempo) * 0.6, 0.0), 0.45), 0.5);
      d = juntar(d, bola(p, vec3(0.0, sin(tempo * 1.3) * 0.8, 0.3), 0.4), 0.5);
      return d;
    }
    vec3 normalEm(vec3 p) { // para onde a distância cresce
      vec2 e = vec2(0.001, 0.0);
      return normalize(vec3(
        cenario(p + e.xyy) - cenario(p - e.xyy),
        cenario(p + e.yxy) - cenario(p - e.yxy),
        cenario(p + e.yyx) - cenario(p - e.yyx)));
    }
    void main() {
      vec3 direcao = normalize(vLugar - cameraPosition);
      vec3 p = cameraPosition;
      float andado = 0.0, d = 0.0;
      for (int i = 0; i < 64; i++) {
        d = cenario(p);
        if (d < 0.001 || andado > 20.0) break;
        p += direcao * d;                    // anda o que é seguro
        andado += d;
      }
      if (d > 0.01) discard;                 // não encostou em nada
      vec3 n = normalEm(p);
      float luz = 0.15 + 0.85 * max(dot(n, normalize(vec3(1.0, 1.0, 1.0))), 0.0);
      float borda = pow(1.0 - max(dot(n, -direcao), 0.0), 3.0);
      gl_FragColor = vec4(vec3(0.95, 0.3, 0.45) * luz + borda * 0.6, 1.0);
      #include <colorspace_fragment>
    }`,
}));
cena.add(caixa);
camera.position.set(0, 0.6, 5);
aCadaQuadro((segundos) => { uniforms.tempo.value = segundos; });
```

Três gotas cor-de-rosa se aproximam, **derretem** uma na outra e se separam. Não há malha nenhuma delas. A única geometria é uma caixa, que serve de janela: diz em quais pixels fazer a conta.

## Os passos do raio

```js raio.js
const bola = { x: 5, y: 0.8, raio: 1 };
let x = 0, passo = 0;
let falta = Infinity;
while (falta > 0.01 && passo < 12) {
  falta = Math.hypot(x - bola.x, 0 - bola.y) - bola.raio;
  console.log(`passo ${String(++passo).padStart(2)} | estou em ${x.toFixed(2)} | falta ${falta.toFixed(2)}`);
  x += falta;
}
```

```bash
node raio.js
```

```text saída
passo  1 | estou em 0.00 | falta 4.06
passo  2 | estou em 4.06 | falta 0.23
passo  3 | estou em 4.30 | falta 0.07
passo  4 | estou em 4.36 | falta 0.02
passo  5 | estou em 4.39 | falta 0.01
```

Passos grandes no vazio, miúdos perto da superfície. O raio que passa **raspando** é o mais caro: dá muitos passinhos e não acerta nada.

## Montar formas

| Quero | Conta |
| --- | --- |
| As duas formas | `min(a, b)` |
| Só onde se cruzam | `max(a, b)` |
| Uma com a outra recortada | `max(a, -b)` |
| Emenda macia | `juntar(a, b, 0.3)` |
| Repetir ao infinito | `p = mod(p + 1.0, 2.0) - 1.0` antes da conta |
| Cantos arredondados | `d - 0.1` |

As três primeiras são as [operações de sólidos](/conceitos/csg-no-threejs), sem cortar triângulo algum. Há fórmulas para caixa, cápsula, rosca e dezenas de outras.

## Quando compensa

- **Sim:** líquido, gota, fumaça, nuvem com volume, fundo abstrato, fractal.
- **Não:** qualquer coisa que se modela bem com triângulos. A placa é feita para eles.

O custo é por **pixel** e por **passo**. Em tela cheia, com 64 passos, são centenas de milhões de contas por quadro. No celular, desenhe em metade da resolução e diminua os passos.

A SDF também serve em 2D: letras nítidas em qualquer tamanho são guardadas assim, com a distância até a borda.

> [!nao] As gotas passam na frente de tudo, ou atrás
>
> A profundidade gravada é a da **caixa**, e não a do ponto que o raio achou. Para misturar com malhas, escreva `gl_FragDepth` com a profundidade certa, feita com `projectionMatrix * viewMatrix * vec4(p, 1.0)`.

> [!atencao] Pinte os passos
>
> Troque a cor por `vec3(float(passos) / 64.0)`. Onde fica claro, o raio sofreu. É o mapa do que está custando caro, e quase sempre são os contornos.
