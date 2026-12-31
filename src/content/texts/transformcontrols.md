> [!definicao]
>
> O `TransformControls` desenha **alças** em volta de um objeto: setas para mover, anéis para girar e cubinhos para mudar o tamanho. A pessoa puxa a alça, e o objeto muda só naquele eixo.

> [!analogia] A máquina de pegar ursinho
>
> Uma alavanca leva a garra para a direita, outra para a frente, um botão desce. Cada comando mexe em **uma direção**, e por isso dá para acertar o lugar. Puxar a garra solta com a mão seria mais livre e muito menos preciso.

```animacao
maquina-de-ursinho-threejs
```

## As alças

```js cena.js
import * as THREE from "three";
import { TransformControls } from "three/addons/controls/TransformControls.js";
import { cena, camera, renderer, controles } from "./palco.js";

const caixa = new THREE.Mesh(
  new THREE.BoxGeometry(),
  new THREE.MeshStandardMaterial({ color: "orange" }),
);
caixa.position.y = 0.5;
cena.add(caixa, new THREE.GridHelper(10, 10, "gray", "dimgray"));

const alcas = new TransformControls(camera, renderer.domElement);
alcas.attach(caixa);
cena.add(alcas.getHelper()); // o desenho das setas

// enquanto puxa uma alça, a câmera fica parada
alcas.addEventListener("dragging-changed", (evento) => {
  controles.enabled = !evento.value;
});

addEventListener("keydown", (evento) => {
  if (evento.key === "g") alcas.setMode("translate");
  if (evento.key === "r") alcas.setMode("rotate");
  if (evento.key === "s") alcas.setMode("scale");
  if (evento.key === "Escape") alcas.reset(); // desfaz o arraste atual
});
```

Aparecem três setas coloridas saindo da caixa: vermelha no X, verde no Y e azul no Z. As teclas G, R e S trocam o modo, como no Blender.

## Os três modos

| Modo | Alça | Encaixe |
| --- | --- | --- |
| `translate` | Setas e quadradinhos | `translationSnap`, em unidades |
| `rotate` | Anéis | `rotationSnap`, em radianos |
| `scale` | Cubinhos | `scaleSnap` |

Os quadradinhos entre as setas movem em **dois eixos** de uma vez, como arrastar no chão.

## Andar de passo em passo

Montar móveis alinhados à mão livre é um sofrimento. Com o encaixe, a peça pula de meio em meio metro:

```js trecho
alcas.setTranslationSnap(0.5);
alcas.setRotationSnap(THREE.MathUtils.degToRad(15));
alcas.setScaleSnap(0.1);
```

Muitos editores ligam o encaixe só com o Shift apertado. Para desligar, passe `null`.

## Mundo ou objeto

Com `alcas.setSpace("local")`, as setas acompanham a rotação do objeto. Com `"world"`, o padrão, seguem os [eixos da cena](/conceitos/espaco-local-e-do-mundo). Uma gaveta inclinada desliza bem no modo local. No modo de escala, as alças são sempre locais.

## Limitar o que se pode fazer

```js trecho
alcas.showY = false; // sem a seta de subir: a peça fica no chão
alcas.minX = -4;     // não sai da sala
alcas.maxX = 4;
alcas.minZ = -4;
alcas.maxZ = 4;
alcas.size = 0.8;    // alças um pouco menores
```

## Escolher o objeto com um clique

As alças prendem em um objeto por vez. O caminho comum é lançar um [raio](/conceitos/raycaster) e prender no que foi atingido:

```js trecho
const raio = new THREE.Raycaster();
renderer.domElement.addEventListener("dblclick", (evento) => {
  const ponto = new THREE.Vector2(
    (evento.clientX / innerWidth) * 2 - 1,
    -(evento.clientY / innerHeight) * 2 + 1,
  );
  raio.setFromCamera(ponto, camera);
  const [primeiro] = raio.intersectObjects(moveis);
  if (primeiro) alcas.attach(primeiro.object);
  else alcas.detach();
});
```

Passe só a lista do que se pode mover. Se passar a cena inteira, o raio acerta as próprias alças e o chão.

## Salvar e desfazer

O evento `mouseDown` marca o começo e o `mouseUp`, o fim. Guarde a posição no começo, e você tem o "desfazer":

```js trecho
const historico = [];
alcas.addEventListener("mouseDown", () => {
  const { object } = alcas;
  historico.push({ object, matriz: object.matrix.clone() });
});
function desfazer() {
  const ultimo = historico.pop();
  ultimo?.matriz.decompose(ultimo.object.position, ultimo.object.quaternion, ultimo.object.scale);
}
```

> [!nao] `cena.add(alcas)` dá erro
>
> Em versões antigas, o controle era um objeto da cena. Hoje ele não é, e o console diz que aquilo não é um `Object3D`. Adicione `alcas.getHelper()`.

> [!atencao] Precisão pede números
>
> Ao lado das alças, mostre três campos com a posição. Quem quer "exatamente 1,20" digita, e quem quer "mais ou menos ali" arrasta.
