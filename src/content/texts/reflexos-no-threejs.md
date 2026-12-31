> [!definicao]
>
> Reflexo é a cena vista de **outro lugar**. O Three.js não segue os raios de luz: para mostrar um espelho, ele desenha a cena mais uma vez, de outro ângulo, e cola a imagem na superfície.

> [!analogia] O pintor e a poça
>
> O pintor não calcula raios. Para pintar a rua na poça, ele **vira o quadro de cabeça para baixo** e pinta a rua de novo, só naquele pedaço. Duas poças, duas pinturas a mais. É por isso que ele não enche a rua de poças.

```animacao
pintor-e-a-poca-threejs
```

## Espelho plano

```js cena.js
import * as THREE from "three";
import { Reflector } from "three/addons/objects/Reflector.js";
import { cena, aCadaQuadro, renderer } from "./palco.js";

const espelho = new Reflector(new THREE.PlaneGeometry(5, 5), {
  textureWidth: innerWidth * renderer.getPixelRatio(),
  textureHeight: innerHeight * renderer.getPixelRatio(),
  color: "#b5b5b5", // escurece um pouco a imagem
});
espelho.rotation.x = -Math.PI / 2;
cena.add(espelho);

const peca = new THREE.Mesh(
  new THREE.TorusKnotGeometry(0.5, 0.18, 128, 32),
  new THREE.MeshStandardMaterial({ color: "tomato" }),
);
peca.position.y = 1.1;
cena.add(peca);

aCadaQuadro((segundos) => {
  peca.rotation.y = segundos;
});
```

Aparece um nó vermelho sobre um piso espelhado, com a imagem dele de cabeça para baixo. Gire a cena, e o reflexo acompanha certo.

O `Reflector` é perfeito demais: parece vidro de espelho, e não piso encerado. Para um piso, ponha por cima um plano com `MeshStandardMaterial` transparente, com opacidade perto de 0,6, e a cor do piso se mistura ao reflexo.

## Câmera cúbica

Para uma bola ou um carro, não existe um plano só. A `CubeCamera` tira **seis fotos**, uma para cada lado, a partir de um ponto:

```js bola.js
import * as THREE from "three";
import { cena, renderer, aCadaQuadro } from "./palco.js";

const fotos = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType });
const cubica = new THREE.CubeCamera(0.1, 50, fotos);

const bola = new THREE.Mesh(
  new THREE.SphereGeometry(0.8, 64, 32),
  new THREE.MeshStandardMaterial({ metalness: 1, roughness: 0, envMap: fotos.texture }),
);
cena.add(bola, cubica);

const luas = ["tomato", "gold", "limegreen", "deepskyblue"].map((cor) => {
  const lua = new THREE.Mesh(
    new THREE.SphereGeometry(0.25, 32, 16),
    new THREE.MeshBasicMaterial({ color: cor }),
  );
  cena.add(lua);
  return lua;
});

aCadaQuadro((segundos) => {
  luas.forEach((lua, i) => {
    const angulo = segundos + (i / 4) * Math.PI * 2;
    lua.position.set(Math.cos(angulo) * 1.6, 0.3, Math.sin(angulo) * 1.6);
  });
  bola.visible = false;           // a bola não se fotografa
  cubica.update(renderer, cena);
  bola.visible = true;
});
```

Aparece uma bola de metal com quatro bolinhas em volta, e as bolinhas aparecem **refletidas nela**.

## Quanto custa cada um

| Jeito | Desenhos a mais | Reflete o vizinho? |
| --- | --- | --- |
| [Mapa de ambiente](/conceitos/mapa-de-ambiente-e-hdri) | Nenhum | Não |
| `Reflector` | 1 por espelho | Sim, em superfície plana |
| `CubeCamera` | 6 por atualização | Sim, aproximado |
| Efeito na imagem pronta (SSR) | Uma passada pesada | Só o que já está na tela |

Os seis desenhos podem ser **uma vez só**. Se a sala não muda, chame `cubica.update` ao carregar e nunca mais. Se muda devagar, atualize a cada 10 quadros.

A câmera cúbica fotografa de um ponto e usa a mesma foto para a peça inteira. Em uma mesa comprida, o reflexo sai fora do lugar. Em uma bola pequena, ninguém nota.

```ramos
Que superfície reflete?
Metal ou plástico comum -> mapa de ambiente
Espelho ou água parada -> Reflector
Bola ou carro no meio de objetos -> CubeCamera, atualizada pouco
Piso encerado ao longe -> mapa de ambiente com roughness baixo
```

> [!nao] Dois espelhos frente a frente
>
> O corredor infinito não acontece: um espelho não mostra o outro refletindo. Cada nível seria mais um desenho da cena inteira. Finja com um corredor de verdade atrás do vidro.

> [!atencao] Diminua a foto
>
> `textureWidth` pela metade corta o trabalho do espelho para um quarto. Em um piso que já é meio borrado, a diferença some. Comece com metade e só aumente se alguém reclamar.
