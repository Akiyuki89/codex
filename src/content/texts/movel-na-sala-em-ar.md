> [!definicao]
>
> Para pôr um móvel no lugar certo, a página precisa saber onde está o **chão**. O **hit-test** é essa pergunta: "se eu sair do meio da tela em linha reta, onde bato na sala?". O aparelho responde com um ponto e uma inclinação, a cada quadro. Você põe uma mira ali, e espera o toque.

> [!analogia] A fita crepe no chão
>
> Antes de comprar o sofá, muita gente cola fita crepe no piso, com a medida da loja. Anda em volta, abre a porta, vê se passa. A fita não mostra a cor nem o tecido, e já evita o **erro mais caro**. Na AR, a mira é a fita, e o sofá aparece em cima dela.

```animacao
fita-crepe-no-chao-threejs
```

## Mira, toque, móvel

```js cena.js
import "./emulador-ar.js";
import * as THREE from "three";
import { ARButton } from "three/addons/webxr/ARButton.js";
import { criarPoltrona } from "./poltrona.js";

const cena = new THREE.Scene();
cena.add(new THREE.HemisphereLight("white", "#888", 3));

const mira = new THREE.Mesh(
  new THREE.RingGeometry(0.12, 0.15, 40).rotateX(-Math.PI / 2),
  new THREE.MeshBasicMaterial({ color: "tomato" }),
);
mira.matrixAutoUpdate = false; // a posição vem pronta do aparelho
mira.visible = false;
cena.add(mira);

const camera = new THREE.PerspectiveCamera(70, innerWidth / innerHeight, 0.05, 30);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(innerWidth, innerHeight);
renderer.xr.enabled = true;
document.body.append(renderer.domElement, ARButton.createButton(renderer, { requiredFeatures: ["hit-test"] }));

let fonte = null;
renderer.xr.addEventListener("sessionstart", async () => {
  const sessao = renderer.xr.getSession();
  const olhar = await sessao.requestReferenceSpace("viewer"); // sai do meio da tela
  fonte = await sessao.requestHitTestSource({ space: olhar });
});
renderer.xr.addEventListener("sessionend", () => { fonte = null; });

const toque = renderer.xr.getController(0);
cena.add(toque);
toque.addEventListener("select", () => {
  if (!mira.visible) return;
  const poltrona = criarPoltrona();
  poltrona.position.setFromMatrixPosition(mira.matrix);
  poltrona.lookAt(camera.position.x, poltrona.position.y, camera.position.z); // de frente para a pessoa
  cena.add(poltrona);
  const caixa = new THREE.Box3().setFromObject(poltrona, true).getSize(new THREE.Vector3());
  console.log("poltrona no chão, a", poltrona.position.distanceTo(camera.position).toFixed(1), "m dos olhos | altura", (caixa.y * 100).toFixed(0), "cm");
});

renderer.setAnimationLoop((tempo, quadro) => {
  if (quadro && fonte) {
    const [achado] = quadro.getHitTestResults(fonte);
    mira.visible = Boolean(achado);
    if (achado) mira.matrix.fromArray(achado.getPose(renderer.xr.getReferenceSpace()).transform.matrix);
  }
  renderer.render(cena, camera);
});
```

A poltrona é montada com caixas, em metros, e com os pés em `y = 0`:

```js poltrona.js
import * as THREE from "three";

export function criarPoltrona() {
  const tecido = new THREE.MeshStandardMaterial({ color: "#2f7f86", roughness: 0.9 });
  const poltrona = new THREE.Group();
  const partes = [
    [0.7, 0.24, 0.6, 0, 0.28, 0.05],     // assento: largura, altura, fundo e posição
    [0.7, 0.55, 0.14, 0, 0.62, -0.26],   // encosto
    [0.12, 0.35, 0.7, -0.38, 0.38, 0],   // braços
    [0.12, 0.35, 0.7, 0.38, 0.38, 0],
    [0.7, 0.16, 0.5, 0, 0.08, 0],        // base
  ];
  for (const [l, a, f, x, y, z] of partes) {
    const parte = new THREE.Mesh(new THREE.BoxGeometry(l, a, f), tecido);
    parte.position.set(x, y, z);
    poltrona.add(parte);
  }
  return poltrona;
}
```

Na sala escaneada do emulador, olhando para baixo e tocando uma vez:

```text console
poltrona no chão, a 2.8 m dos olhos | altura 90 cm
```

## Por partes

**O caminho de cada quadro**

```fluxo
viewer: um raio sai do meio da tela
getHitTestResults: onde ele bate na sala
getPose: ponto e inclinação, no espaço da cena
mira: recebe a matriz pronta
```

- **`quadro`** é o segundo parâmetro do `setAnimationLoop`. Fora da sessão ele vem vazio, e por isso o `if`.
- **`matrixAutoUpdate = false`** impede o Three.js de escrever por cima da matriz que veio do aparelho.
- O **`lookAt`** usa a altura da própria poltrona. Sem isso, ela se inclinaria para trás, olhando para o seu rosto.

O resultado pode ser uma **parede** ou o tampo de uma mesa. Para aceitar só o chão, olhe a seta para cima da matriz: se `mira.matrix.elements[5]` for maior que 0,9, a superfície está deitada.

## Segurar no lugar

O aparelho vai entendendo a sala aos poucos, e corrige o próprio mapa. Quando corrige, o que você colocou pode **escorregar** alguns centímetros. Uma **âncora** pede que ele cuide daquele ponto:

```js no Vite
// peça "anchors" em optionalFeatures
const ancora = await achado.createAnchor?.();

// a cada quadro
const pose = ancora && quadro.getPose(ancora.anchorSpace, renderer.xr.getReferenceSpace());
if (pose) poltrona.matrix.fromArray(pose.transform.matrix);
```

Essa parte vem da especificação, e não foi executada aqui.

## O que faz a pessoa confiar

| Detalhe | Por quê |
| --- | --- |
| Medidas na tela: 88 × 76 × 90 cm | É a dúvida que a trouxe |
| Tamanho travado | Se dá para esticar, deixa de servir para medir |
| Girar com dois dedos | Ela quer ver encostado na parede |
| Botão de tirar e pôr de novo | O primeiro toque quase sempre erra |
| Sombra embaixo | Sem ela, o móvel flutua |

O modelo **precisa** estar em metros. Um arquivo exportado em centímetros vira uma poltrona do tamanho de um prédio. Meça com o `Box3` antes de publicar, como em [Centralizar modelo 3D](/conceitos/centralizar-modelo-3d).

> [!nao] A mira nunca aparece
>
> Chão liso, brilhante ou escuro demais não dá pontos para o aparelho seguir. Acenda a luz, aponte para uma quina ou um tapete, e mexa o celular devagar. No código, confira se o `hit-test` está em `requiredFeatures`.

> [!atencao] Metade do caminho pronta
>
> Se a página só precisa mostrar **um** produto no chão, o [model-viewer](/conceitos/model-viewer) já faz a mira, o giro e a sombra, e funciona também no iPhone. Escreva a sua versão quando houver vários móveis, ou regras próprias.
