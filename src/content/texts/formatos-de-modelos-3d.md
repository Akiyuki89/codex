> [!definicao]
>
> Um **formato de modelo 3D** diz como a forma, as cores, as texturas e as animações são escritas em um arquivo. O **glTF** é um padrão aberto do grupo Khronos, o mesmo do WebGL, criado para **entregar** modelos em páginas e aplicativos.

> [!analogia] As tomadas do mundo
>
> A energia é a mesma, e o formato do pino muda de país para país. Com um **adaptador**, o secador funciona, às vezes mais fraco. Se você escolhe um hotel com a sua tomada, não precisa de adaptador nenhum. O GLB é a tomada da web.

```animacao
tomadas-do-mundo-threejs
```

## Quem é quem

| Formato | Guarda | Onde se encontra |
| --- | --- | --- |
| **glTF / GLB** | Forma, material PBR, textura, esqueleto, animação | Web, jogos, lojas |
| **OBJ** | Forma e um material básico | Acervos antigos |
| **STL** | Só triângulos | Impressão 3D |
| **FBX** | Quase tudo, em formato fechado | Maya, 3ds Max, Mixamo |
| **USD / USDZ** | Cenas completas | Cinema, iPhone e iPad |
| **PLY** | Pontos e triângulos com cor | Escâneres |

Na dúvida, peça **GLB**. O Three.js lê todos esses com os carregadores dos addons, mas o glTF é o que ele entende melhor.

## glTF e GLB

São o mesmo conteúdo em duas embalagens:

- `.gltf` é um texto em JSON. A forma fica em um `.bin`, e as imagens, em arquivos separados. É bom para abrir e olhar.
- `.glb` junta tudo em **um** arquivo binário. É bom para publicar.

## Abrir um GLB no olho

O arquivo tem um cabeçalho curto, depois o JSON, depois os números. Dá para ler com Node, sem biblioteca. O `robo.glb` é um modelo gratuito que vem nos exemplos do Three.js; o [próximo artigo](/conceitos/carregar-gltf) mostra como baixar.

```js espiar.js
import { readFileSync } from "node:fs";

const arquivo = readFileSync("public/robo.glb");
console.log("assinatura:", arquivo.toString("utf8", 0, 4), "| versão:", arquivo.readUInt32LE(4));

const tamanhoDoJson = arquivo.readUInt32LE(12);
const gltf = JSON.parse(arquivo.toString("utf8", 20, 20 + tamanhoDoJson));
console.log("partes do JSON:", Object.keys(gltf).join(", "));
console.log("malhas:", gltf.meshes.length, "| materiais:", gltf.materials.map((m) => m.name).join(", "));
console.log("animações:", gltf.animations.slice(0, 4).map((a) => a.name).join(", "), "...");
console.log("JSON:", tamanhoDoJson, "bytes de", arquivo.length);
```

```bash
node espiar.js
```

```text saída
assinatura: glTF | versão: 2
partes do JSON: asset, scene, buffers, bufferViews, scenes, accessors, samplers, materials, meshes, skins, animations, nodes
malhas: 14 | materiais: Grey, Main, Black
animações: Dance, Death, Idle, Jump ...
JSON: 82704 bytes de 463988
```

O JSON é o **índice**: diz que existe um braço, com tal material, e em que parte do arquivo estão os pontos dele. Os pontos já vêm no formato que a placa usa, e por isso vão quase direto para a memória dela.

Com OBJ, cada número é um texto que precisa ser lido e convertido. Um arquivo grande trava a página enquanto isso.

## Do que o glTF não cuida

- **Luz e câmera** podem vir no arquivo, e muita gente prefere refazer no código.
- **Efeitos de shader** do Blender ou do Maya não passam. Passa o material PBR: cor, aspereza, metal, relevo, brilho próprio.
- **Física e regras de jogo** ficam com você.

O padrão cresce por **extensões**, como `KHR_materials_transmission`, para vidro, e `KHR_draco_mesh_compression`, para encolher a forma. O arquivo lista as que usa. Se uma obrigatória não for suportada, ele não abre.

## Chegou outro formato

```ramos
O que fazer com o arquivo?
glTF ou GLB -> usar
FBX, OBJ, DAE -> abrir no Blender e exportar em GLB
BLEND, MAX, MA -> é arquivo do programa: exportar em GLB
USDZ para o iPhone -> gerar a partir do GLB
STL -> só forma: pôr material no código
```

Converter uma vez, na sua máquina, é melhor que carregar FBX no navegador de cada visitante. O carregador de FBX é maior, e o arquivo costuma vir com centímetros no lugar de metros e materiais antigos.

> [!nao] Mandar só o `.gltf` para o servidor
>
> Ele aponta para o `.bin` e para as imagens **pelo nome**. Se os outros não forem juntos, nas mesmas pastas, o console mostra 404. Com `.glb`, isso não acontece.

> [!atencao] Guarde o original
>
> GLB é formato de **entrega**, como um PDF. Continue editando no arquivo do Blender e exporte de novo quando mudar. Editar o GLB, exportar, abrir e exportar outra vez perde coisas pelo caminho.
