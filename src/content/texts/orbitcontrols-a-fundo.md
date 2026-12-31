> [!definicao]
>
> O `OrbitControls` gira a câmera em volta de um alvo. O [básico](/conceitos/orbitcontrols) você já viu. Aqui estão os ajustes que impedem o visitante de se perder, de atravessar o chão ou de ficar olhando para o nada.

> [!analogia] A estátua da praça
>
> O visitante anda em volta, chega perto, se afasta. A cerquinha não deixa **encostar**, e o chão não deixa ver **por baixo**. Ninguém se sente preso, porque a cerca está no lugar em que a pessoa pararia sozinha.

```animacao
estatua-da-praca-threejs
```

## Uma vitrine com cerca

```js cena.js
import * as THREE from "three";
import { cena, controles } from "./palco.js";

const estatua = new THREE.Mesh(
  new THREE.TorusKnotGeometry(0.6, 0.22, 128, 24),
  new THREE.MeshStandardMaterial({ color: "goldenrod" }),
);
estatua.position.y = 1.4;
const base = new THREE.Mesh(
  new THREE.CylinderGeometry(2.5, 2.5, 0.1, 64),
  new THREE.MeshStandardMaterial({ color: "slategray" }),
);
cena.add(estatua, base);

controles.target.set(0, 1.2, 0);         // o centro do giro
controles.minDistance = 3;               // a cerquinha
controles.maxDistance = 9;
controles.minPolarAngle = Math.PI * 0.15; // não olha bem de cima
controles.maxPolarAngle = Math.PI * 0.49; // não passa do chão
controles.enablePan = false;             // não sai do centro
controles.enableDamping = true;          // inércia
controles.autoRotate = true;             // gira sozinha
controles.autoRotateSpeed = 1;
```

Tente olhar por baixo do piso: a câmera desce até a altura da estátua e para. O ângulo é medido a partir do **alvo**, que está a 1,2 de altura.

## Os dois ângulos

O giro tem dois números, em [radianos](/conceitos/graus-e-radianos-no-threejs). O **polar** vai do topo até embaixo. O **azimutal** dá a volta, como os pontos de uma bússola.

| Ângulo polar | Onde a câmera está |
| --- | --- |
| `0` | Bem em cima, olhando para baixo |
| `Math.PI / 2` | Na altura do alvo |
| `Math.PI` | Bem embaixo, olhando para cima |

```js angulos.js
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const camera = new THREE.PerspectiveCamera();
const controles = new OrbitControls(camera); // sem elemento: só a conta
controles.maxPolarAngle = Math.PI * 0.49;

for (const [x, y, z] of [[0, 5, 0.001], [3, 3, 0], [0, -4, 4]]) {
  camera.position.set(x, y, z);
  controles.update();
  const graus = (r) => THREE.MathUtils.radToDeg(r).toFixed(0) + "°";
  console.log(`câmera em (${x}, ${y}, ${z})`.padEnd(26),
    "polar", graus(controles.getPolarAngle()), "| azimutal", graus(controles.getAzimuthalAngle()),
    "| altura final", camera.position.y.toFixed(1));
}
```

```bash
node angulos.js
```

```text saída
câmera em (0, 5, 0.001)    polar 0° | azimutal 0° | altura final 5.0
câmera em (3, 3, 0)        polar 45° | azimutal 90° | altura final 3.0
câmera em (0, -4, 4)       polar 88° | azimutal 0° | altura final 0.2
```

No terceiro caso, a câmera foi posta **embaixo** do chão. O limite a trouxe de volta para cima na primeira atualização.

Para limitar também a volta, como em um móvel encostado na parede, use `minAzimuthAngle` e `maxAzimuthAngle`.

## Zoom no ponteiro

Com `controles.zoomToCursor = true`, a rodinha aproxima do ponto **embaixo do mouse**, como nos mapas da internet. O alvo muda de lugar junto. Em um produto pequeno, prefira deixar desligado, para o objeto não sair do centro.

## Trocar botões, dedos e teclas

```js trecho
controles.mouseButtons.LEFT = THREE.MOUSE.PAN;     // esquerdo desloca
controles.mouseButtons.RIGHT = THREE.MOUSE.ROTATE; // direito gira
controles.touches.ONE = THREE.TOUCH.ROTATE;
controles.listenToKeyEvents(window); // setas deslocam; com Ctrl ou Shift, giram
```

## Botão de voltar ao começo

```js trecho
controles.saveState(); // guarda câmera, alvo e zoom
document.body.addEventListener("dblclick", () => controles.reset());
```

O `reset` pula de uma vez. Para voltar com suavidade, aproxime `camera.position` e `controles.target` aos poucos, como em [enquadrar um objeto](/conceitos/enquadrar-objeto).

## Saber quando a pessoa mexe

| Evento | Quando | Uso comum |
| --- | --- | --- |
| `start` | Começou a arrastar | Parar o giro automático |
| `change` | A câmera se moveu | [Desenhar só quando muda](/conceitos/animacao-no-threejs) |
| `end` | Soltou | Religar o giro depois de um tempo |

```js trecho
let espera;
controles.addEventListener("start", () => {
  clearTimeout(espera);
  controles.autoRotate = false;
});
controles.addEventListener("end", () => {
  espera = setTimeout(() => (controles.autoRotate = true), 4000);
});
```

Sem isso, a vitrine briga com o visitante: ele puxa para um lado e ela gira para o outro.

> [!nao] `enableDamping` ligado e nenhuma inércia
>
> A inércia acontece no `controles.update()`, que precisa rodar **em todo quadro**. O mesmo vale para o `autoRotate`. Chamar só no evento não basta.

> [!atencao] Teste em uma página com rolagem
>
> Na roda do mouse, o controle toma a rolagem para si, e a pessoa fica presa na vitrine. Em página comprida, desligue `enableZoom`, ou exija Ctrl junto com a roda, como fazem os mapas.
