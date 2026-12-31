> [!definicao]
>
> Um **uniform** é um valor igual para todos os pontos e pixels, que o JavaScript pode mudar a qualquer hora. Um **attribute** é um valor por vértice, guardado na geometria. Um **varying** é calculado no vértice e chega **misturado** a cada pixel. A ideia é a mesma do [GLSL](/conceitos/uniforms-attributes-e-varyings); aqui, cada um é uma função.

> [!analogia] O botão do ventilador
>
> O ventilador saiu da fábrica pronto, com as pás e o motor lacrados. Mas a fábrica deixou um **botão** do lado de fora. Você gira, e a velocidade muda, sem abrir nada. Número solto na conta é pá soldada. **Uniform** é o botão que você lembrou de deixar.

```animacao
botao-do-ventilador-threejs
```

## Um botão para todos, e um valor para cada

Sete bolas com **um material só**. O `pulso` vale para todas. O `calor` é lido do objeto que está sendo desenhado:

```js cena.js
import * as THREE from "three/webgpu";
import { color, mix, normalLocal, positionLocal, uniform } from "three/tsl";
import { cena, camera, aCadaQuadro } from "./palco-gpu.js";

const pulso = uniform(0); // um botão para a cena inteira
const calor = uniform(0).onObjectUpdate(({ object }) => object.userData.calor); // um por objeto

const material = new THREE.MeshStandardNodeMaterial({ roughness: 0.4 });
material.colorNode = mix(color("royalblue"), color("orangered"), calor);
material.positionNode = positionLocal.add(normalLocal.mul(pulso.mul(calor)));

const forma = new THREE.SphereGeometry(0.4, 48, 32);
for (let i = 0; i < 7; i++) {
  const bola = new THREE.Mesh(forma, material);
  bola.position.x = i - 3;
  bola.userData.calor = i / 6; // da fria para a quente
  cena.add(bola);
}
camera.position.set(0, 1, 7);

aCadaQuadro((segundos) => {
  pulso.value = Math.sin(segundos * 4) * 0.12; // gira o botão
});
```

Uma fila de bolas, do azul ao laranja. As quentes pulsam forte, e a azul não se mexe. Há um shader, um material e sete valores de `calor`.

## Mudar o valor

| Tipo | Criar | Mudar |
| --- | --- | --- |
| Número | `uniform(0.5)` | `forca.value = 0.8` |
| Cor | `uniform(new THREE.Color("red"))` | `cor.value.set("blue")` |
| Lugar | `uniform(new THREE.Vector3())` | `alvo.value.copy(bola.position)` |
| Lista | `uniformArray([1, 2, 3])` | `lista.array[0] = 9` |

Note o `value`. Escrever `forca = 0.8` troca a **variável** do JavaScript por um número, e o shader continua ligado ao botão antigo.

O uniform também se atualiza sozinho, com uma função:

- `onFrameUpdate`: uma vez por quadro. Bom para tempo e mouse.
- `onRenderUpdate`: uma vez por desenho da cena, o que conta quando há várias câmeras.
- `onObjectUpdate`: uma vez por objeto.

## Attribute: um valor por vértice

A geometria já traz `position`, `normal` e `uv`, que a TSL oferece com nome próprio. Para uma lista **sua**, use `attribute`:

```js molhada.js
import * as THREE from "three/webgpu";
import { attribute, color, mix, varying, sin, positionLocal, uv } from "three/tsl";
import { cena, camera } from "./palco-gpu.js";

const pano = new THREE.PlaneGeometry(3, 2, 30, 20);
const agua = new Float32Array(pano.attributes.position.count);
for (let i = 0; i < agua.length; i++) agua[i] = Math.random() < 0.15 ? 1 : 0; // pingos
pano.setAttribute("agua", new THREE.BufferAttribute(agua, 1));

const material = new THREE.MeshStandardNodeMaterial({ side: THREE.DoubleSide });
const molhado = attribute("agua", "float");            // chega suave ao pixel
const onda = varying(sin(positionLocal.x.mul(3)));     // conta feita no vértice
material.colorNode = mix(color("wheat"), color("steelblue"), molhado).mul(onda.mul(0.2).add(0.8));
material.roughnessNode = molhado.oneMinus();

cena.add(new THREE.Mesh(pano, material));
camera.position.set(0, 0, 4);
```

Um pano bege com pingos azuis de borda macia. A borda é macia porque o valor 1 de um vértice se **mistura** com o 0 do vizinho no caminho até o pixel.

## Varying: onde a conta acontece

O tradutor escolhe sozinho onde fazer cada conta. O que está em `colorNode` roda por **pixel**. Envolver com `varying(...)` manda a conta para o **vértice**:

| | Por pixel | Com `varying` |
| --- | --- | --- |
| Quantas vezes | Milhões | Milhares |
| Precisão | Total | Reta entre um vértice e outro |
| Bom para | Detalhe fino | Degradê, vento, altura, distância |

Em uma malha com poucos vértices, um desenho fino com `varying` some no meio do triângulo.

## Instâncias

Em um `InstancedMesh`, o valor é **por cópia**. Use `instancedBufferAttribute(lista)` no lugar de `attribute`, ou `hash(instanceIndex)` quando qualquer sorteio serve, como na cena dos cubinhos do [plano B](/conceitos/navegador-sem-webgpu).

> [!nao] O valor fica sempre em zero
>
> Conferir nesta ordem: escreveu `.value`? O uniform que você muda é o **mesmo** objeto que entrou no material, ou outro com o mesmo nome? O nome do atributo está igual nos dois lugares?

> [!atencao] Todo número é candidato a botão
>
> Enquanto cria o efeito, transforme as constantes em `uniform` e ligue a um painel. Achou o ponto certo? Troque de volta por número. Shader não se acerta por adivinhação, e sim com a mão no botão.
