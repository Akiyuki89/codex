> [!definicao]
>
> **`TextGeometry`** é um addon que recebe um texto e uma **fonte** e devolve a geometria das letras, com espessura e borda chanfrada.

> [!analogia] As letras da fachada
>
> A padaria tem o nome em letras grossas de metal, presas na parede. Ficam lindas, pegam sol, fazem sombra e custam caro. O **cardápio** ninguém faz assim: imprime no papel. Letra com volume é para o letreiro.

```animacao
letras-da-fachada-threejs
```

## A fonte vem primeiro

O navegador sabe desenhar letras, mas não entrega o contorno delas ao Three.js. Por isso você carrega um arquivo de fonte, de um destes jeitos:

| Arquivo | Carregador | Observação |
| --- | --- | --- |
| `.typeface.json` | `FontLoader` | Formato do próprio Three.js, já convertido |
| `.ttf` | `TTFLoader` | Converte na hora; baixa uma biblioteca a mais |

O repositório do Three.js tem fontes `.typeface.json` na pasta `examples/fonts`. Elas **não vêm** no pacote do npm: baixe a que quiser e ponha em `public/`. Confira a licença da fonte antes de publicar.

## Um letreiro

```js cena.js
import * as THREE from "three";
import { FontLoader } from "three/addons/loaders/FontLoader.js";
import { TextGeometry } from "three/addons/geometries/TextGeometry.js";
import { cena } from "./palco.js";

const fonte = await new FontLoader().loadAsync("/droid_sans_bold.typeface.json");

const letras = new TextGeometry("Olá, pão!", {
  font: fonte,
  size: 0.6,           // altura das maiúsculas, mais ou menos
  depth: 0.15,         // espessura
  curveSegments: 6,    // detalhe das curvas
  bevelEnabled: true,  // borda chanfrada
  bevelThickness: 0.02,
  bevelSize: 0.015,
  bevelSegments: 3,
});
letras.center(); // sem isto, o texto começa na origem e vai para a direita

cena.add(new THREE.Mesh(letras, new THREE.MeshStandardMaterial({ color: "gold" })));
```

Aparece "Olá, pão!" em letras douradas com volume.

Os valores padrão são enormes: `size` 100 e `depth` 50. Se o texto não aparece, é provável que a câmera esteja **dentro** de uma letra. Exemplos antigos usam `height` no lugar de `depth`; o nome mudou.

## A fonte tem acento?

Cada fonte traz uma lista de letras. As que faltam viram um ponto de interrogação. Dá para conferir antes:

```js acentos.js
import { readFileSync } from "node:fs";

for (const nome of ["droid_sans_bold", "helvetiker_bold"]) {
  const { glyphs } = JSON.parse(readFileSync(`public/${nome}.typeface.json`));
  const faltam = [..."áàâãéêíóôõúç"].filter((letra) => !glyphs[letra]);
  console.log(nome, "| letras:", Object.keys(glyphs).length, "| faltam:", faltam.join("") || "nenhuma");
}
```

```bash
node acentos.js
```

```text saída
droid_sans_bold | letras: 591 | faltam: nenhuma
helvetiker_bold | letras: 207 | faltam: áàâãéêíóôõúç
```

A `helvetiker`, usada em quase todo exemplo da internet, **não tem acento nenhum**. A `droid_sans` tem todos.

## Quanto custa

```js custo.js
import { readFileSync } from "node:fs";
import { Font } from "three/addons/loaders/FontLoader.js";
import { TextGeometry } from "three/addons/geometries/TextGeometry.js";

const font = new Font(JSON.parse(readFileSync("public/droid_sans_bold.typeface.json")));
const contar = (opcoes) =>
  new TextGeometry("Olá, pão!", { font, size: 1, depth: 0.2, ...opcoes }).attributes.position.count / 3;

console.log("padrão (12 por curva):", contar({}));
console.log("com chanfro:          ", contar({ bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02 }));
console.log("3 por curva, sem ele: ", contar({ curveSegments: 3 }));
```

```bash
node custo.js
```

```text saída
padrão (12 por curva): 9604
com chanfro:           38488
3 por curva, sem ele:  2512
```

São triângulos para **uma** palavra curta. `curveSegments` e o chanfro são os dois botões para baixar esse número.

## Outras formas de escrever

| Preciso de | Use |
| --- | --- |
| Título com volume e luz | `TextGeometry` |
| Rótulo que acompanha um objeto | HTML por cima, com [`project`](/conceitos/project-e-unproject) ou `CSS2DRenderer` |
| Placa ou etiqueta no mundo | Um canvas 2D usado como textura |
| Muito texto nítido dentro da cena | A biblioteca `troika-three-text` |
| Um logotipo | Modelo pronto, feito no Blender |

> [!nao] Refazer a `TextGeometry` a cada mudança do placar
>
> Cada troca recalcula milhares de triângulos e deixa a geometria antiga na memória. Placar é caso de HTML ou de textura. Se precisar mesmo de volume, crie os dez algarismos uma vez e troque de peça.

> [!atencao] Texto importante também em HTML
>
> Leitor de tela e buscador não leem malha. Se o nome da loja só existe em 3D, para eles ele não existe. Repita em um `h1` na página.
