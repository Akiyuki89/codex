> [!definicao]
>
> Todo desenho passa por **dois** shaders. O **vertex shader** recebe um ponto da malha e responde **onde ele fica na tela**. O **fragment shader** recebe um pixel coberto por um triângulo e responde **que cor ele tem**.

> [!analogia] A costureira e o tintureiro
>
> A costureira marca os **cantos** do tecido com alfinetes: aqui o ombro, ali a barra. O tintureiro não mexe nos alfinetes. Ele recebe o pano esticado e escolhe a **cor de cada fio**. Trocar os dois de lugar não dá roupa.

```animacao
costureira-e-tintureiro-threejs
```

## Cada um com a sua conta

```js cena.js
import * as THREE from "three";
import { cena, camera, aCadaQuadro } from "./palco.js";

const tempo = { value: 0 };
const material = new THREE.ShaderMaterial({
  uniforms: { tempo },
  side: THREE.DoubleSide,
  vertexShader: `
    uniform float tempo;
    varying float altura;
    void main() {
      vec3 p = position;                                    // o ponto como veio da geometria
      p.z += sin(p.x * 2.0 + tempo * 2.0) * 0.4;            // sai do lugar
      altura = p.z;                                         // bilhete para o fragment
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    }`,
  fragmentShader: `
    varying float altura;
    void main() {
      vec3 fundo = vec3(0.05, 0.2, 0.5);
      vec3 crista = vec3(0.6, 0.95, 1.0);
      float quanto = smoothstep(-0.4, 0.4, altura);         // de 0 a 1
      gl_FragColor = vec4(mix(fundo, crista, quanto), 1.0);
    }`,
});
const pano = new THREE.Mesh(new THREE.PlaneGeometry(6, 4, 40, 1), material);
pano.rotation.x = -1;
cena.add(pano);
camera.position.set(0, 1.5, 6);
aCadaQuadro((segundos) => { tempo.value = segundos; });
```

Um pano ondula, azul-escuro nos vales e claro nas cristas. O primeiro shader **levantou** os pontos. O segundo **pintou** conforme a altura que o primeiro anotou.

## O caminho inteiro

**Do vértice ao pixel**

```fluxo
82 vértices -> vertex shader, 82 vezes -> a placa monta os triângulos -> descobre os pixels cobertos -> fragment shader, uma vez por pixel -> tela
```

A parte do meio se chama **rasterização**. Ela é fixa: você não programa. Pega os três cantos e decide quais quadradinhos da tela estão dentro.

O fragment roda **muito mais** que o vertex. A conta, para um plano como esse:

```js contas.js
const vertices = 41 * 2;
const [largura, altura] = [1920, 1080];
const pixels = Math.round(largura * altura * 0.4); // cobre uns 40% da tela
console.log("vertex shader: ", vertices.toLocaleString("pt-BR"), "vezes por quadro");
console.log("fragment shader:", pixels.toLocaleString("pt-BR"), "vezes por quadro");
```

```bash
node contas.js
```

```text saída
vertex shader:  82 vezes por quadro
fragment shader: 829.440 vezes por quadro
```

Daí uma regra de desempenho: o que puder ser calculado no **vertex** e misturado depois sai quase de graça.

## A linha que ninguém explica

```c
gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
```

Leia da **direita para a esquerda**:

| Pedaço | Leva o ponto |
| --- | --- |
| `position` | Do jeito que está na geometria |
| `modelViewMatrix` | Para a frente da câmera, já com lugar, giro e tamanho do objeto |
| `projectionMatrix` | Para a tela, com o que está longe menor |

O `1.0` no fim diz "isto é um ponto, e não uma direção". Sem ele, a parte da matriz que move o objeto não faria efeito. As matrizes estão explicadas em [matrizes no Three.js](/conceitos/matrizes-no-threejs).

## O que vai em qual

- **Vertex:** onda, vento, inchar, dobrar, mover partículas.
- **Fragment:** cor, textura, listras, luz detalhada, recorte.
- **Nenhum dos dois:** criar pontos novos. O vertex move os que existem. Se a onda saiu quadrada, a geometria tem poucos [segmentos](/conceitos/segmentos-da-geometria).

> [!nao] Mudei a forma no vertex e a sombra não mudou
>
> A sombra é desenhada por **outro** material, que não conhece a sua onda. Dê ao objeto um `customDepthMaterial` com a mesma conta. O Raycaster também não sabe: para ele, o pano está liso.

> [!atencao] Pixel ou fragmento?
>
> O nome é *fragment* porque um pixel pode receber vários candidatos: dois triângulos no mesmo lugar geram dois fragmentos, e só um ganha a tela. Por isso objetos empilhados custam mais do que aparecem.
