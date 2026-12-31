> [!definicao]
>
> **TSL** (*Three.js Shading Language*) é um jeito de escrever shaders com funções de JavaScript. Um **nó** é uma peça: um número, uma cor, uma multiplicação. Você liga as peças, e o Three.js **traduz** o conjunto para a língua da placa.

> [!analogia] A planta da casa
>
> O arquiteto desenha uma escada na planta. Ninguém **sobe** nessa escada. O desenho diz como ela será, e o pedreiro constrói depois, no terreno. `sin(time)` é escada na planta: naquela linha não existe seno nenhum calculado. Existe um **pedido** de seno.

```animacao
planta-da-casa-threejs
```

## A conta que não acontece

```js planta.js
import { float, time, sin } from "three/tsl";

const normal = Math.sin(1) * 0.5;       // JavaScript: calcula agora
const no = sin(time).mul(0.5);          // TSL: desenha a conta

console.log("JavaScript:", normal.toFixed(3));
console.log("TSL:", typeof no, "|", no.node ? no.node.type : no.type);
console.log("somar com + dá:", String(float(1) + float(2)).slice(0, 15) + "...");
```

```bash
node planta.js
```

```text saída
JavaScript: 0.421
TSL: object | OperatorNode
somar com + dá: [object Object]...
```

O primeiro é um número. O segundo é um **objeto** que descreve a conta. É também por isso que o `+` não serve: o JavaScript não sabe somar desenhos.

## Trocar os sinais por palavras

| Em JavaScript | Em TSL |
| --- | --- |
| `a + b`, `a - b` | `a.add(b)`, `a.sub(b)` |
| `a * b`, `a / b` | `a.mul(b)`, `a.div(b)` |
| `a % b` | `a.mod(b)` |
| `a > b` | `a.greaterThan(b)` |
| `Math.sin(a)` | `sin(a)` |
| `(a + b) * 2` | `a.add(b).mul(2)` |
| `a + b * 2` | `a.add(b.mul(2))` |

Leia da **esquerda para a direita**: o que vem antes do ponto já é um resultado pronto. Compare as duas últimas linhas.

## A árvore em uso

```js cena.js
import * as THREE from "three/webgpu";
import { color, mix, sin, time, uv } from "three/tsl";
import { cena, camera, renderer } from "./palco-gpu.js";

const faixas = sin(uv().x.mul(40).add(time.mul(3))); // de -1 a 1
const quanto = faixas.mul(0.5).add(0.5);             // de 0 a 1

const material = new THREE.MeshBasicNodeMaterial();
material.colorNode = mix(color("teal"), color("orange"), quanto);
const placa = new THREE.Mesh(new THREE.PlaneGeometry(3, 2), material);
cena.add(placa);
camera.position.set(0, 0, 4);

const { fragmentShader } = await renderer.debug.getShaderAsync(cena, camera, placa);
console.log(fragmentShader.split("\n").find((linha) => linha.includes("sin(")).trim());
```

No console, em um navegador sem WebGPU:

```text console
DiffuseColor = vec4( mix( vec3( 0.0, 0.216, 0.216 ), vec3( 1.0, 0.376, 0.0 ), ( ( sin( ( ( nodeVarying3.x * 40.0 ) + ( nodeUniform0 * 3.0 ) ) ) * 0.5 ) + 0.5 ) ), 1.0 );
```

Faixas verdes e laranja correm pela placa. A linha do console é o **GLSL** que saiu da sua árvore, com as casas decimais encurtadas: repare no `sin`, no `40.0` e no `3.0`. Em um navegador com WebGPU, a mesma árvore vira **WGSL**:

```text console
DiffuseColor = vec4<f32>( mix( vec3<f32>( 0.0, 0.216, 0.216 ), vec3<f32>( 1.0, 0.376, 0.0 ), ( ( sin( ( ( nodeVarying3.x * 40.0 ) + ( render.nodeUniform0 * 3.0 ) ) ) * 0.5 ) + 0.5 ) ), 1.0 );
```

**Do JavaScript ao pixel**

```fluxo
Funções da TSL -> montam a árvore, uma vez
Árvore de nós -> presa em material.colorNode
Tradutor -> escreve GLSL ou WGSL
Placa -> roda para cada pixel, em todo quadro
```

## O que você ganha

- **Um código, duas línguas.** O plano B em WebGL sai de graça.
- **Peças que se guardam em variáveis**, funções e arquivos, como qualquer JavaScript.
- **Encaixe nos materiais prontos**, sem procurar linhas dentro de texto.
- **O tradutor arruma**: contas repetidas viram uma só, e o que não é usado some.

O preço é ler `a.mul(b).add(c)` até acostumar. Ajuda dar **nome** aos pedaços, como `faixas` e `quanto` ali em cima.

> [!nao] Mudei a variável e o shader não mudou
>
> `let forca = 2` entra na árvore como o número 2, para sempre. A planta já foi entregue ao pedreiro. Para mudar depois, o valor precisa ser um **uniform**, assunto de [outro artigo do módulo](/conceitos/uniforms-no-tsl).

> [!atencao] Construa pelo fim
>
> Prenda primeiro uma cor lisa em `colorNode`. Apareceu? Troque por `uv().x`. Depois pelo seno. Uma peça de cada vez, sempre vendo a tela. É o mesmo [papel de tornassol](/conceitos/depurar-shader) dos shaders escritos à mão.
