> [!definicao]
>
> Uma cidade escaneada tem gigabytes, e nenhum navegador carrega isso de uma vez. O **3D Tiles** é um padrão aberto que corta o mundo em **pedaços**, cada um em várias versões, da grosseira à detalhada. A página baixa só os pedaços que aparecem, na versão que a distância pede.

> [!analogia] O pouso do avião
>
> Lá do alto, a cidade é uma mancha cinza. Descendo, a mancha se divide em bairros. Mais baixo, surgem as quadras, e perto da pista dá para contar as janelas. Ninguém precisou ver **todas as janelas** da cidade para pousar.

```animacao
pouso-do-aviao-threejs
```

## O índice

O arquivo `tileset.json` descreve a árvore. Este é o começo do que o laboratório usa: uma cidade inventada, com dezesseis quadras.

```json tileset.json
{
  "asset": { "version": "1.1" },
  "geometricError": 200,
  "root": {
    "boundingVolume": { "box": [0, 0, 50, 200, 0, 0, 0, 200, 0, 0, 0, 50] },
    "geometricError": 45,
    "refine": "REPLACE",
    "content": { "uri": "longe.glb" },
    "children": ["... quatro bairros, cada um com quatro quadras ..."]
  }
}
```

| Campo | O que diz |
| --- | --- |
| `content.uri` | O arquivo do pedaço, quase sempre um `.glb` |
| `boundingVolume` | A caixa que o envolve: o centro e as três metades |
| `geometricError` | Quantos metros ele erra em relação ao real |
| `children` | As versões melhores, em pedaços menores |
| `refine` | `REPLACE` troca o pai pelos filhos; `ADD` soma |

O **erro geométrico** é a ideia central. A biblioteca pergunta: "um erro de 45 metros, daqui, ocupa quantos pixels?". Se passar de um limite, ela desce para os filhos. De longe, 45 metros são dois pixels, e o bloco grosseiro serve.

## Mostrar no Three.js

A biblioteca **3d-tiles-renderer**, mantida por um laboratório da NASA e outros autores, lê o índice e cuida do resto:

```bash no terminal
npm install 3d-tiles-renderer
```

Uma cena com ela precisa de poucas linhas:

```js cena.js
import * as THREE from "three";
import { TilesRenderer } from "3d-tiles-renderer";
import { cena, camera, renderer, controles, aCadaQuadro } from "./palco.js";

const cidade = new TilesRenderer("/cidade/tileset.json");
cidade.setCamera(camera);
cidade.setResolutionFromRenderer(camera, renderer);
cidade.group.rotation.x = -Math.PI / 2; // o padrão usa o Z para cima
cena.add(cidade.group);

cena.background = new THREE.Color("#cfe0ee");
camera.far = 6000;
camera.updateProjectionMatrix();

const vistas = { alto: [900, 700, 1500], medio: [230, 120, 330] };
const nome = new URLSearchParams(location.search).get("vista") ?? "medio";
camera.position.set(...vistas[nome]);
controles.update();

aCadaQuadro(() => {
  camera.updateMatrixWorld();
  cidade.update(); // decide o que baixar, mostrar e descartar
});

setTimeout(() => {
  const nomes = [...cidade.visibleTiles].map((pedaco) => pedaco.content.uri.split("/").pop().split("-")[0].replace(".glb", ""));
  const contagem = Object.entries(Object.groupBy(nomes, (n) => n)).map(([n, lista]) => `${lista.length} ${n}`);
  console.log(nome.padEnd(6), "| arquivos na memória:", cidade.stats.inCache, "| na tela:", contagem.join(", "));
}, 2500);
```

A mesma cidade, vista de dois lugares:

```text console
alto   | arquivos na memória: 1 | na tela: 1 longe
medio  | arquivos na memória: 13 | na tela: 2 bairro, 8 quadra
```

Do alto, um arquivo só. De perto, as quadras da frente vêm com todos os prédios, e os bairros do fundo continuam em blocos.

## Regular

| Ajuste | Efeito |
| --- | --- |
| `cidade.errorTarget = 16` | Quantos pixels de erro são aceitos. Maior baixa menos |
| `cidade.lruCache` | Quanto fica guardado na memória |
| `cidade.downloadQueue.maxJobs` | Quantos arquivos por vez |

No celular, um `errorTarget` maior economiza dados e memória. Aumente até notar, e volte um pouco.

## De onde vêm os dados

- **Órgãos públicos.** Muitas cidades publicam o próprio modelo. Leia a licença.
- **Google e Cesium.** Oferecem o mundo todo em 3D Tiles, com conta, chave e regras de uso e crédito.
- **Você.** Um voo de drone vira malha em programas de fotogrametria, e um conversor corta em pedaços. Nuvens de pontos entram no mesmo padrão.

O globo de verdade usa coordenadas medidas a partir do **centro da Terra**: números de milhões de metros. A biblioteca tem plugins e controles próprios para isso, e para achatar o terreno perto de um ponto. Nada disso foi executado aqui: só a cidade inventada.

```ramos
Preciso de 3D Tiles?
Uma maquete de bairro, com 20 MB -> não; um glTF comprimido basta
Um prédio com muitos andares -> talvez; LOD costuma resolver
Uma cidade, uma mina, uma fazenda inteira -> sim
Só o relevo, sem prédios -> mapa com terreno
```

> [!nao] Nada aparece, e nenhum erro surge
>
> O modelo está lá, longe ou deitado. Confira três coisas: o `far` da câmera, o giro de menos noventa graus no grupo, e se a câmera está perto de onde a caixa do `root` diz. O `DebugTilesPlugin` desenha as caixas.

> [!atencao] Peça os créditos
>
> Dado de cidade tem dono. O `getAttributions()` da biblioteca junta os textos que cada pedaço exige. Mostre na tela: em alguns serviços, sem crédito, o uso é proibido.
