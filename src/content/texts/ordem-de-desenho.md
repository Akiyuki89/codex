> [!definicao]
>
> A **ordem de desenho** é a fila em que os objetos são pintados em cada quadro. Para os sólidos, ela quase não muda o resultado. Para os transparentes e para o que deve ficar sempre na frente, ela decide a imagem.

> [!analogia] Pintar a parede e pendurar o vidro
>
> Primeiro você pinta a **parede**. Só depois põe na frente a **cortina fina**, para ver a parede através dela. Quem pendura a cortina antes acaba pintando por cima, ou deixa um buraco sem tinta.

```animacao
parede-e-cortina-threejs
```

## A fila padrão

**Em cada quadro**

```fluxo
Fundo da cena
Sólidos, agrupados por material
Os que deixam passar luz, com transmission
Transparentes, do mais longe para o mais perto
```

Entre os sólidos, o [buffer de profundidade](/conceitos/como-o-3d-vira-pixels) garante que o da frente vença. Tanto faz quem foi pintado primeiro.

O transparente precisa **misturar** a cor dele com a do fundo. Se o fundo ainda não foi pintado, não há com o que misturar.

## Ver a fila de verdade

Todo objeto avisa quando vai ser desenhado, em `onBeforeRender`:

```js fila.js
import * as THREE from "three";
import { cena, camera, renderer } from "./palco.js";

const forma = new THREE.PlaneGeometry(1.5, 1.5);
const fila = [];

function placa(nome, z, opcoes) {
  const malha = new THREE.Mesh(forma, new THREE.MeshBasicMaterial(opcoes));
  malha.position.set(z * 0.4, 0, z);
  malha.onBeforeRender = () => fila.push(nome);
  cena.add(malha);
  return malha;
}

placa("vidro perto", 1, { color: "cyan", transparent: true, opacity: 0.5 });
placa("vidro longe", -1, { color: "magenta", transparent: true, opacity: 0.5 });
const muro = placa("muro", 0, { color: "gray" });

renderer.setAnimationLoop(null); // desenhar só quando eu mandar
camera.position.set(0, 0, 5);
camera.lookAt(0, 0, 0);

renderer.render(cena, camera);
console.log("padrão:", fila.join(" → "));

fila.length = 0;
muro.renderOrder = 1; // valor alto: vai para o fim da fila dos sólidos
cena.children.find((o) => o.position.z === 1).renderOrder = -1;
renderer.render(cena, camera);
console.log("com renderOrder:", fila.join(" → "));
```

No console:

```text console
padrão: muro → vidro longe → vidro perto
com renderOrder: muro → vidro perto → vidro longe
```

Criei o vidro perto primeiro, e ele foi desenhado **por último**, como deve ser. Depois, com `renderOrder = -1`, ele passou na frente do vidro longe. O muro, mesmo com 1, continua antes dos dois: sólidos e transparentes têm filas separadas.

## `renderOrder` sozinho não põe na frente

É o engano mais comum. A fila muda, mas cada pixel ainda confere a profundidade. Um objeto atrás do muro continua escondido.

Para desenhar por cima de tudo, desligue a conferência **e** vá para o fim da fila:

```js cena.js
import * as THREE from "three";
import { cena } from "./palco.js";

const muro = new THREE.Mesh(
  new THREE.BoxGeometry(2.5, 1.5, 0.2),
  new THREE.MeshStandardMaterial({ color: "gray" }),
);
muro.position.z = 1;

const tesouro = new THREE.Mesh(
  new THREE.OctahedronGeometry(0.4),
  new THREE.MeshBasicMaterial({
    color: "gold",
    transparent: true, // vai para a fila dos transparentes, a última
    depthTest: false, // não confere quem está na frente
  }),
);
tesouro.renderOrder = 999;
cena.add(muro, tesouro);
```

O losango dourado aparece através do muro, como o marcador de missão de um jogo.

| Propriedade do material | Quando `false` |
| --- | --- |
| `depthTest` | Desenha mesmo estando atrás |
| `depthWrite` | Não avisa aos próximos que está ali |

## Com grupos

O `renderOrder` de um `Group` vale para a família inteira: tudo o que está em um grupo de ordem 1 vem depois de tudo o que está nos de ordem 0. Dentro do grupo, a ordem de cada filho desempata.

> [!nao] `renderOrder` em todos os objetos para "organizar"
>
> Você assume uma tarefa que o Three.js já faz e perde a ordenação por distância. Use em um ou dois casos, com um comentário dizendo o motivo.

> [!atencao] A distância é medida pelo centro
>
> O Three.js compara o centro de cada objeto, e não cada pixel. Dois vidros grandes que se cruzam, ou um chão transparente enorme, saem errados de algum ângulo. As saídas estão em [transparência](/conceitos/transparencia-no-threejs).
