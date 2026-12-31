> [!definicao]
>
> O **stencil** é uma camada invisível do tamanho da tela. Cada pixel guarda um **número pequeno**, de 0 a 255. Os materiais podem escrever ali e podem perguntar "que número está aqui?" antes de pintar.

> [!analogia] O molde vazado
>
> Para pintar uma estrela na parede, você cola um papelão com uma estrela recortada e passa o spray. A tinta só pega **onde há buraco**. Depois tira o papelão, e ninguém o vê. O molde não tem cor: ele decide onde a cor entra.

```animacao
molde-vazado-threejs
```

## Um portal

O `palco.js` não pede stencil, e isso se decide ao criar o renderizador. Aqui a cena é montada inteira:

```js cena.js
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const renderer = new THREE.WebGLRenderer({ antialias: true, stencil: true });
renderer.setSize(innerWidth, innerHeight);
document.body.append(renderer.domElement);

const cena = new THREE.Scene();
cena.background = new THREE.Color("#1a1d29");
const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 100);
camera.position.set(1.5, 0.6, 4);
const controles = new OrbitControls(camera, renderer.domElement);

const sol = new THREE.DirectionalLight("white", 3);
sol.position.set(3, 5, 4);
cena.add(sol, new THREE.AmbientLight("white", 0.6));

// 1. a máscara: escreve 1 no stencil e não pinta nada
const mascara = new THREE.Mesh(
  new THREE.CircleGeometry(1, 64),
  new THREE.MeshBasicMaterial({
    colorWrite: false,
    depthWrite: false,
    stencilWrite: true,
    stencilRef: 1,
    stencilZPass: THREE.ReplaceStencilOp, // onde passou, grava o 1
  }),
);
mascara.renderOrder = 1;

// 2. o outro mundo: só aparece onde o stencil vale 1
const soDentro = { stencilWrite: true, stencilRef: 1, stencilFunc: THREE.EqualStencilFunc };
const mundo = new THREE.Group();
const ceu = new THREE.Mesh(
  new THREE.SphereGeometry(8, 32, 16),
  new THREE.MeshBasicMaterial({ color: "orange", side: THREE.BackSide, ...soDentro }),
);
const planeta = new THREE.Mesh(
  new THREE.SphereGeometry(0.8, 48, 32),
  new THREE.MeshStandardMaterial({ color: "purple", ...soDentro }),
);
planeta.position.z = -2;
mundo.add(ceu, planeta);
mundo.traverse((objeto) => { objeto.renderOrder = 2; });

// 3. a moldura, um objeto comum
const moldura = new THREE.Mesh(
  new THREE.TorusGeometry(1.05, 0.08, 16, 64),
  new THREE.MeshStandardMaterial({ color: "silver" }),
);

cena.add(mascara, mundo, moldura);
renderer.setAnimationLoop(() => {
  controles.update();
  renderer.render(cena, camera);
});
```

Aparece um aro prateado, e **dentro dele** há um céu laranja com um planeta roxo. Fora do aro, nada desse mundo existe. Gire a cena: a vista de dentro muda como em uma janela de verdade.

## As propriedades

| Propriedade | Padrão | Significado |
| --- | --- | --- |
| `stencilWrite` | `false` | Liga o uso do stencil neste material |
| `stencilRef` | 0 | O número que o material usa |
| `stencilFunc` | `AlwaysStencilFunc` | A pergunta: sempre, igual, diferente, maior |
| `stencilZPass` | `KeepStencilOp` | O que gravar quando o pixel passa |
| `stencilZFail` | `KeepStencilOp` | O que gravar se há algo na frente |
| `stencilFail` | `KeepStencilOp` | O que gravar se a pergunta deu não |

O nome `stencilWrite` engana: ele liga **tudo**, a escrita e também a pergunta. O planeta só pergunta, e mesmo assim precisa dele.

## A ordem é obrigatória

**Um quadro do portal**

```fluxo
Stencil todo em 0 -> máscara grava 1 no círculo -> mundo pinta só onde é 1 -> tela pronta
```

Se o mundo fosse desenhado antes, encontraria tudo em 0 e não apareceria. Por isso a máscara tem `renderOrder` 1, e o mundo, 2. O assunto está em [ordem de desenho](/conceitos/ordem-de-desenho).

## Outras ideias

- **Raio X**: a máscara é uma lupa que segue o mouse. O esqueleto só aparece dentro dela.
- **O contrário**: com `NotEqualStencilFunc`, o objeto aparece em todo lugar **menos** ali. É assim que se abre um buraco no chão.
- **Contorno**: a peça grava 1. Uma cópia maior só pinta onde **não** é 1, e sobra a borda.
- **Vários portais**: dê um número a cada um. Com 1, 2 e 3, três portais mostram três mundos.

> [!nao] O outro mundo aparece na tela inteira
>
> Faltou `stencil: true` no renderizador. Sem essa camada, a pergunta sempre responde "sim", sem erro no console. Se você usa efeitos de pós-processamento, a textura deles também precisa de `stencilBuffer: true`.

> [!atencao] Um portal que se atravessa
>
> O stencil só mostra. Para o jogador **entrar**, observe quando a câmera cruza o plano do aro e troque os papéis: o mundo de dentro vira o principal, e o antigo passa a ser visto pela máscara.
