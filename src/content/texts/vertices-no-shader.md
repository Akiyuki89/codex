> [!definicao]
>
> **Deformar no vertex shader** é somar um deslocamento a cada ponto, na hora de desenhar. A geometria guardada não muda. O JavaScript manda só o tempo, e a placa move todos os pontos juntos.

> [!analogia] A bandeira no mastro
>
> Junto ao mastro, o pano está **preso** e quase não se mexe. Quanto mais longe, mais ele voa. A onda nasce no mastro e corre para a ponta. Uma conta só descreve tudo: um **vaivém**, vezes a **distância** até o mastro.

```animacao
bandeira-no-mastro-threejs
```

## A bandeira

```js cena.js
import * as THREE from "three";
import { cena, camera, aCadaQuadro } from "./palco.js";

const tempo = { value: 0 };
const pano = new THREE.PlaneGeometry(3, 2, 60, 40).translate(1.5, 0, 0); // x: 0 no mastro, 3 na ponta

const material = new THREE.ShaderMaterial({
  side: THREE.DoubleSide,
  uniforms: { tempo },
  vertexShader: `
    uniform float tempo;
    varying vec3 vNormal;
    varying vec2 vUv;

    vec3 voar(vec3 p) {
      float solta = p.x / 3.0;                                        // 0 presa, 1 livre
      p.z += sin(p.x * 3.0 - tempo * 5.0 + p.y * 0.6) * 0.35 * solta;
      p.y -= solta * solta * 0.25;                                    // o peso puxa a ponta
      return p;
    }
    void main() {
      vUv = uv;
      vec3 p = voar(position);
      // dois vizinhos, também deformados, mostram para onde o pano está virado
      vec3 direita = voar(position + vec3(0.01, 0.0, 0.0)) - p;
      vec3 acima = voar(position + vec3(0.0, 0.01, 0.0)) - p;
      vNormal = normalize(normalMatrix * cross(direita, acima));
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    }`,
  fragmentShader: `
    varying vec3 vNormal;
    varying vec2 vUv;
    void main() {
      vec3 n = normalize(vNormal) * (gl_FrontFacing ? 1.0 : -1.0);
      float luz = 0.35 + 0.75 * max(dot(n, normalize(vec3(0.6, 0.5, 1.0))), 0.0);
      float faixa = mod(floor(vUv.y * 5.0), 2.0);
      gl_FragColor = vec4(mix(vec3(0.95, 0.35, 0.2), vec3(1.0, 0.95, 0.85), faixa) * luz, 1.0);
      #include <colorspace_fragment>
    }`,
});
const bandeira = new THREE.Mesh(pano, material);
bandeira.position.set(-1.5, 0.6, 0);
const mastro = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 4), new THREE.MeshStandardMaterial({ color: "silver" }));
mastro.position.set(-1.55, -0.3, 0);
cena.add(bandeira, mastro);
camera.position.set(0.5, 0.4, 5);
aCadaQuadro((segundos) => { tempo.value = segundos; });
```

Uma bandeira listrada ondula, presa ao mastro. As dobras têm lado claro e lado escuro, que **andam** com a onda.

## A normal refeita

Sem o trecho dos vizinhos, a luz pensaria que o pano continua esticado. O pano se moveria, e a claridade, não.

A ideia: pegue um passinho para a direita e um passinho para cima. Deforme os dois com a **mesma** função. As duas setas estão deitadas no pano, e o `cross` devolve a que sai dele em pé.

```js normal.js
import * as THREE from "three";
const voar = (x, y) => new THREE.Vector3(x, y, Math.sin(x * 3) * 0.35);
for (const x of [0, 0.52, 1.05]) {
  const p = voar(x, 0);
  const direita = voar(x + 0.01, 0).sub(p);
  const acima = voar(x, 0.01).sub(p);
  const n = direita.cross(acima).normalize();
  console.log(`x ${x.toFixed(2)} | altura ${p.z.toFixed(2)} | normal ${n.toArray().map((v) => v.toFixed(2)).join("  ")}`);
}
```

```bash
node normal.js
```

```text saída
x 0.00 | altura 0.00 | normal -0.72  0.00  0.69
x 0.52 | altura 0.35 | normal 0.00  0.00  1.00
x 1.05 | altura -0.00 | normal 0.72  0.00  0.69
```

Na crista, em 0,52, a normal aponta para a frente. Nas ladeiras, ela se deita para um lado e para o outro. É essa mudança que a luz enxerga.

## Receitas de movimento

| Efeito | Conta |
| --- | --- |
| Inchar | `position + normal * 0.1` |
| Respirar | `position * (1.0 + sin(tempo) * 0.05)` |
| Torcer | Girar em volta de y por um ângulo que cresce com y |
| Onda redonda | `sin(length(position.xz) * 4.0 - tempo * 3.0)` |
| Vento em grama | Onda vezes a altura: raiz parada |
| Relevo de imagem | Ler uma textura e subir pela claridade |

A regra de prender é a mesma em todas: **multiplique** por algo que vale 0 onde não deve mexer.

## O que o resto da cena não sabe

O deslocamento só existe dentro deste desenho. Por isso:

- a **sombra** sai com a forma antiga, até você dar um `customDepthMaterial`;
- o **Raycaster** clica na forma antiga;
- a malha **some** na borda da tela, se a parte que voou era a única visível. Aumente a `boundingSphere` ou use `frustumCulled = false`.

> [!nao] A onda está cheia de quinas
>
> O vertex shader move pontos, e não cria nenhum. Uma `PlaneGeometry(3, 2)` tem quatro. Peça mais [segmentos](/conceitos/segmentos-da-geometria), na direção em que a onda corre: ao menos uns dez por onda.

> [!atencao] Quer luz de verdade?
>
> Aqui a luz foi feita à mão, com um produto escalar. Para sombras, reflexos e todas as lâmpadas da cena, encaixe a mesma função `voar` em um `MeshStandardMaterial`, com o [onBeforeCompile](/conceitos/onbeforecompile).
