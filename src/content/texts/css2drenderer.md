> [!definicao]
>
> O `CSS2DRenderer` põe **elementos HTML** em cima da cena e os move para acompanhar objetos 3D. O texto é da página: usa CSS, pode ser selecionado, tem link e botão.

> [!analogia] O guia de turismo
>
> No meio da multidão, o guia segura uma **plaquinha** acima da cabeça. A placa anda com ele. E quem está longe continua lendo, porque ela está **virada para o grupo**. Ninguém escreveu o nome na testa do guia.

```animacao
guia-de-turismo-threejs
```

## Planetas com nome

```js cena.js
import * as THREE from "three";
import { CSS2DRenderer, CSS2DObject } from "three/addons/renderers/CSS2DRenderer.js";
import { cena, camera, aCadaQuadro } from "./palco.js";

const camadaHTML = new CSS2DRenderer();
camadaHTML.setSize(innerWidth, innerHeight);
camadaHTML.domElement.style.cssText = "position:fixed;inset:0;pointer-events:none";
document.body.append(camadaHTML.domElement);
addEventListener("resize", () => camadaHTML.setSize(innerWidth, innerHeight));

function etiqueta(texto) {
  const caixa = document.createElement("button");
  caixa.textContent = texto;
  caixa.style.cssText = "pointer-events:auto;padding:4px 10px;border:0;border-radius:99px;font:14px sans-serif";
  caixa.addEventListener("click", () => console.log("abrir a ficha de", texto));
  return new CSS2DObject(caixa);
}

const planetas = [["Mercúrio", 0.25, "gray", 1.2], ["Vênus", 0.4, "khaki", 2.2], ["Terra", 0.45, "dodgerblue", 3.4]];
const orbitas = planetas.map(([nome, raio, color, distancia], i) => {
  const orbita = new THREE.Group();
  const planeta = new THREE.Mesh(
    new THREE.SphereGeometry(raio, 48, 24),
    new THREE.MeshStandardMaterial({ color }),
  );
  planeta.position.x = distancia;
  const rotulo = etiqueta(nome);
  rotulo.position.y = raio + 0.1; // preso ao topo do planeta
  rotulo.center.set(0.5, 1);      // a ponta de baixo da etiqueta fica nesse ponto
  planeta.add(rotulo);
  orbita.add(planeta);
  orbita.rotation.y = i * 2;
  cena.add(orbita);
  return orbita;
});

aCadaQuadro((segundos, delta) => {
  orbitas.forEach((orbita, i) => (orbita.rotation.y += delta * 0.5 / (i + 1)));
  camadaHTML.render(cena, camera); // a mesma cena, a mesma câmera
});
```

No console, depois de um clique em "Vênus":

```text console
abrir a ficha de Vênus
```

Cada planeta leva um botão com o seu nome. O clique chega ao botão, como em qualquer página.

## Duas camadas

**O que está na tela**

```fluxo
Canvas com a cena -> camada transparente por cima -> etiquetas posicionadas com CSS
```

A linha `pointer-events: none` na camada deixa o mouse **passar** para o canvas. Cada etiqueta liga de volta com `auto`, para receber o clique dela. Sem a primeira linha, a câmera para de girar. Sem a segunda, o botão não funciona.

## Etiqueta ou texto na cena

| | `CSS2DObject` | Texto na cena |
| --- | --- | --- |
| Nitidez | Sempre perfeita | Depende da distância |
| Tamanho | Fixo na tela | Diminui ao longe |
| Links, seleção, tradução | Sim | Não |
| Fica atrás dos objetos | Não | Sim |
| Centenas de itens | Pesa | Aguenta |

Para uma placa que faz parte do mundo, como o letreiro da padaria, use [texto na cena](/conceitos/texto-3d) ou uma [textura de canvas](/conceitos/canvas-como-textura).

## Esconder o que está atrás

O HTML está em outra camada e não conhece profundidade: a etiqueta aparece mesmo com o planeta escondido. Para corrigir, lance um [raio](/conceitos/raycaster) da câmera até ela e veja se bate em algo antes:

```js trecho
const raio = new THREE.Raycaster();
const lugar = new THREE.Vector3();
function escondida(rotulo, obstaculos) {
  rotulo.getWorldPosition(lugar);
  const distancia = lugar.distanceTo(camera.position);
  raio.set(camera.position, lugar.sub(camera.position).normalize());
  raio.far = distancia - 0.05;
  return raio.intersectObjects(obstaculos).length > 0;
}
```

Faça a transição com `opacity`, e não com `display`: a etiqueta aparece e some com calma. Testar três vezes por segundo já basta.

## Muitas etiquetas

Cada uma é um elemento da página, e o navegador refaz a posição de todos em todo quadro. Com dezenas, tudo bem. Com centenas, mostre só as mais próximas, ou só a do objeto escolhido.

Ao remover um objeto da cena, tire também a etiqueta com `planeta.remove(rotulo)`. É isso que apaga o elemento da página.

> [!nao] As etiquetas não aparecem
>
> Faltou `camadaHTML.render(cena, camera)` no laço, ou a camada ficou **embaixo** do canvas. Confira também o texto branco sobre fundo branco.

> [!atencao] Pontos de interesse
>
> O padrão das lojas é uma bolinha numerada, que abre um texto ao tocar. Ela ocupa pouco, não tapa o produto e funciona com o dedo. Use um `<button>`: ele já responde ao teclado.
