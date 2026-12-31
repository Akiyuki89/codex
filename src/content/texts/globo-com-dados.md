> [!definicao]
>
> Um **globo com dados** é uma esfera com um mapa em volta e marcas por cima: cidades, rotas, entregas. O desenho é bonito e conhecido. A parte que exige cuidado é uma só: transformar **latitude e longitude** em uma posição da cena, sem errar o lado.

> [!analogia] As listras da melancia
>
> Uma melancia em pé já vem com o mapa. As listras vão de uma ponta à outra: são as **longitudes**. Um corte deitado, no meio, é o equador, e a altura do corte é a **latitude**. Dizer "terceira listra, um palmo acima do meio" aponta um lugar só na casca.

```animacao
listras-da-melancia-threejs
```

## A fórmula

```js globo.js
import * as THREE from "three";

export function noGlobo(latitude, longitude, raio = 1) {
  const deitado = THREE.MathUtils.degToRad(90 - latitude);   // a partir do polo norte
  const volta = THREE.MathUtils.degToRad(longitude + 180);   // o começo da textura
  return new THREE.Vector3(
    -raio * Math.sin(deitado) * Math.cos(volta),
    raio * Math.cos(deitado),
    raio * Math.sin(deitado) * Math.sin(volta),
  );
}
```

O `90 - latitude` existe porque o polo norte é o topo, onde a conta começa. O `+ 180` e o sinal de menos acertam a emenda da textura do `SphereGeometry`. Copie com carinho: um sinal trocado espelha o mundo.

## O mapa e as rotas

O desenho dos países vem de um arquivo de domínio público, o Natural Earth, no formato TopoJSON. Cada contorno é uma lista de longitude e latitude, e cai em um canvas com uma regra de três:

```js mapa.js
import * as THREE from "three";
import { feature } from "topojson-client";

export async function desenharMapa(endereco) {
  const dados = await (await fetch(endereco)).json();
  const paises = feature(dados, dados.objects.countries).features;
  const tela = document.createElement("canvas");
  tela.width = 2048;
  tela.height = 1024;
  const pincel = tela.getContext("2d");
  pincel.fillStyle = "#12304a";
  pincel.fillRect(0, 0, 2048, 1024);
  pincel.fillStyle = "#4f8f6b";
  pincel.strokeStyle = "#12304a";

  for (const { geometry } of paises) {
    const partes = geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
    for (const parte of partes) {
      pincel.beginPath();
      for (const contorno of parte) {
        contorno.forEach(([lon, lat], i) => {
          const x = ((lon + 180) / 360) * 2048;
          const y = ((90 - lat) / 180) * 1024;
          const salto = i > 0 && Math.abs(lon - contorno[i - 1][0]) > 180; // atravessou a emenda do mapa
          i && !salto ? pincel.lineTo(x, y) : pincel.moveTo(x, y);
        });
      }
      pincel.fill();
      pincel.stroke();
    }
  }
  const textura = new THREE.CanvasTexture(tela);
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.anisotropy = 8;
  console.log("países desenhados:", paises.length);
  return textura;
}
```

A cena junta a esfera, as cidades e os arcos:

```js cena.js
import * as THREE from "three";
import { noGlobo } from "./globo.js";
import { desenharMapa } from "./mapa.js";
import { cena, camera, controles, sol } from "./palco.js";

const globo = new THREE.Group();
globo.add(new THREE.Mesh(
  new THREE.SphereGeometry(1, 64, 48),
  new THREE.MeshStandardMaterial({ map: await desenharMapa("/paises-110m.json"), roughness: 0.8 }),
));
cena.add(globo);

const cidades = {
  "São Paulo": [-23.55, -46.63], Recife: [-8.05, -34.9], Lisboa: [38.72, -9.14],
  Luanda: [-8.84, 13.23], "Nova York": [40.71, -74.0],
};
const marca = new THREE.SphereGeometry(0.014, 12, 8);
for (const [lat, lon] of Object.values(cidades)) {
  const ponto = new THREE.Mesh(marca, new THREE.MeshBasicMaterial({ color: "gold" }));
  ponto.position.copy(noGlobo(lat, lon));
  globo.add(ponto);
}

function arco(origem, destino) {
  const a = noGlobo(...cidades[origem]);
  const b = noGlobo(...cidades[destino]);
  const angulo = a.angleTo(b);
  const meio = a.clone().add(b).normalize().multiplyScalar(1 + angulo * 0.45); // longe sobe mais
  const curva = new THREE.QuadraticBezierCurve3(a, meio, b);
  globo.add(new THREE.Mesh(new THREE.TubeGeometry(curva, 48, 0.005, 6), new THREE.MeshBasicMaterial({ color: "tomato" })));
  console.log(`${origem} a ${destino}: ${Math.round(angulo * 6371)} km`);
}
for (const destino of ["Recife", "Lisboa", "Luanda", "Nova York"]) arco("São Paulo", destino);

camera.position.copy(noGlobo(8, -32, 3.1));
sol.position.copy(noGlobo(30, -50, 5));
controles.enablePan = false;
```

A distância saiu de graça. O **ângulo** entre dois pontos, em radianos, vezes o raio da Terra em quilômetros, dá o caminho pela superfície:

```text console
países desenhados: 177
São Paulo a Recife: 2129 km
São Paulo a Lisboa: 7949 km
São Paulo a Luanda: 6552 km
São Paulo a Nova York: 7685 km
```

A distância real de avião de São Paulo a Lisboa fica perto de 7.900 km. Conferir um número conhecido é o melhor teste da fórmula.

## Muitos pontos

| Quantidade | Use |
| --- | --- |
| Até cem marcas | Uma `Mesh` para cada, com geometria dividida |
| Milhares | `InstancedMesh`, com a matriz virada para fora |
| Centenas de milhares | `Points`, ou uma textura de calor pintada no canvas |

Para uma barra que **sai** da superfície, ponha no ponto e aponte para fora com `barra.lookAt(0, 0, 0)`. A frente dela fica virada para o centro, e a barra cresce no sentido contrário.

Uma marca do outro lado do planeta não deve aparecer. Como o globo é sólido, a própria esfera a esconde. Já um rótulo de HTML não é escondido por ninguém: mostre só quando o ponto estiver virado para a câmera, com um [produto escalar](/conceitos/produtos-de-vetores-no-threejs).

## Pronto para usar

As bibliotecas **three-globe** e **globe.gl**, da mesma pessoa, trazem pontos, arcos, anéis e países prontos, a partir de uma lista de dados. Para um painel comum, elas economizam dias. Aqui elas não foram executadas.

```ramos
Globo ou mapa?
Rotas entre continentes -> globo
Abertura de uma página institucional -> globo
Entregas em uma cidade -> mapa
Comparar o tamanho de estados -> mapa plano, com cores
```

> [!nao] As cidades caem no mar
>
> A textura tem a emenda em outro lugar, ou latitude e longitude estão trocadas. Muitos arquivos, como o GeoJSON, escrevem a **longitude primeiro**. Marque a sua cidade e olhe: se caiu espelhada, falta um sinal.

> [!atencao] Leve em conta o peso
>
> O arquivo de contornos usado aqui tem 108 kB, com poucos detalhes, e basta para um globo inteiro. O detalhado passa de 700 kB, e ninguém vê a diferença de longe.
