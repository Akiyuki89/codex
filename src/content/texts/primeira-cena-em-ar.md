> [!definicao]
>
> Em **AR**, o navegador mostra a imagem da câmera, e o Three.js desenha **por cima**. O aparelho acompanha o próprio movimento, e informa a posição a cada quadro. Por isso o objeto parece preso no lugar: você anda em volta, e ele fica.

> [!analogia] O boneco de papelão
>
> No cinema, há um herói de papelão em pé no saguão. Ele não muda o saguão: só está ali, no meio das pessoas. Se tiver dois metros e encostar no chão, dá para tirar foto. Se estiver flutuando a um palmo do piso, **ninguém acredita**.

```animacao
boneco-de-papelao-threejs
```

## Um objeto a um metro e meio

```js cena.js
import "./emulador-ar.js";
import * as THREE from "three";
import { ARButton } from "three/addons/webxr/ARButton.js";

const cena = new THREE.Scene(); // sem background
cena.add(new THREE.HemisphereLight("white", "#999", 3));
const sol = new THREE.DirectionalLight("white", 2);
sol.position.set(1, 3, 1);
cena.add(sol);

const vaso = new THREE.Group();
const barro = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.11, 0.26, 32), new THREE.MeshStandardMaterial({ color: "#c1693c" }));
barro.position.y = 0.13;
vaso.add(barro);
for (let i = 0; i < 9; i++) {
  const folha = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.45, 8), new THREE.MeshStandardMaterial({ color: "seagreen" }));
  folha.geometry.translate(0, 0.225, 0);
  folha.position.y = 0.24;
  folha.rotation.set(0.45, (i * Math.PI * 2) / 9, 0, "YXZ");
  vaso.add(folha);
}
vaso.visible = false;
cena.add(vaso);

const camera = new THREE.PerspectiveCamera(70, innerWidth / innerHeight, 0.05, 30);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); // fundo transparente
renderer.setSize(innerWidth, innerHeight);
renderer.xr.enabled = true;
document.body.append(renderer.domElement, ARButton.createButton(renderer));

renderer.xr.addEventListener("sessionstart", () => {
  vaso.position.set(0, -1.6, -1.5); // no chão, um metro e meio à frente
  vaso.visible = true;
  console.log("modo de mistura:", renderer.xr.getEnvironmentBlendMode());
});

renderer.setAnimationLoop(() => renderer.render(cena, camera));
```

O `emulador-ar.js` é o emulador de [Testar sem óculos](/conceitos/testar-webxr-sem-oculos) com uma **sala escaneada** no lugar da câmera, do pacote `@iwer/sem`. Em um celular de verdade, apague essa linha. O botão se chama **START AR**:

```text console
modo de mistura: alpha-blend
```

O vaso aparece no meio da sala. O `alpha-blend` diz que o aparelho mistura a cena com a imagem da câmera.

## O que muda em relação à VR

| | VR | AR |
| --- | --- | --- |
| Botão | `VRButton` | `ARButton` |
| Fundo | `cena.background` | Nenhum |
| Renderizador | Comum | `alpha: true` |
| Zero do espaço | No chão | **Na altura do aparelho** |
| Chão desenhado | Sim | Não: o chão é o da pessoa |

A quarta linha pega todo mundo. O `ARButton` usa o espaço `local`, e o zero fica onde o celular estava quando a sessão abriu. O chão está abaixo, a uma altura que você **não sabe**. O `-1.6` do exemplo é um chute.

Para achar o chão de verdade, pergunte ao aparelho, com o hit-test. É o que faz o próximo artigo, [Colocar um móvel na sala](/conceitos/movel-na-sala-em-ar).

## Parecer que está ali

São três coisas, nesta ordem de efeito:

1. **Encostar no chão.** Um palmo de erro desfaz a ilusão.
2. **Ter sombra.** Um círculo escuro e macio embaixo já basta, como em [Sombra falsa](/conceitos/sombra-falsa). Para usar a sombra de uma luz, ponha no chão um plano com `ShadowMaterial`, que só mostra a parte escura.
3. **Combinar a luz.** O recurso `light-estimation` conta de onde vem a claridade da sala. O addon `XREstimatedLight` transforma isso em luz do Three.js.

O que o celular não faz bem: esconder o objeto **atrás** do sofá de verdade. Alguns aparelhos informam a profundidade, e na maioria o objeto aparece na frente de tudo.

## Texto e botões

No celular, dá para mostrar HTML por cima da câmera, com o `domOverlay`:

```js no Vite
ARButton.createButton(renderer, {
  optionalFeatures: ["dom-overlay"],
  domOverlay: { root: document.querySelector("#painel") },
});
```

Nos óculos ele não costuma existir. Ponha o recurso em `optionalFeatures`, e não em `requiredFeatures`: o que é **obrigatório** e falta impede a sessão de abrir.

O gesto de tocar na tela chega como o evento `select` do `renderer.xr.getController(0)`, o mesmo dos controles.

## No celular de verdade

- Precisa de **https** e de um aparelho com suporte do Google a AR.
- A pessoa vê um pedido de permissão da câmera. Conte antes por quê.
- O seu código **não** recebe a imagem da câmera. O navegador mistura as duas, e só entrega posições.
- Bateria e calor sobem depressa. Sessão curta.

> [!nao] Tela preta no lugar da sala
>
> Sobrou um `cena.background`, um céu ou um plano grande na cena, e ele tapa a câmera. Se a cena é dividida com a página comum, guarde o fundo no `sessionstart` e devolva no `sessionend`.

> [!atencao] Ensine o primeiro gesto
>
> Quem abre a AR pela primeira vez fica parado, esperando. Escreva na tela: "mova o celular devagar, apontando para o chão". O aparelho precisa desse movimento para entender a sala.
