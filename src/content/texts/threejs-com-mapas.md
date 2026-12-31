> [!definicao]
>
> Ruas, nomes, zoom e toque já estão resolvidos em bibliotecas de mapa, como o **MapLibre**. Para pôr um modelo 3D em um endereço, você não refaz o mapa no Three.js: cria uma **camada** dentro dele. O mapa informa a câmera, e o Three.js desenha a sua parte no mesmo quadro.

> [!analogia] O peão no tabuleiro
>
> O tabuleiro já vem impresso, com casas, cores e números. Você não o redesenha: põe o peão **na casa certa**. Quando alguém gira a mesa, tabuleiro e peão giram juntos. O mapa é o tabuleiro, e a sua cena é o peão.

```animacao
peao-no-tabuleiro-threejs
```

## A camada

```js camada.js
import * as THREE from "three";
import { MercatorCoordinate } from "maplibre-gl";

export function camadaThree({ id, longitude, latitude, montar }) {
  const ponto = MercatorCoordinate.fromLngLat([longitude, latitude], 0);
  const metro = ponto.meterInMercatorCoordinateUnits(); // quanto vale um metro neste ponto do mapa
  const lugar = new THREE.Matrix4()
    .makeTranslation(ponto.x, ponto.y, ponto.z)
    .scale(new THREE.Vector3(metro, -metro, metro))
    .multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2)); // o mapa tem o Z para cima

  const cena = new THREE.Scene();
  const camera = new THREE.Camera();
  let renderer;

  return {
    id,
    type: "custom",
    renderingMode: "3d",
    onAdd(mapa, gl) {
      renderer = new THREE.WebGLRenderer({ canvas: mapa.getCanvas(), context: gl, antialias: true });
      renderer.autoClear = false; // não apague o mapa
      montar(cena);
    },
    render(gl, { defaultProjectionData }) {
      camera.projectionMatrix.fromArray(defaultProjectionData.mainMatrix).multiply(lugar);
      renderer.resetState();
      renderer.render(cena, camera);
    },
    onRemove() {
      renderer.dispose();
    },
  };
}
```

O truque está na matriz. O mapa mede o mundo de 0 a 1, com o Y para baixo e o Z para cima. A matriz `lugar` faz a ponte: dentro da sua cena, uma unidade continua sendo **um metro**, com o Y para cima, e o zero fica no endereço escolhido.

A `THREE.Camera` é a mais básica de todas, sem conta própria. Quem dá a matriz é o mapa.

## O mapa

Este exemplo desenha as quadras a partir de uma lista, sem baixar nada, para rodar em qualquer lugar:

```js cena.js
import * as THREE from "three";
import { Map } from "maplibre-gl";
import { camadaThree } from "./camada.js";

document.body.insertAdjacentHTML("beforeend", '<div id="mapa" style="position: absolute; inset: 0"></div>');

const praca = { longitude: -46.6559, latitude: -23.5614 };
const grau = 1 / 111320; // um metro, em graus de latitude
const canto = (x, y) => [
  praca.longitude + (x * grau) / Math.cos((praca.latitude * Math.PI) / 180),
  praca.latitude + y * grau,
];
const quadra = (x, y) => ({
  type: "Feature",
  properties: {},
  geometry: { type: "Polygon", coordinates: [[canto(x, y), canto(x + 120, y), canto(x + 120, y + 90), canto(x, y + 90), canto(x, y)]] },
});

const mapa = new Map({
  container: "mapa",
  center: [praca.longitude, praca.latitude], // longitude primeiro
  zoom: 17,
  pitch: 55,
  bearing: -20,
  attributionControl: false,
  style: {
    version: 8,
    sources: {
      quadras: {
        type: "geojson",
        data: { type: "FeatureCollection", features: [quadra(-135, -105), quadra(15, -105), quadra(-135, 15), quadra(15, 15)] },
      },
    },
    layers: [
      { id: "asfalto", type: "background", paint: { "background-color": "#dfe5ea" } },
      { id: "quadras", type: "fill", source: "quadras", paint: { "fill-color": "#c5d6b0" } },
    ],
  },
});

mapa.on("load", () => {
  mapa.addLayer(camadaThree({
    id: "torre",
    ...praca,
    montar(cena) {
      cena.add(new THREE.HemisphereLight("white", "#777", 2.5));
      const sol = new THREE.DirectionalLight("white", 2);
      sol.position.set(60, 100, 40);
      cena.add(sol);
      for (let andar = 0; andar < 12; andar++) {
        const laje = new THREE.Mesh(
          new THREE.BoxGeometry(24, 4, 24),
          new THREE.MeshStandardMaterial({ color: andar % 2 ? "#e8dcc8" : "tomato" }),
        );
        laje.position.y = 2 + andar * 5;
        laje.rotation.y = andar * 0.12;
        cena.add(laje);
      }
    },
  }));
  console.log("camadas:", mapa.getStyle().layers.map((camada) => camada.id).join(", "), "e a torre");
});
```

No console, as camadas do mapa e a nossa:

```text console
camadas: asfalto, quadras e a torre
```

A torre fica no cruzamento, com 60 metros de altura. Arrastar, dar zoom e inclinar continuam por conta do mapa, e ela acompanha.

## Um mapa de verdade

Troque o objeto `style` pelo endereço de um estilo pronto, com ruas e nomes:

```js no Vite
import { Map } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

const mapa = new Map({ container: "mapa", style: "https://tiles.openfreemap.org/styles/liberty", center, zoom: 17 });
```

O **OpenFreeMap** serve os dados do OpenStreetMap sem pedir chave. Outros serviços pedem cadastro. Em todos, mostre o **crédito** aos autores do mapa, no canto. No exemplo acima ele foi desligado porque não havia dado de ninguém.

## Animar

O mapa só desenha quando algo muda. Se o seu modelo gira, peça um quadro novo no fim do `render`, com `mapa.triggerRepaint()`. Peça só enquanto houver animação, para não gastar bateria à toa.

## E o Google Maps?

A ideia é a mesma, com outros nomes: a classe `WebGLOverlayView`, e um pacote oficial que a liga ao Three.js. Ele pede uma chave e uma conta de cobrança. Mapbox tem uma camada quase igual à do MapLibre, que nasceu dele.

| Preciso de | Caminho |
| --- | --- |
| Um prédio ou monumento em um mapa | Camada própria, como aqui |
| Prédios simples da cidade toda | Camada `fill-extrusion` do próprio mapa |
| Milhares de pontos e rotas | deck.gl |
| A cidade inteira em detalhe | [3D Tiles](/conceitos/cidades-com-3d-tiles) |

> [!nao] O modelo sumiu, e o mapa ficou com cores estranhas
>
> Mapa e Three.js dividem o mesmo WebGL, e cada um deixa as suas configurações ligadas. O `renderer.resetState()`, antes do desenho, avisa o Three.js para não confiar no que estava lá.

> [!atencao] Um endereço por camada
>
> Os números de um mapa inteiro são grandes demais para a precisão da placa, e o modelo **treme**. Por isso a cena é montada em metros, perto do zero, e só a matriz leva ao endereço. Para dois lugares distantes, crie duas camadas.
