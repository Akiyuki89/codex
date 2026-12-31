> [!definicao]
>
> Dá para programar para VR sem ter os óculos. Um **emulador** é um programa que responde à página como se houvesse um aparelho ali: diz que VR funciona, abre a sessão, informa a posição da cabeça e das mãos. Aqui usamos o **IWER**, uma biblioteca aberta mantida pela Meta, a fabricante do Quest.

> [!analogia] O simulador da autoescola
>
> Antes da rua, o aluno senta em um banco com volante, pedais e uma tela. Ele aprende a ordem das coisas: espelho, seta, embreagem. O simulador não ensina o **susto** da primeira avenida. Para isso, só o carro. Mas quem chega ao carro já não procura onde fica a seta.

```animacao
simulador-da-autoescola-threejs
```

## Os óculos de mentira

```bash no terminal
npm install -D iwer
```

Um arquivo pequeno cria o aparelho, e avisa ao navegador que ele existe:

```js emulador.js
import { XRDevice, metaQuest3 } from "iwer";

export const oculos = new XRDevice(metaQuest3, { stereoEnabled: true });
oculos.installRuntime();
oculos.position.set(0, 1.6, 0); // a cabeça, a 1,60 m do chão
window.oculos = oculos; // para mexer nele pelo console
```

O `metaQuest3` é uma ficha pronta, com os recursos e os controles daquele modelo. O `stereoEnabled` mostra os dois olhos lado a lado. Sem ele, a tela mostra um só, o que é melhor para olhar detalhes.

A cena importa esse arquivo **antes** de tudo:

```js cena.js
import { oculos } from "./emulador.js";
import * as THREE from "three";
import { VRButton } from "three/addons/webxr/VRButton.js";

const cena = new THREE.Scene();
cena.background = new THREE.Color("#b9d3ea");
cena.add(new THREE.HemisphereLight("white", "gray", 3), new THREE.GridHelper(10, 10));

const cubo = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.4), new THREE.MeshStandardMaterial({ color: "tomato" }));
cubo.position.set(0, 1.4, -1.5);
cena.add(cubo);

const camera = new THREE.PerspectiveCamera(70, innerWidth / innerHeight, 0.1, 100);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.xr.enabled = true;
document.body.append(renderer.domElement, VRButton.createButton(renderer));
renderer.setAnimationLoop(() => renderer.render(cena, camera));

renderer.xr.addEventListener("sessionstart", () => {
  setTimeout(() => {
    oculos.position.set(0.5, 1.2, 0); // a pessoa abaixou e foi para o lado
  }, 200);
  setTimeout(() => {
    const cabeca = renderer.xr.getCamera().position;
    console.log("sessão aberta | olhos:", renderer.xr.getCamera().cameras.length, "| cabeça em", cabeca.toArray().map((v) => v.toFixed(1)).join(" "));
  }, 600);
});
```

Clicando no botão **ENTER VR** que apareceu na página:

```text console
sessão aberta | olhos: 2 | cabeça em 0.5 1.2 0.0
```

A tela se divide em duas, uma para cada olho, e a cabeça está onde o código mandou. Tudo o que vem nos próximos artigos roda assim.

## O que dá para comandar

| Quero fingir que | Código |
| --- | --- |
| A pessoa andou | `oculos.position.set(1, 1.6, 0)` |
| Ela virou a cabeça | `oculos.quaternion.set(...)` |
| Moveu a mão direita | `oculos.controllers.right.position.set(...)` |
| Apertou o gatilho | `oculos.controllers.right.updateButtonValue("trigger", 1)` |
| Empurrou o analógico | `oculos.controllers.left.updateAxes("thumbstick", 0, -1)` |
| Largou os controles e usou as mãos | `oculos.primaryInputMode = "hand"` |

Como `oculos` foi posto no `window`, essas linhas também funcionam no console do navegador, com a sessão aberta.

## Não mande para o ar

O emulador **substitui** o aparelho. Publicado por engano, ele responde "sim, temos VR" para todo mundo. Carregue só no desenvolvimento:

```js no Vite
if (import.meta.env.DEV && !(await navigator.xr?.isSessionSupported("immersive-vr"))) {
  await import("./emulador.js");
}
```

O `import()` precisa terminar **antes** de criar o `VRButton`, porque o botão pergunta o suporte assim que nasce.

## Sem mexer no projeto

A mesma equipe publica a extensão **Immersive Web Emulator**, para Chrome e Edge. Ela põe uma aba nas ferramentas do desenvolvedor, com os óculos e os controles para arrastar com o mouse. É boa para olhar sites de outras pessoas. Aqui ela não foi executada; a descrição vem da página do projeto.

## O que só o aparelho mostra

```ramos
O emulador basta para isto?
A sessão abre e fecha sem erro -> sim
O botão certo faz a coisa certa -> sim
O objeto está na altura da mão -> quase; confira depois
Dá enjoo? -> só no aparelho
Roda a 72 quadros? -> só no aparelho
O texto dá para ler? -> só no aparelho
```

Para testar em um Quest de verdade, ligue-o ao computador pelo cabo, com o modo de desenvolvedor ativo. O Chrome do computador acha a aba dos óculos em `chrome://inspect`, e a opção de **encaminhar portas** deixa o aparelho abrir o seu `localhost`, que já conta como seguro.

> [!nao] O botão continua dizendo "VR NOT SUPPORTED" com o emulador
>
> O `installRuntime()` rodou tarde. Os `import` são executados na ordem em que aparecem; ponha o do emulador na **primeira** linha.

> [!atencao] Grave o que você testou
>
> Uma sequência de posições e botões, escrita em um arquivo, vira um **teste automático**: abre a sessão, pega o cubo, solta na caixa, confere. Foi assim que as cenas deste módulo foram conferidas.
