> [!definicao]
>
> **Fallback** é o plano B automático. Se o navegador não tem WebGPU, o `WebGPURenderer` liga o motor de **WebGL 2** e traduz os seus shaders para ele. A maior parte da cena nem percebe. Alguns recursos **só existem** no WebGPU, e aí quem decide é você.

> [!analogia] O gerador do prédio
>
> Faltou luz, e o gerador entrou sozinho. Elevador, corredor e geladeira continuam. O **chuveiro elétrico**, não: ele não dá conta. O prédio organizado já deixou avisado na portaria o que funciona no gerador. Ninguém descobre no banho.

```animacao
gerador-do-predio-threejs
```

## Uma cena que se adapta

```js cena.js
import * as THREE from "three/webgpu";
import { hash, instanceIndex, mix, color } from "three/tsl";
import { renderer, cena, aCadaQuadro } from "./palco-gpu.js";

const temWebGPU = renderer.backend.isWebGPUBackend === true;
const quantos = temWebGPU ? 4000 : 800; // menos enfeite no plano B
console.log(temWebGPU ? "motor: WebGPU" : "motor: WebGL 2", "| cubinhos:", quantos);

const material = new THREE.MeshStandardNodeMaterial();
material.colorNode = mix(color("royalblue"), color("gold"), hash(instanceIndex)); // vale nos dois
const cubinhos = new THREE.InstancedMesh(new THREE.BoxGeometry(0.09, 0.09, 0.09), material, quantos);
const posicao = new THREE.Vector3(), matriz = new THREE.Matrix4();
for (let i = 0; i < quantos; i++) {
  posicao.randomDirection().multiplyScalar(1 + Math.random() * 0.7);
  cubinhos.setMatrixAt(i, matriz.makeTranslation(posicao));
}
cena.add(cubinhos);
aCadaQuadro((segundos) => { cubinhos.rotation.y = segundos * 0.3; });
```

No plano B, o console mostra:

```text console
motor: WebGL 2 | cubinhos: 800
```

E no navegador com WebGPU:

```text console
motor: WebGPU | cubinhos: 4000
```

A mesma nuvem de cubinhos, mais rala no plano B. As cores vêm de um nó, e ninguém escreveu duas versões do shader.

## O que continua e o que não

| Recurso | No plano B |
| --- | --- |
| Materiais comuns e com nós | Sim |
| `InstancedMesh`, sombras, neblina | Sim |
| Efeitos do `RenderPipeline` | A maioria |
| Compute que escreve no **próprio** elemento | Sim |
| Compute que lê o **vizinho** | Sim, com `.setPBO(true)` |
| Contadores atômicos | Não |
| Textura em que o shader escreve (`textureStore`) | Não |
| Código escrito em WGSL (`wgslFn`) | Não |

O que não funciona nem sempre avisa com clareza: costuma aparecer como um erro de compilação do shader. Descubra **antes**, com o teste do próximo item.

## Perguntar antes de criar

Às vezes a decisão vem cedo: baixar ou não a versão pesada da página. O addon responde sem montar renderizador:

```js decidir.js
import WebGPU from "three/addons/capabilities/WebGPU.js";

if (WebGPU.isAvailable()) {
  console.log("carrega a experiência com simulação");
} else {
  console.log("carrega a versão leve");
}
```

Em um navegador sem WebGPU, a resposta é:

```text console
carrega a versão leve
```

## Até o fim da escada

**Do melhor para o garantido**

```fluxo
WebGPU -> tudo ligado
WebGL 2 -> a mesma cena, com menos enfeite
Nem um nem outro -> uma imagem e o texto
```

O último degrau é o mesmo do artigo sobre o [plano B sem 3D](/conceitos/plano-b-sem-3d): se `await renderer.init()` falhar, mostre a foto do produto.

```js trecho
import * as THREE from "three/webgpu";

const renderer = new THREE.WebGPURenderer();
try {
  await renderer.init();
  document.body.append(renderer.domElement);
} catch (erro) {
  const foto = new Image();
  foto.src = "/produto.png";
  foto.alt = "Tênis azul visto de lado";
  document.body.append(foto);
}
```

> [!nao] "No meu computador funciona"
>
> O seu tem WebGPU. O plano B é outro programa, com outro tradutor de shader, e só quebra na máquina dos outros. Rode com `forceWebGL: true` uma vez por semana.

> [!atencao] Um aviso não ajuda ninguém
>
> "Atualize o seu navegador" manda embora quem está em um celular da empresa ou antigo. A cena mais simples, sem mensagem alguma, atende melhor. Guarde o aviso para quando o site **não** existe sem a simulação.
