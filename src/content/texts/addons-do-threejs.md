> [!definicao]
>
> **Addons** são módulos extras do próprio Three.js: controles de câmera, leitores de arquivos, efeitos e geometrias menos comuns. Eles já estão no pacote que você instalou, mas cada um precisa do seu `import`.

> [!analogia] Os acessórios do liquidificador
>
> Na caixa vêm o motor e o copo. Vêm também a **lâmina de gelo, o coador e a tampa medidora**, em um saquinho. Não é preciso comprar. Mas eles não se encaixam sozinhos: você pega o que a receita pede.

```animacao
acessorios-do-liquidificador-threejs
```

## Importar

```js cena.js
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { cena } from "./palco.js";

const dado = new THREE.Mesh(
  new RoundedBoxGeometry(1.5, 1.5, 1.5, 6, 0.25),
  new THREE.MeshStandardMaterial({ color: "ivory" }),
);
cena.add(dado);
```

Aparece um cubo de cantos arredondados. `RoundedBoxGeometry` não existe em `THREE.`: ela vem do addon.

Três detalhes do endereço:

- As **chaves** em volta do nome são obrigatórias.
- O caminho inclui a **pasta** e o **arquivo**.
- O final `.js` não pode faltar.

Sem o `.js`, o Node responde assim:

```js errado.js
import { OrbitControls } from "three/addons/controls/OrbitControls";
```

Rodando `node errado.js`:

```text erro
Error [ERR_MODULE_NOT_FOUND]: Cannot find module 'node_modules/three/examples/jsm/controls/OrbitControls'
```

## O que há na caixa

```text pastas mais usadas
controls/: 9 arquivos
loaders/: 73 arquivos
geometries/: 9 arquivos
helpers/: 14 arquivos
environments/: 3 arquivos
postprocessing/: 24 arquivos
utils/: 23 arquivos
math/: 11 arquivos
objects/: 13 arquivos
physics/: 3 arquivos
webxr/: 13 arquivos
```

| Pasta | O que você vai buscar |
| --- | --- |
| `controls/` | `OrbitControls`, `PointerLockControls`, `DragControls` |
| `loaders/` | `GLTFLoader`, `DRACOLoader`, `HDRLoader`, `FontLoader` |
| `geometries/` | `RoundedBoxGeometry`, `TextGeometry` |
| `helpers/` | `VertexNormalsHelper`, `ViewHelper` |
| `environments/` | `RoomEnvironment`, uma sala pronta para dar reflexos |
| `postprocessing/` | `EffectComposer` e os efeitos do `WebGLRenderer` |
| `tsl/` | Efeitos do `WebGPURenderer` |
| `utils/` | `BufferGeometryUtils`, `SkeletonUtils` |

## `three/addons` ou `three/examples/jsm`?

São a **mesma pasta**. `three/addons/` é o nome novo e recomendado. O antigo continua funcionando, e você o verá em muito código.

Já `examples/js`, sem o `m`, foi removida em 2022.

## Por que não vem tudo junto

O peso. Há leitor de arquivos de CAD, de blocos do MagicaVoxel e de moléculas: quase ninguém usa todos. Importando um a um, só o que você usa entra no site.

Existe um arquivo que reúne todos, `three/addons`, sem caminho depois. Ele é prático em um teste. Em um projeto, prefira o caminho completo.

## Addons vêm e vão

O núcleo muda com cuidado. Os addons mudam mais. Na r188, por exemplo, saíram `SSAOPass`, `GTAOPass`, `SSRPass`, `Refractor`, `Water2` e outros, e a orientação para os efeitos é usar o `WebGPURenderer`. Se um `import` parar de funcionar depois de uma atualização, procure o nome no [guia de migração](/conceitos/versoes-do-threejs).

## E os pacotes de fora

Estes **não** são addons. Cada um tem a própria instalação e o próprio dono:

| Pacote | Para quê |
| --- | --- |
| `@dimforge/rapier3d-compat` | Física |
| `three-mesh-bvh` | Clique e colisão rápidos em malhas grandes |
| `three-bvh-csg` | [Somar e subtrair formas](/conceitos/csg-no-threejs) |
| `troika-three-text` | Texto nítido na cena |
| `@react-three/fiber` | Three.js dentro do React |

> [!nao] Copiar o arquivo do addon para dentro do projeto
>
> Ele fica parado no tempo e quebra na próxima atualização. Copie só quando for **modificar** o código, e anote de qual versão veio.

> [!atencao] Os addons são ótimos exemplos
>
> O código de `OrbitControls.js` está no seu `node_modules`, comentado e sem redução. Quando quiser saber como se faz uma câmera que gira, abra e leia.
