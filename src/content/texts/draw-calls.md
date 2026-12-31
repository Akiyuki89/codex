> [!definicao]
>
> Uma **draw call** é um pedido: "desenhe esta geometria, com este material". O Three.js faz um para cada malha visível. Antes de cada um há preparo: conferir o material, enviar a posição, trocar a textura. Esse preparo custa quase o **mesmo** para uma caixa e para um castelo.

> [!analogia] A bandeirada do táxi
>
> Mal você senta, o taxímetro já marca seis reais. Uma corrida longa dilui a bandeirada. Dez corridas de um quarteirão pagam **dez** bandeiradas e quase nenhum caminho. O segredo para gastar menos não é andar menos: é fazer menos corridas.

```animacao
bandeirada-do-taxi-threejs
```

## A mesma imagem, 1.000 ou 1 pedido

```js cena.js
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { cena, camera, renderer, controles } from "./palco.js";

const forma = new THREE.BoxGeometry(0.09, 0.09, 0.09);
const tinta = new THREE.MeshStandardMaterial({ color: "coral" });
const lugares = Array.from({ length: 1000 }, (_, i) => [(i % 40) * 0.12 - 2.35, Math.floor(i / 40) * 0.12 - 1.45, 0]);

const separados = new THREE.Group();
for (const lugar of lugares) {
  const cubo = new THREE.Mesh(forma, tinta);
  cubo.position.set(...lugar);
  separados.add(cubo);
}
const juntos = new THREE.Mesh(mergeGeometries(lugares.map((l) => forma.clone().translate(...l))), tinta);
const copias = new THREE.InstancedMesh(forma, tinta, 1000);
lugares.forEach((l, i) => copias.setMatrixAt(i, new THREE.Matrix4().makeTranslation(...l)));

camera.position.set(0, 0, 4.6);
controles.update();
for (const [nome, objeto] of Object.entries({ separados, juntos, copias })) {
  cena.add(objeto);
  renderer.render(cena, camera);
  const { calls, triangles } = renderer.info.render;
  console.log(nome.padEnd(10), "| pedidos:", String(calls).padStart(4), "| triângulos:", triangles);
  cena.remove(objeto);
}
cena.add(copias);
```

No console:

```text console
separados  | pedidos: 1000 | triângulos: 12000
juntos     | pedidos:    1 | triângulos: 12000
copias     | pedidos:    1 | triângulos: 12000
```

Os três desenham a **mesma** parede de cubinhos, com os mesmos triângulos. Só a conversa muda.

## O que gera um pedido

- Cada **malha** visível, uma vez.
- Malha com **vários materiais**: um pedido por material.
- Material transparente de dois lados: **dois** pedidos.
- Cada luz com **sombra**: mais um pedido por objeto que faz sombra. Luz pontual: até seis, um por lado.
- Cada **passe** que desenha a cena de novo, como espelho e contorno.

Uma cena com 200 objetos e uma luz com sombra faz perto de 400 pedidos. Com uma lanterna, mais 200.

## Como diminuir

```ramos
Tenho objetos demais. O que eles são?
Iguais, em lugares diferentes -> InstancedMesh
Diferentes, com o mesmo material -> BatchedMesh
Parados para sempre, mesmo material -> juntar em uma geometria
Peças de um modelo com dez materiais -> uma textura atlas, um material só
Fora da vista ou longe -> não desenhar, ou trocar por algo menor
```

| Técnica | Cada um se mexe? | Formas diferentes? | Memória |
| --- | --- | --- | --- |
| [Juntar geometrias](/conceitos/juntar-geometrias) | Não | Sim | Multiplica |
| [InstancedMesh](/conceitos/instancedmesh) | Sim | Não | Mínima |
| [BatchedMesh](/conceitos/batchedmesh) | Sim | Sim | Uma de cada forma |

## Quantos são muitos?

Depende do processador, e não da placa. Como ponto de partida: até **100** ninguém sente; **500** já pede atenção no celular; acima de **2.000**, trabalho para reduzir em qualquer aparelho. O `WebGPURenderer` baixa o preço de cada pedido, e não o faz sumir.

O jeito honesto é medir com o [teste da janela](/conceitos/gargalo-de-cpu-ou-gpu). Se encolher a janela não ajuda e o `calls` está alto, é isto.

## Materiais também contam

Trocar de material entre um pedido e outro obriga a placa a trocar de programa e de textura. O Three.js já **ordena** os objetos opacos para agrupar os iguais. Ajude: crie o material uma vez, e use a mesma variável em todas as malhas. Cor diferente não exige material diferente: instâncias aceitam cor por cópia, e malhas juntas, cor por vértice.

> [!nao] Juntei tudo em uma malha e ficou pior
>
> Uma malha gigante está **sempre** na tela: a placa processa a cidade inteira para mostrar uma rua. Junte por região, em blocos, e o Three.js descarta os que estão fora da vista.

> [!atencao] Olhe o modelo antes do código
>
> Um carro exportado com cada parafuso separado são 900 pedidos. Dez minutos no Blender, juntando as peças que nunca se separam, valem mais que qualquer truque aqui.
