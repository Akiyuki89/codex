> [!definicao]
>
> **Exportar bem** é entregar um arquivo que abre igual em qualquer lugar, com nomes úteis, tamanho certo e sem nada sobrando. Isso vale para qualquer programa: Blender, Maya, Cinema 4D ou uma ferramenta de escaneamento.

> [!analogia] A lista do piloto
>
> Um piloto com vinte anos de voo ainda **lê a lista** antes de decolar. Combustível, portas, instrumentos. Não é por falta de memória. É porque o item esquecido só aparece lá em cima, quando não dá mais para descer e resolver.

```animacao
lista-do-piloto-threejs
```

## A lista

| Confira | Certo | O que acontece se não |
| --- | --- | --- |
| Tamanho | Metros de verdade | Gigante ou invisível |
| Escala dos objetos | 1, 1, 1 | Peças penduradas saem tortas |
| Origem | Na base ou na dobradiça | Gira em torno do lugar errado |
| Nomes | Curtos, sem espaço nem acento | `getObjectByName` não acha |
| Faces | Todas para fora | Buracos |
| Materiais | O mínimo possível | Lento |
| Texturas | Potência de 2, até 2048 | Memória cheia no celular |
| Animações | Uma ação por movimento, com nome | Um clipe só com tudo misturado |
| Sobras | Nada escondido | Arquivo pesado |

## Pesar o modelo

A ferramenta **glTF Transform** abre o arquivo e conta tudo. Aqui, com o abacate do acervo da Khronos:

```bash
npx @gltf-transform/cli inspect public/abacate.glb --format csv
```

O relatório é longo. A parte das texturas diz o que importa:

```text saída
#,name,slots,mimeType,resolution,size,gpuSize
0,,baseColorTexture,image/png,2048x2048,3158729,22369620
1,,metallicRoughnessTexture,image/png,2048x2048,1655059,22369620
2,,normalTexture,image/png,2048x2048,3271114,22369620
```

São três imagens de 2048 pixels. No disco, poucos megabytes. Na memória da placa, a última coluna, mais de **20 MB cada uma**, para uma fruta de seis centímetros.

## O validador

O grupo Khronos mantém um **validador**, que compara o arquivo com o padrão. Ele tem página própria, em github.khronos.org/glTF-Validator, e roda dentro da mesma ferramenta:

```bash
npx @gltf-transform/cli validate public/robo.glb
```

```js resumo.js
import { spawnSync } from "node:child_process";

for (const nome of ["abacate.glb", "robo.glb"]) {
  const { stdout: texto } = spawnSync("npx", ["gltf-transform", "validate", "public/" + nome, "--format", "csv"], { encoding: "utf8" });
  const conta = {};
  for (const [codigo] of texto.matchAll(/^[A-Z_]{8,}(?=,)/gm)) conta[codigo] = (conta[codigo] ?? 0) + 1;
  console.log(nome, conta);
}
```

```bash
node resumo.js
```

```text saída
abacate.glb { BUFFER_VIEW_TARGET_MISSING: 5 }
robo.glb {
  NODE_EMPTY: 15,
  NODE_SKINNED_MESH_NON_ROOT: 2,
  NODE_SKINNED_MESH_LOCAL_TRANSFORMS: 2,
  UNUSED_OBJECT: 1,
  ACCESSOR_INDEX_TRIANGLE_DEGENERATE: 2,
  ACCESSOR_WEIGHTS_NON_NORMALIZED: 752
}
```

O abacate só tem sugestões. O robô tem **erros**: em alguns pontos das mãos, os pesos dos ossos não somam 1. Ele abre mesmo assim, porque o Three.js corrige ao carregar. Outro programa poderia mostrar os dedos tortos.

| Nível | O que fazer |
| --- | --- |
| *Error* | Corrigir na origem |
| *Warning* | Ler e decidir |
| *Info* e *Hint* | Pode deixar |

## Animações

- Cada movimento é um **clipe**: "andar", "correr", "parado". No Blender, cada um é uma ação, guardada em uma faixa do *NLA Editor*.
- O ciclo de andar precisa terminar **igual ao começo**, para repetir sem pulo.
- Controles de animação (os *rigs* com cordinhas) não passam. O exportador grava o resultado nos ossos, quadro a quadro.
- Ossos que só ajudam o animador podem ficar de fora: exporte apenas os que deformam.

## Combine os números

Antes de alguém modelar por uma semana, mande uma meia página:

```text pedido.txt
Formato: GLB, em metros, Y para cima
Triângulos: até 20 mil no produto, até 2 mil em cada enfeite
Materiais: até 3
Texturas: 1024 x 1024, cor + normal + ORM (oclusão, aspereza, metal)
Nomes: tampa, corpo, alca_direita, alca_esquerda
Animações: abrir, fechar (1 segundo cada)
```

Os números são um ponto de partida para um produto em uma loja. O seu projeto pode pedir outros. O que não pode é ninguém saber quais são.

> [!nao] Escala 0.01 escondida no topo
>
> Muitos arquivos convertidos de FBX trazem um grupo com escala 0.01 e tudo gigante dentro. Parece certo, até você pendurar um chapéu em um osso. Aplique a escala na origem.

> [!atencao] Abra em dois lugares
>
> Um arquivo que aparece igual no seu projeto e em um visualizador independente está bem exportado. Se só funciona no seu, há um remendo no código fazendo o trabalho do arquivo.
