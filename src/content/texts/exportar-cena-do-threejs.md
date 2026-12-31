> [!definicao]
>
> O Three.js também **grava** modelos. Os exportadores dos addons pegam um objeto da cena e devolvem um arquivo em memória. Um pequeno truque do navegador transforma esse arquivo em um **download**.

> [!analogia] O castelo de areia
>
> A maré vai levar. Você joga **gesso** por cima, espera e leva para casa um castelo duro, que fica na estante e pode ser copiado. Vai a forma. O barulho do mar e o sol da tarde, não.

```animacao
castelo-de-gesso-threejs
```

## Baixar o que está na tela

```js cena.js
import * as THREE from "three";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import { STLExporter } from "three/addons/exporters/STLExporter.js";
import { cena, camera, controles } from "./palco.js";

// um castelo feito por código
const castelo = new THREE.Group();
castelo.name = "castelo";
const areia = new THREE.MeshStandardMaterial({ name: "areia", color: "sandybrown", roughness: 1 });
const muro = new THREE.Mesh(new THREE.BoxGeometry(2, 0.8, 2), areia);
muro.position.y = 0.4;
castelo.add(muro);
for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
  const torre = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 1.4, 24), areia);
  torre.position.set(x, 0.7, z);
  const topo = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.5, 24), areia);
  topo.position.y = 0.95;
  torre.add(topo);
  castelo.add(torre);
}
cena.add(castelo, new THREE.GridHelper(6, 6, "gray", "dimgray"));
camera.position.set(3, 3, 5);
controles.target.set(0, 0.6, 0);

function baixar(conteudo, nome) {
  const endereco = URL.createObjectURL(new Blob([conteudo]));
  const link = document.createElement("a");
  link.href = endereco;
  link.download = nome;
  link.click();
  setTimeout(() => URL.revokeObjectURL(endereco), 1000);
}

function botao(texto, acao) {
  const b = document.createElement("button");
  b.textContent = texto;
  b.style.cssText = "position:relative;z-index:1;margin:12px 0 0 12px;font-size:1rem";
  b.addEventListener("click", acao);
  document.body.prepend(b);
}
botao("Baixar GLB", async () => {
  const dados = await new GLTFExporter().parseAsync(castelo, { binary: true });
  baixar(dados, "castelo.glb");
});
botao("Baixar STL", () => {
  castelo.updateMatrixWorld(true);
  baixar(new STLExporter().parse(castelo, { binary: true }), "castelo.stl");
});
```

Dois botões ficam sobre o castelo. Cada um baixa um arquivo.

## Conferir o que saiu

O GLB baixado abre no Blender, em visualizadores e no próprio Three.js. Dá para espiar o conteúdo com Node:

```js espiar.js
import { readFileSync } from "node:fs";

const glb = readFileSync("castelo.glb");
const gltf = JSON.parse(glb.toString("utf8", 20, 20 + glb.readUInt32LE(12)));
console.log("GLB:", glb.length, "bytes |", gltf.nodes.length, "objetos |", gltf.meshes.length, "malhas | material:", gltf.materials[0].name);

const stl = readFileSync("castelo.stl");
console.log("STL:", stl.length, "bytes |", stl.readUInt32LE(80), "triângulos, sem nomes, sem cor");
```

```bash
node espiar.js
```

```text saída
GLB: 45320 bytes | 10 objetos | 9 malhas | material: areia
STL: 29484 bytes | 588 triângulos, sem nomes, sem cor
```

O GLB guardou a árvore, os nomes e o material. O STL guardou uma lista de triângulos.

## Qual formato

| Para | Exportador |
| --- | --- |
| Blender, outro site, guardar | `GLTFExporter` |
| Impressora 3D | `STLExporter` |
| Realidade aumentada no iPhone | `USDZExporter` |
| Nuvem de pontos com cor | `PLYExporter` |
| Programas antigos | `OBJExporter` |

## O que não passa

| Na cena | No arquivo |
| --- | --- |
| `MeshStandardMaterial` e `MeshPhysicalMaterial` | Passam bem |
| Outros materiais | Viram uma aproximação |
| Shader próprio | Não passa |
| Neblina, fundo, sombras, tone mapping | Não passam |
| Animações | Só se você der a lista em `animations` |
| Objeto com `visible = false` | Fica de fora, a não ser com `onlyVisible: false` |

Exporte um **grupo** com o que interessa, e não a cena inteira. Senão a grade e o ajudante de luz vão junto.

## Para imprimir em 3D

A impressora é mais exigente que a tela:

- **Medida.** O STL não diz a unidade, e os programas de impressão leem **milímetros**. Um castelo de 2 unidades sai com 2 milímetros. Aumente a escala antes.
- **Fechado.** A peça precisa ser um sólido, sem buracos nem folhas sem espessura.
- **Sem peças atravessadas.** O muro e as torres do exemplo se cruzam. Una com [operações de corte e soma](/conceitos/csg-no-threejs), ou deixe o programa de impressão resolver.
- **De pé.** Muitos programas usam Z para cima. Gire 90 graus no X.

## Guardar para continuar depois

Um modelo é o **resultado**. Para a pessoa voltar e continuar editando, guarde a **receita**: um JSON pequeno com as escolhas, como `{ cor: "azul", torres: 4 }`. Ele pesa bytes, cabe no endereço da página e permite mudar de ideia.

> [!nao] "FileReader is not defined" no Node
>
> O `GLTFExporter` foi feito para o navegador e usa peças que só existem lá. Exporte na página, ou use o [glTF Transform](/conceitos/gltf-transform) para montar arquivos no servidor.

> [!atencao] Dê nome a tudo
>
> `objeto.name` e `material.name` vão para o arquivo. Quem abrir no Blender vai ver "torre" e "areia", e não quarenta "mesh_12".
