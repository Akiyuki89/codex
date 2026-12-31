> [!definicao]
>
> O **Blender** é um programa gratuito de modelagem 3D, e já vem com o exportador de glTF. Levar um modelo dele para a web é arrumar a casa, exportar em **GLB** e refazer a luz na página.

> [!analogia] A receita da avó
>
> O bolo dela saía perfeito. Na sua casa, com a **mesma receita**, fica diferente: outro forno, outra forma, outro fogão. A massa está certa. É preciso ajustar o **forno**. O modelo é a massa, e a luz da página é o forno.

```animacao
receita-da-avo-threejs
```

Este artigo descreve telas do Blender 4 e 5, segundo o manual oficial. Os nomes em inglês são os do programa.

## 1. Arrumar

| Faça | Por quê |
| --- | --- |
| `Ctrl+A`, *All Transforms* | A escala e a rotação viram parte da forma, e o código recebe tudo em 1 e 0 |
| Ponto de origem no lugar certo | É em volta dele que a peça gira: a porta, na dobradiça |
| Nome em cada peça | `porta_esquerda` em vez de `Cube.017` |
| Apagar o que não aparece | Peça escondida também pesa |
| *Shift+N* no modo de edição | Vira para fora as faces do avesso |

A medida do Blender é o **metro**, a mesma do glTF. Uma cadeira deve ter perto de 1, e não 100.

## 2. Material

O exportador entende o **Principled BSDF** e traduz para o material PBR do glTF:

| No Blender | No Three.js |
| --- | --- |
| *Base Color* | `color` e `map` |
| *Metallic* e *Roughness* | `metalness` e `roughness` |
| *Normal Map* | `normalMap` |
| *Emission* | `emissive` |
| *Alpha* | `opacity` |
| *Transmission* e *Coat* | `transmission` e `clearcoat` |

Texturas geradas por conta, como *Noise* e *Voronoi*, **não passam**. Elas são programas, e não imagens. Transforme em imagem com o *Bake* do Cycles. Misturas de vários shaders também precisam virar um só.

## 3. Exportar

Em *File > Export > glTF 2.0*:

- *Format*: **glTF Binary (.glb)**.
- *Limit to*: marque *Selected Objects*, para não levar a câmera e as luzes.
- *Transform > +Y Up*: deixe ligado.
- *Mesh > Apply Modifiers*: ligue, ou o *Mirror* e o *Subdivision* ficam para trás.
- *Animation*: ligue só se houver.

Salve como predefinição no alto da janela. Na próxima vez, é um clique.

## 4. Abrir na página

Aqui o modelo ganha luz. Sem ela, o material PBR fica sem vida:

```js cena.js
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { cena, camera, renderer, controles, sol } from "./palco.js";

// parecido com a vista "Material Preview" do Blender: luz de estúdio em volta
const gerador = new THREE.PMREMGenerator(renderer);
cena.environment = gerador.fromScene(new RoomEnvironment(), 0.04).texture;
sol.intensity = 0.3;
renderer.toneMapping = THREE.AgXToneMapping; // o padrão do Blender desde a 4.0
renderer.toneMappingExposure = 0.6;

const { scene } = await new GLTFLoader().loadAsync("/abacate.glb");
scene.scale.setScalar(40);
cena.add(scene);

camera.position.set(1.5, 1.8, 4);
controles.target.set(0, 1.2, 0);
```

Aparece um abacate cortado, com brilho suave na casca. Troque o arquivo pelo seu.

## Por que ficou diferente

```ramos
O que está diferente?
Mais escuro ou sem reflexo -> faltou mapa de ambiente
Cores lavadas ou fortes demais -> tone mapping diferente
Faces sumidas -> normais viradas
Preto em uma parte -> textura gerada que não virou imagem
Gigante, deitado ou longe -> escala e rotação não aplicadas
```

O Cycles calcula a luz batendo em tudo, muitas vezes, durante minutos. A página tem **milésimos** por quadro. Para chegar perto da imagem do Cycles, grave a luz em textura, como em [luz assada](/conceitos/lightmap).

## O eixo

No Blender, **Z** aponta para cima. No Three.js, é o **Y**. Com *+Y Up* ligado, o exportador converte sozinho. O que está à frente no Blender, em Y negativo, olha para Z positivo na página, que é de onde a câmera costuma ver.

Quem copia posições à mão precisa trocar: `(x, y, z)` no Blender vira `(x, z, -y)` no código.

## Exportar sem abrir o programa

Para muitos arquivos, o Blender roda pelo terminal, sem janela, com um pequeno roteiro em Python:

```bash
blender cadeira.blend --background --python-expr "import bpy; bpy.ops.export_scene.gltf(filepath='cadeira.glb')"
```

> [!nao] O modelo aparece sem as cores
>
> Você estava na vista *Solid*, que mostra uma cor de trabalho. Ela não faz parte do material. Confira na vista *Material Preview*: o que aparece ali é o que será exportado.

> [!atencao] Exporte cedo
>
> Mande para a página uma versão feia, com cubos no lugar das peças, no **primeiro dia**. Você descobre a escala, o eixo e os nomes errados enquanto corrigir ainda é rápido.
