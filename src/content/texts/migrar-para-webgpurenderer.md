> [!definicao]
>
> Migrar é trocar o renderizador de um projeto **que já funciona**. A maior parte não muda. Três coisas mudam de verdade: os **shaders** escritos à mão, os **efeitos** de tela e os remendos feitos por dentro dos materiais.

> [!analogia] O fogão de indução
>
> Você troca o fogão a gás por um de indução. A receita, a mesa e os pratos continuam. Mas algumas **panelas** não funcionam: a de alumínio nem esquenta. Ninguém joga a cozinha fora. Você passa um ímã em cada panela, separa as que não grudam e resolve **só essas**.

```animacao
fogao-de-inducao-threejs
```

## O ímã: achar as panelas

Este programa procura nos arquivos do projeto o que não passa:

```js procurar.js
import { readdirSync, readFileSync } from "node:fs";

const troca = {
  "ShaderMaterial": "MeshBasicNodeMaterial com fragmentNode",
  "onBeforeCompile": "colorNode, positionNode e outros",
  "EffectComposer": "RenderPipeline",
  "WebGLRenderTarget": "RenderTarget",
  "WebGLCubeRenderTarget": "CubeRenderTarget",
  "getContext(": "renderer.backend, só se for inevitável",
};
for (const arquivo of readdirSync("src")) {
  readFileSync(`src/${arquivo}`, "utf8").split("\n").forEach((linha, n) => {
    for (const [velho, novo] of Object.entries(troca)) {
      if (linha.includes(velho)) console.log(`${arquivo}:${n + 1}  ${velho} -> ${novo}`);
    }
  });
}
```

```bash
node procurar.js
```

```text saída
agua.js:2  ShaderMaterial -> MeshBasicNodeMaterial com fragmentNode
efeitos.js:1  EffectComposer -> RenderPipeline
efeitos.js:2  EffectComposer -> RenderPipeline
```

Neste projeto de exemplo, com três arquivos, um não aparece na lista: `casa.js` passa direto.

## O mapa

| No WebGLRenderer | No WebGPURenderer |
| --- | --- |
| `MeshStandardMaterial` e os outros comuns | Iguais |
| Modelos glTF, texturas, animações, sombras | Iguais |
| `Points` com `size` | Ponto de 1 pixel: use `Sprite` com `SpriteNodeMaterial` |
| Linha com `linewidth` | `Line2` da pasta `lines/webgpu` |
| `ShaderMaterial`, `RawShaderMaterial` | Reescrever em TSL |
| `onBeforeCompile` | Encaixes com nome: `colorNode`, `positionNode`, `roughnessNode` |
| `EffectComposer` e passes | `RenderPipeline` e nós de efeito |
| `Reflector`, `Water` | `reflector()` da TSL, `WaterMesh` |
| `renderer.capabilities`, `renderer.extensions` | Não existem |

## O erro que aparece

```js erro.js
import * as THREE from "three/webgpu";
import { cena } from "./palco-gpu.js";

const antigo = new THREE.ShaderMaterial({
  fragmentShader: "void main() { gl_FragColor = vec4(1.0, 0.5, 0.0, 1.0); }",
});
cena.add(new THREE.Mesh(new THREE.SphereGeometry(1), antigo));
```

O console avisa, uma vez:

```text console
THREE.NodeBuilder: Material "ShaderMaterial" is not compatible.
```

A página não cai. O objeto fica todo **preto**, e a pista está só no console. Por isso as fotos de antes e depois importam.

## A mesma ideia, do jeito novo

```js cena.js
import * as THREE from "three/webgpu";
import { color, mix, normalLocal, positionLocal, sin, time } from "three/tsl";
import { cena } from "./palco-gpu.js";

const material = new THREE.MeshStandardNodeMaterial({ roughness: 0.4 });
material.positionNode = positionLocal.add(normalLocal.mul(sin(positionLocal.y.mul(8).add(time.mul(2))).mul(0.06)));
material.colorNode = mix(color("crimson"), color("gold"), positionLocal.y.mul(0.5).add(0.5));
cena.add(new THREE.Mesh(new THREE.SphereGeometry(1.2, 96, 64), material));
```

Uma bola com anéis que ondulam, vermelha embaixo e dourada em cima, com luz e reflexo do material pronto. O que pedia um [`onBeforeCompile`](/conceitos/onbeforecompile) coube em dois encaixes.

## A ordem de menor susto

**Migrar sem parar o projeto**

```fluxo
Fotos -> uma de cada tela, com a versão atual
Import e classe -> three/webgpu, e await init
Rodar -> anotar o que sumiu
Materiais próprios -> um por vez, em TSL
Efeitos -> por último
Comparar -> as mesmas fotos, lado a lado
```

> [!nao] As cores ficaram um pouco diferentes
>
> Confira o **tone mapping** e os efeitos. No pipeline novo, a conversão de cor acontece no fim, uma vez só. Se um shader seu convertia a cor por conta própria, agora ela é convertida duas vezes e fica lavada.

> [!atencao] Migrar também pode ser não migrar
>
> Se o site está estável, usa muitos passes prontos e ninguém reclama, a troca é trabalho sem retorno. Guarde a energia para o **próximo** projeto, que já nasce com o renderizador novo.
