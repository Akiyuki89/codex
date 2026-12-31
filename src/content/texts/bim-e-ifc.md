> [!definicao]
>
> **BIM** é um jeito de projetar prédios em que cada peça carrega **informação**: esta parede tem 10 cm, resiste 60 minutos ao fogo, fica no térreo. O **IFC** é o formato aberto que leva isso de um programa a outro. Abrir um IFC no Three.js é mostrar o desenho **sem perder a ficha** de cada peça.

> [!analogia] A casa de bonecas com etiquetas
>
> De longe, é uma casinha bonita. De perto, cada parede tem uma etiqueta presa: material, medida, quem instalou, quando pintar de novo. Um modelo 3D comum é a casinha **sem etiquetas**. No IFC, as etiquetas são o que importa, e o desenho é o jeito de chegar a elas.

```animacao
casa-com-etiquetas-threejs
```

## O arquivo por dentro

O IFC é um texto, com uma informação por linha. Estas são de uma casa de exemplo, com cinco peças em pé e um piso:

```bash
grep -E "IFCDOOR|IFCPROPERTYSINGLE" casa.ifc
```

```text saída
#95=IFCDOOR('0CODEX0000000000000011',$,'Porta da frente',$,$,#94,#91,$,2.1,0.9,.DOOR.,.SINGLE_SWING_LEFT.,$);
#97=IFCPROPERTYSINGLEVALUE('FireRating',$,IFCLABEL('60 min'),$);
```

O `#` é o número da linha, e uma linha aponta para outras por ele. A porta aponta para o lugar dela e para a forma. Um prédio de verdade tem milhões de linhas assim.

## Ler as fichas

O **web-ifc** é a biblioteca aberta que entende esse texto. Ela roda no Node e no navegador:

```js fichas.mjs
import fs from "node:fs";
import * as WebIFC from "web-ifc";

const leitor = new WebIFC.IfcAPI();
await leitor.Init();
const modelo = leitor.OpenModel(new Uint8Array(fs.readFileSync("casa.ifc")));

for (const tipo of ["IFCWALL", "IFCDOOR", "IFCSLAB"]) {
  const numeros = leitor.GetLineIDsWithType(modelo, WebIFC[tipo]);
  for (let i = 0; i < numeros.size(); i++) {
    const peca = leitor.GetLine(modelo, numeros.get(i));
    const grupos = await leitor.properties.getPropertySets(modelo, numeros.get(i), true);
    const dados = grupos.flatMap((g) => g.HasProperties.map((p) => `${p.Name.value} = ${p.NominalValue.value}`));
    console.log(tipo.padEnd(8), String(numeros.get(i)).padStart(3), peca.Name.value, dados.length ? `(${dados.join(", ")})` : "");
  }
}
leitor.CloseModel(modelo);
```

Rode com o Node:

```bash
node fichas.mjs
```

```text saída
IFCWALL   51 Parede do fundo (FireRating = 60 min)
IFCWALL   62 Parede da esquerda 
IFCWALL   73 Parede da direita 
IFCWALL   84 Parede da frente 
IFCDOOR   95 Porta da frente 
IFCSLAB   40 Piso 
```

## Desenhar e clicar

No navegador, a mesma biblioteca entrega a forma de cada peça: pontos, faces, cor e lugar. O que importa é guardar o **número** da peça na malha:

```js cena.js
import * as THREE from "three";
import * as WebIFC from "web-ifc";
import { cena, camera, renderer, controles } from "./palco.js";

const leitor = new WebIFC.IfcAPI();
leitor.SetWasmPath("/node_modules/web-ifc/", true); // onde está o arquivo .wasm
await leitor.Init();
const bytes = await (await fetch("/casa.ifc")).arrayBuffer();
const modelo = leitor.OpenModel(new Uint8Array(bytes));

leitor.StreamAllMeshes(modelo, (peca) => {
  for (let i = 0; i < peca.geometries.size(); i++) {
    const { geometryExpressID, flatTransformation, color } = peca.geometries.get(i);
    const dados = leitor.GetGeometry(modelo, geometryExpressID);
    const pontos = leitor.GetVertexArray(dados.GetVertexData(), dados.GetVertexDataSize());
    const faces = leitor.GetIndexArray(dados.GetIndexData(), dados.GetIndexDataSize());

    const mistura = new THREE.InterleavedBuffer(pontos.slice(), 6); // posição e normal, juntas
    const forma = new THREE.BufferGeometry();
    forma.setAttribute("position", new THREE.InterleavedBufferAttribute(mistura, 3, 0));
    forma.setAttribute("normal", new THREE.InterleavedBufferAttribute(mistura, 3, 3));
    forma.setIndex([...faces]);

    const tinta = new THREE.MeshStandardMaterial({ color: new THREE.Color(color.x, color.y, color.z) });
    const malha = new THREE.Mesh(forma, tinta);
    malha.applyMatrix4(new THREE.Matrix4().fromArray(flatTransformation));
    malha.userData.numero = peca.expressID; // a ponte entre o desenho e a ficha
    cena.add(malha);
  }
});

const raio = new THREE.Raycaster();
renderer.domElement.addEventListener("click", (evento) => {
  const mouse = new THREE.Vector2((evento.clientX / innerWidth) * 2 - 1, 1 - (evento.clientY / innerHeight) * 2);
  raio.setFromCamera(mouse, camera);
  const [toque] = raio.intersectObjects(cena.children);
  if (!toque) return;
  toque.object.material.emissive.set("#803010");
  const { numero } = toque.object.userData;
  console.log("peça", numero, "|", leitor.GetLine(modelo, numero).Name.value);
});

cena.background = new THREE.Color("#cfe0ee");
camera.position.set(6, 6, 9);
controles.target.set(3, 1, -2);
```

Um clique na porta:

```text console
peça 95 | Porta da frente
```

A biblioteca já entrega a casa com o Y para cima, embora o IFC use o Z.

## O que um visualizador precisa ter

| Recurso | Onde está nesta trilha |
| --- | --- |
| Cortar o prédio ao meio | [Recorte com planos](/conceitos/recorte-com-planos) |
| Esconder por tipo ou por andar | Um grupo para cada, com `visible` |
| Medir entre dois pontos | Dois cliques com o [Raycaster](/conceitos/raycaster) |
| Andar por dentro | [PointerLockControls](/conceitos/pointerlockcontrols) |
| Ver só as paredes sem resistência ao fogo | Filtro pelas fichas, e cor por resultado |

A **That Open Engine**, da mesma equipe do web-ifc, traz tudo isso pronto em componentes. Aqui ela não foi executada.

## Obra grande

```ramos
Como abrir este arquivo?
Uma casa, alguns MB -> direto no navegador
Um prédio, dezenas de MB -> no navegador, em um Web Worker
Um hospital, centenas de MB -> converta antes, no servidor
Só preciso do desenho, sem fichas -> exporte glTF do programa de projeto
```

A conversão separa as duas partes: a geometria vira glTF ou 3D Tiles, junta e comprimida, e as fichas vão para um banco de dados, com o **número** ligando uma à outra. O arquivo original não vai para o navegador.

> [!nao] O modelo aparece longe, tremendo, ou nem aparece
>
> Muitos projetos usam coordenadas do terreno, com números enormes. Passe `{ COORDINATE_TO_ORIGIN: true }` no `OpenModel`, e o prédio vem para perto do zero.

> [!atencao] Planta também é segredo
>
> Um IFC mostra saídas, cofres, câmeras e nomes de quem projetou. Só entregue a quem pode ver, atrás de login, e tire o que não precisa ir antes de publicar.
