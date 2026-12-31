> [!definicao]
>
> O Three.js traz vários **controles** prontos nos addons. Eles diferem na pergunta que respondem: a pessoa quer dar a volta em um objeto, passear por um mapa ou voar pela cena?

> [!analogia] Três brinquedos na mesa
>
> Um **mapa** aberto, que você arrasta com a mão espalmada. Uma **bola**, que você rola para qualquer lado. Um **aviãozinho**, que vai para onde o nariz aponta. Ninguém tenta arrastar o avião nem pilotar o mapa.

```animacao
tres-brinquedos-threejs
```

## Qual usar

| Controle | O botão esquerdo | Bom para |
| --- | --- | --- |
| `OrbitControls` | Gira em volta do alvo | Produto, modelo, quase tudo |
| `MapControls` | Desliza pelo chão | Cidade, terreno, planta |
| `TrackballControls` | Gira sem limite, até de cabeça para baixo | Molécula, peça mecânica |
| `ArcballControls` | Igual, com um círculo de guia na tela | Programas técnicos |
| `FlyControls` | Aponta o nariz | Espaço, inspeção |
| `FirstPersonControls` | Olha em volta e anda | Passeio sem travar o ponteiro |

## Passear em um mapa

```js cena.js
import * as THREE from "three";
import { MapControls } from "three/addons/controls/MapControls.js";
import { cena, camera, renderer, controles, aCadaQuadro } from "./palco.js";

controles.dispose(); // solta o mouse: só um controle por vez
controles.enabled = false;

const mapa = new MapControls(camera, renderer.domElement);
mapa.enableDamping = true;
mapa.maxPolarAngle = Math.PI * 0.45;
mapa.minDistance = 4;
mapa.maxDistance = 40;

const cor = new THREE.Color();
for (let x = -8; x <= 8; x++) {
  for (let z = -8; z <= 8; z++) {
    const altura = 0.3 + Math.abs(Math.sin(x * 1.7) * Math.cos(z * 1.3)) * 2.5;
    const predio = new THREE.Mesh(
      new THREE.BoxGeometry(0.7, altura, 0.7),
      new THREE.MeshStandardMaterial({ color: cor.setHSL(0.55 + altura * 0.1, 0.5, 0.6) }),
    );
    predio.position.set(x, altura / 2, z);
    cena.add(predio);
  }
}
camera.position.set(6, 7, 9);

aCadaQuadro(() => {
  mapa.update();
  // não deixa sair da cidade
  mapa.target.x = THREE.MathUtils.clamp(mapa.target.x, -8, 8);
  mapa.target.z = THREE.MathUtils.clamp(mapa.target.z, -8, 8);
});
```

Arraste, e a cidade desliza sob o ponteiro. O botão direito gira a vista, e a roda aproxima.

O `MapControls` é um `OrbitControls` com os botões trocados e com uma diferença: o deslocamento fica **no plano do chão**. Tudo o que vale para um vale para o outro: limites, inércia, eventos.

## Girar sem topo

O `OrbitControls` nunca vira de cabeça para baixo: ele para no topo. Para uma peça de metal ou uma molécula, que não têm lado de cima, isso atrapalha. O `TrackballControls` deixa rolar à vontade:

```js trecho
import { TrackballControls } from "three/addons/controls/TrackballControls.js";

const bola = new TrackballControls(camera, renderer.domElement);
bola.rotateSpeed = 3;
bola.noPan = true; // aqui os nomes são "no...", e não "enable..."
addEventListener("resize", () => bola.handleResize());
aCadaQuadro(() => bola.update());
```

O preço é a pessoa perder a noção do que é "em pé". Ofereça um botão que chame `bola.reset()`.

## Voar

```js trecho
import { FlyControls } from "three/addons/controls/FlyControls.js";

const voo = new FlyControls(camera, renderer.domElement);
voo.movementSpeed = 3;  // unidades por segundo
voo.rollSpeed = 0.4;    // radianos por segundo
voo.dragToLook = true;  // só vira com o botão apertado
aCadaQuadro((segundos, delta) => voo.update(delta));
```

W e S avançam e recuam, A e D vão para os lados, R e F sobem e descem, Q e E inclinam. É ótimo para **você** explorar uma cena durante o trabalho, e confuso para um visitante de primeira viagem.

## O que todos têm em comum

- São criados com a câmera e o elemento que recebe o mouse.
- `enabled = false` pausa sem destruir.
- `dispose()` solta o mouse e o teclado. Chame antes de criar outro.
- `update()` vai no laço. No `FlyControls` e no `FirstPersonControls`, ele recebe o `delta`.

> [!nao] Dois controles ligados ao mesmo tempo
>
> Cada um move a câmera a partir do próprio alvo, e ela treme ou pula. Chame `dispose()` no antigo antes de criar o novo.

> [!atencao] Precisa de transições prontas?
>
> A biblioteca `camera-controls`, feita pela comunidade, junta órbita, enquadramento e movimentos suaves em um pacote só. Vale conhecer quando os ajustes à mão começarem a se repetir.
