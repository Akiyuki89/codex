> [!definicao]
>
> O **`positionNode`** responde onde cada vértice deve ficar, **no espaço do objeto**. Parte de `positionLocal`, o lugar original, e soma um deslocamento. A malha guardada não muda: muda o lugar em que ela é desenhada.

> [!analogia] A gelatina no prato
>
> O prato treme. A base está grudada e não sai do lugar. No meio, a gelatina balança um pouco. Em cima, balança muito e chega **atrasada**. Um movimento só, com dois ajustes: quanto (cresce com a altura) e quando (atrasa com a altura).

```animacao
gelatina-no-prato-threejs
```

## Uma gelatina

```js cena.js
import * as THREE from "three/webgpu";
import {
  Fn, cross, normalize, normalLocal, positionLocal, sin, tangentLocal, time, transformNormalToView, vec3,
} from "three/tsl";
import { cena, camera, renderer, sol } from "./palco-gpu.js";

renderer.shadowMap.enabled = true;
sol.castShadow = true;

const mexer = Fn(([p]) => {
  const altura = p.y.add(0.7).max(0);                    // zero na base
  const fase = time.mul(6).sub(altura.mul(2));            // em cima, atrasado
  const lado = sin(fase).mul(altura.pow(2)).mul(0.13);
  const anel = sin(p.y.mul(9).add(time.mul(8))).mul(0.02); // ondinhas na parede
  return vec3(p.x.mul(anel.add(1)).add(lado), p.y, p.z.mul(anel.add(1)));
});

const virar = Fn(() => {
  const passo = 0.01;
  const t = normalize(tangentLocal.xyz);                 // um vizinho ao lado
  const b = normalize(cross(normalLocal, t));            // outro, na vertical
  const aqui = mexer(positionLocal);
  const u = mexer(positionLocal.add(t.mul(passo))).sub(aqui);
  const v = mexer(positionLocal.add(b.mul(passo))).sub(aqui);
  return transformNormalToView(normalize(cross(u, v))).toVarying();
});

const gelatina = new THREE.MeshPhysicalNodeMaterial({ color: "crimson", roughness: 0.12, clearcoat: 1 });
gelatina.positionNode = mexer(positionLocal);
gelatina.normalNode = virar();

const forma = new THREE.CylinderGeometry(0.7, 1, 1.4, 96, 64);
forma.computeTangents();
const doce = new THREE.Mesh(forma, gelatina);
doce.castShadow = true;
const prato = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.4, 0.12, 64), new THREE.MeshStandardMaterial({ color: "whitesmoke" }));
prato.position.y = -0.76;
prato.receiveShadow = true;
cena.add(doce, prato);
camera.position.set(0, 1.6, 4.4);
```

Uma gelatina vermelha balança presa ao prato, com brilho correndo pela lateral e uma sombra que balança junto.

## Duas funções, dois assuntos

A `mexer` recebe um ponto e devolve o ponto mexido. Foi escrita como função de propósito: a `virar` a chama **três vezes**, no próprio ponto e em dois vizinhos a um centésimo de distância.

**Achar a normal nova**

```fluxo
Dois vizinhos -> um para o lado, um para cima
Mexer os três -> pela mesma função
Duas setas -> do ponto até cada vizinho
Produto vetorial -> a seta que sai da superfície
```

Sem isso, a forma se mexe e o **brilho fica parado**, como tinta. É o mesmo truque do artigo de [vértices em GLSL](/conceitos/vertices-no-shader). O `transformNormalToView` existe porque o `normalNode` espera a direção vista pela **câmera**.

## Um atalho para superfícies planas

Água, terreno e bandeira feitos de um `PlaneGeometry` dispensam a tangente. Com altura vinda de uma função `f(x, z)`:

```js trecho
import * as THREE from "three/webgpu";
import { Fn, normalize, positionLocal, sin, time, transformNormalToView, vec3 } from "three/tsl";

const altura = Fn(([x, z]) => sin(x.mul(2).add(time)).mul(sin(z.mul(3).add(time.mul(1.4)))).mul(0.2));
const { x, z } = positionLocal;
const agua = new THREE.MeshStandardNodeMaterial({ color: "steelblue", roughness: 0.2 });
agua.positionNode = vec3(x, altura(x, z), z);
agua.normalNode = transformNormalToView(normalize(vec3(
  altura(x.sub(0.01), z).sub(altura(x.add(0.01), z)),
  0.02,
  altura(x, z.sub(0.01)).sub(altura(x, z.add(0.01))),
))).toVarying();
```

A geometria precisa estar deitada, com `rotateX(-Math.PI / 2)`. A normal sai da **diferença de altura** entre os dois lados.

## Receitas de movimento

| Efeito | Deslocamento |
| --- | --- |
| Inchar | `normalLocal.mul(0.1)` |
| Vento em planta | Lado × altura ao quadrado |
| Torcer | `rotate(p, vec3(0, p.y.mul(forca), 0))` |
| Explodir em pedaços | `normalLocal.mul(tempo)` em geometria sem índice |
| Achatar no chão | `vec3(p.x, p.y.max(0), p.z)` |

> [!nao] Metade do objeto some quando chego perto
>
> O Three.js testa se o objeto está na tela com a esfera da **forma original**. Se o deslocamento leva a malha para longe dela, desligue com `malha.frustumCulled = false`, ou aumente `geometry.boundingSphere.radius`.

> [!atencao] Faltam vértices, e não conta
>
> Uma caixa tem só os cantos: nenhuma fórmula a deixa redonda. Se a onda sai quebrada, aumente os **segmentos** da geometria antes de mexer no shader. Aqui são 64 na altura.
