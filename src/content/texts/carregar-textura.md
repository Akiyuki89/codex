> [!definicao]
>
> Uma **textura** é uma imagem guardada na placa de vídeo e usada para cobrir uma forma. O **`TextureLoader`** baixa o arquivo e devolve essa textura.

> [!analogia] O papel de presente
>
> A caixa continua sendo de papelão, com as mesmas quinas. O papel só cobre. Quem olha vê estrelas e fitas, e não papelão. Uma textura faz isto: a forma tem doze triângulos, e a foto conta uma história muito mais rica.

```animacao
papel-de-presente-threejs
```

## Uma caixa de tijolos

Ponha a imagem em `public/tijolo/cor.jpg`. A do exemplo é a "Red Brick", do Poly Haven, que é livre; veja [onde achar texturas](/conceitos/texturas-livres).

```js cena.js
import * as THREE from "three";
import { cena } from "./palco.js";

const carregador = new THREE.TextureLoader();

const cor = await carregador.loadAsync("/tijolo/cor.jpg");
cor.colorSpace = THREE.SRGBColorSpace; // é uma foto, e não uma tabela de números

const caixa = new THREE.Mesh(
  new THREE.BoxGeometry(1.6, 1.6, 1.6),
  new THREE.MeshStandardMaterial({ map: cor }),
);
cena.add(caixa);
```

Aparece um cubo coberto de tijolos, com a foto inteira em cada face. Quem decide que pedaço da foto vai em cada ponto são as [coordenadas UV](/conceitos/uv-no-threejs).

O `public` é a pasta do [Vite](/conceitos/threejs-com-vite) para arquivos servidos como estão. Ela **não entra** no endereço: `public/tijolo/cor.jpg` vira `/tijolo/cor.jpg`.

## Esperar ou não esperar

| Forma | O que acontece |
| --- | --- |
| `load(url)` | Devolve na hora uma textura ainda sem imagem, que se completa sozinha |
| `load(url, pronto, undefined, falhou)` | O mesmo, com aviso no fim |
| `await loadAsync(url)` | Só segue quando a imagem chegou |

Com `load`, a peça aparece **preta** por um instante e depois ganha a foto. Com `loadAsync`, ela só entra na cena já vestida.

Para várias imagens, não espere uma por uma. Peça todas e espere o conjunto:

```js varias.js
import * as THREE from "three";
import { cena } from "./palco.js";

const carregador = new THREE.TextureLoader();
const nomes = ["cor", "normal", "aspereza"];

const imagens = await Promise.all(
  nomes.map((nome) => carregador.loadAsync(`/tijolo/${nome}.jpg`)),
);

imagens.forEach((imagem, i) => {
  if (nomes[i] === "cor") imagem.colorSpace = THREE.SRGBColorSpace;
  const quadro = new THREE.Mesh(
    new THREE.PlaneGeometry(1.4, 1.4),
    new THREE.MeshBasicMaterial({ map: imagem }),
  );
  quadro.position.x = (i - 1) * 1.6;
  cena.add(quadro);
  console.log(nomes[i], imagem.image.width, "x", imagem.image.height);
});
```

O console mostra:

```text saída
cor 1024 x 1024
normal 1024 x 1024
aspereza 1024 x 1024
```

Aparecem três quadros: a foto, um azulado e um em tons de cinza. Os dois últimos não são para olhar, e sim para a [luz](/conceitos/mapas-de-cor-normal-e-metal).

## Quando dá errado

```js erro.js
import * as THREE from "three";
import { cena } from "./palco.js";

const tinta = new THREE.MeshStandardMaterial({ color: "gray" });
cena.add(new THREE.Mesh(new THREE.BoxGeometry(), tinta));

try {
  tinta.map = await new THREE.TextureLoader().loadAsync("/tijolo/nao-existe.jpg");
  tinta.needsUpdate = true; // o material nasceu sem imagem
} catch {
  console.log("a imagem não veio; a peça fica cinza");
}
```

O console mostra o erro do navegador e a nossa mensagem:

```text saída
Failed to load resource: the server responded with a status of 404 (Not Found)
a imagem não veio; a peça fica cinza
```

| Sintoma | Causa provável |
| --- | --- |
| 404 no console | Escreveu `public/` no endereço, ou trocou maiúscula por minúscula |
| "blocked by CORS policy" | A imagem é de outro site, que não autoriza o uso |
| Cores lavadas | Faltou o [`colorSpace`](/conceitos/cor-e-espaco-de-cor) |
| Nada muda ao trocar `map` | Faltou `material.needsUpdate = true` |
| Uma cor só | A forma não tem UV |

> [!nao] Carregar a mesma imagem dentro de um laço
>
> Cem caixas com cem `load` do mesmo arquivo criam cem texturas na placa, mesmo que o navegador baixe uma vez. Carregue fora do laço e use a mesma textura em todas.

> [!atencao] O primeiro uso engasga
>
> A imagem vai para a placa só quando a peça aparece pela primeira vez, e uma foto grande trava um quadro. `renderer.initTexture(cor)` faz esse envio antes, durante a tela de carregamento.
