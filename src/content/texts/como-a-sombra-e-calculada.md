> [!definicao]
>
> O **mapa de sombra** (*shadow map*) é uma imagem feita **do ponto de vista da luz**. Cada pixel guarda a distância até a primeira coisa que a luz encontra. Com ela, qualquer ponto da cena pode perguntar: "a luz me viu?".

> [!analogia] O esconde-esconde
>
> Quem conta está em cima do muro e olha o quintal. Quem ele vê está no **claro**. Quem ficou atrás da árvore não aparece para ele: está na **sombra** dele. A sombra da árvore é o lugar de onde não se vê quem está no muro.

```animacao
esconde-esconde-threejs
```

## Os dois passos

**Um quadro com sombra**

```fluxo
Câmera vai para o lugar da luz -> guarda distâncias em um mapa -> volta para o seu lugar -> pinta comparando com o mapa
```

Na hora de pintar um ponto do chão, o Three.js calcula a distância dele até a luz e lê o que está guardado naquela direção:

```js comparar.js
// distância guardada no mapa: a primeira coisa que a luz viu em cada direção
const mapa = { "ao lado da mesa": 5.0, "embaixo da mesa": 4.1, "tampo da mesa": 4.1 };
const real = { "ao lado da mesa": 5.0, "embaixo da mesa": 5.0, "tampo da mesa": 4.1 };

for (const lugar in mapa) {
  const naSombra = real[lugar] > mapa[lugar] + 0.01;
  console.log(lugar.padEnd(16), `luz viu a ${mapa[lugar].toFixed(1)} m, ponto a ${real[lugar].toFixed(1)} m`,
    naSombra ? "-> sombra" : "-> claro");
}
```

```bash
node comparar.js
```

```text saída
ao lado da mesa  luz viu a 5.0 m, ponto a 5.0 m -> claro
embaixo da mesa  luz viu a 4.1 m, ponto a 5.0 m -> sombra
tampo da mesa    luz viu a 4.1 m, ponto a 4.1 m -> claro
```

O chão embaixo da mesa está a 5 metros, mas a luz só enxergou até 4,1: o tampo estava na frente. É tudo o que a conta faz.

## Ver o que a luz vê

Dá para colocar a câmera no lugar da luz e pintar as distâncias:

```js cena.js
import * as THREE from "three";
import { cena, camera, renderer, sol } from "./palco.js";

renderer.shadowMap.enabled = true;
sol.castShadow = true;

const chao = new THREE.Mesh(
  new THREE.PlaneGeometry(6, 6),
  new THREE.MeshStandardMaterial({ color: "lightgray" }),
);
chao.rotation.x = -Math.PI / 2;
chao.receiveShadow = true;

const mesa = new THREE.Mesh(
  new THREE.BoxGeometry(1.6, 0.1, 1),
  new THREE.MeshStandardMaterial({ color: "peru" }),
);
mesa.position.y = 0.9;
mesa.castShadow = true;
cena.add(chao, mesa);

const olhoDaLuz = new THREE.OrthographicCamera(-3, 3, 3, -3, 2, 12);
olhoDaLuz.position.copy(sol.position);
olhoDaLuz.lookAt(0, 0, 0);
const distancias = new THREE.MeshDepthMaterial();

renderer.setAnimationLoop(() => {
  // a cena normal, na tela inteira
  cena.overrideMaterial = null;
  renderer.setScissorTest(false);
  renderer.setViewport(0, 0, innerWidth, innerHeight);
  renderer.render(cena, camera);

  // um quadrinho no canto, com o que a luz enxerga
  cena.overrideMaterial = distancias; // troca todos os materiais
  renderer.setScissorTest(true);
  renderer.setViewport(10, 10, 200, 200);
  renderer.setScissor(10, 10, 200, 200);
  renderer.render(cena, olhoDaLuz);
});
```

Aparece a mesa com a sua sombra, e no canto o que a luz enxerga: o tampo mais **claro**, por estar mais perto, e o chão mais escuro.

## O que vem dessa ideia

Quase todo problema de sombra nasce de um detalhe do mapa:

| Detalhe | Efeito | Conserto |
| --- | --- | --- |
| O mapa tem pixels | Borda em degraus | [Mapa maior ou área menor](/conceitos/camera-da-sombra) |
| A câmera da luz tem limites | Sombra cortada por uma linha reta | [Aumentar a área](/conceitos/camera-da-sombra) |
| A distância é arredondada | Listras em tudo | [Bias](/conceitos/bias-da-sombra) |
| A luz é um ponto | Borda dura demais | [Tipos de sombra](/conceitos/tipos-de-sombra) |

## A forma da câmera depende da luz

| Luz | Câmera da sombra | Desenhos a mais |
| --- | --- | --- |
| `DirectionalLight` | Ortográfica, uma caixa | 1 |
| `SpotLight` | Perspectiva, um cone | 1 |
| `PointLight` | Seis perspectivas, um cubo | 6 |
| `AmbientLight`, `HemisphereLight`, `RectAreaLight` | Não fazem sombra | 0 |

> [!nao] Esperar que a sombra tenha cor de vidro
>
> O mapa guarda "tem algo" ou "não tem". Um vidro azul faz a mesma sombra de um tijolo. Para sombra colorida, os truques são uma luz com imagem ou uma mancha pintada no chão.

> [!atencao] O preço está nos objetos
>
> O mapa redesenha tudo que projeta sombra. Tire o `castShadow` das pedrinhas, da grama e do que está longe: a cena fica quase igual, e metade do trabalho some.
