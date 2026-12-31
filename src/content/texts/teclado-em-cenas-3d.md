> [!definicao]
>
> Muita gente não usa mouse: por uma limitação nas mãos, por usar leitor de tela ou por preferência. Navegar pelo **teclado** é andar entre os itens com Tab ou setas e agir com Enter. O item da vez é o que tem o **foco**.

> [!analogia] O controle remoto
>
> Na televisão, não há ponteiro. As setas andam de filme em filme, e um **contorno** mostra onde você está. O OK escolhe, o Voltar volta. Se o contorno sumisse, você apertaria botões no escuro.

```animacao
controle-remoto-threejs
```

## Um botão para cada objeto

Objetos 3D não recebem foco. Botões recebem. O caminho mais firme é ter um **botão de verdade** por objeto e ligar os dois:

```js cena.js
import * as THREE from "three";
import { cena, camera, controles, aCadaQuadro } from "./palco.js";

controles.enabled = false;
const obras = [["Vaso", "peru"], ["Esfera", "skyblue"], ["Coluna", "lightgray"], ["Anel", "gold"]];
const formas = [
  new THREE.LatheGeometry([[0.2, -0.5], [0.45, -0.2], [0.2, 0.3], [0.3, 0.5]].map((p) => new THREE.Vector2(...p)), 32),
  new THREE.SphereGeometry(0.45), new THREE.CylinderGeometry(0.2, 0.2, 1), new THREE.TorusGeometry(0.35, 0.12),
];

const menu = document.createElement("nav");
menu.setAttribute("aria-label", "Obras da sala");
menu.style.cssText = "position:fixed;bottom:16px;left:16px;display:flex;gap:8px";
document.body.append(menu);

const alvo = new THREE.Vector3();
let distancia = 6;

const pecas = obras.map(([nome, color], i) => {
  const peca = new THREE.Mesh(
    formas[i],
    new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide }),
  );
  peca.position.x = (i - 1.5) * 1.5;
  cena.add(peca);

  const botao = document.createElement("button");
  botao.textContent = nome;
  botao.style.cssText = "font-size:1rem;padding:8px 14px";
  botao.addEventListener("focus", () => {
    pecas.forEach((p) => p.material.emissive.set("black"));
    peca.material.emissive.set("#443300"); // acende a peça da vez
    alvo.copy(peca.position);              // e a câmera olha para ela
    distancia = 4;
  });
  botao.addEventListener("click", () => (distancia = 2)); // Enter e espaço também clicam
  menu.append(botao);
  return peca;
});

menu.addEventListener("keydown", (evento) => {
  const botoes = [...menu.children];
  const atual = botoes.indexOf(document.activeElement);
  const passo = { ArrowRight: 1, ArrowLeft: -1 }[evento.key];
  if (passo) botoes[(atual + passo + botoes.length) % botoes.length].focus();
  if (evento.key === "Escape") distancia = 6;
});

const olhar = new THREE.Vector3();
aCadaQuadro((segundos, delta) => {
  const quanto = 1 - Math.exp(-5 * delta);
  olhar.lerp(alvo, quanto);
  camera.position.lerp(new THREE.Vector3(alvo.x, 0.6, distancia), quanto);
  camera.lookAt(olhar);
});
```

Aperte Tab: o primeiro botão ganha o contorno, e a câmera vai até o vaso. As setas passeiam entre as obras, Enter aproxima e Esc afasta.

## Por que botões

| Precisa de | Botão em HTML | Objeto com código seu |
| --- | --- | --- |
| Receber o Tab | Já vem | Você faz |
| Enter e espaço | Já vêm | Você faz |
| Nome no leitor de tela | O texto dele | Você faz |
| Contorno de foco | Do navegador | Você desenha |

O menu também ajuda quem usa mouse: a pessoa vê a lista do que existe na sala. Se ele não combina com o desenho, esconda-o até receber foco, como os sites fazem com o "pular para o conteúdo".

## Girar a cena com as setas

Quando a cena inteira é **um** objeto que se gira, dê o foco ao canvas:

```js trecho
const tela = renderer.domElement;
tela.tabIndex = 0; // entra na ordem do Tab
tela.setAttribute("role", "application");
tela.setAttribute("aria-label", "Cubo. Use as setas para girar.");
tela.addEventListener("keydown", (evento) => {
  const giro = { ArrowLeft: -0.2, ArrowRight: 0.2 }[evento.key];
  if (!giro) return; // as outras teclas seguem a vida
  evento.preventDefault();
  cubo.rotation.y += giro;
});
```

O ouvinte está **no canvas**, e não na `window`. As setas só giram o cubo quando ele tem o foco. No resto do tempo, elas rolam a página.

## Três regras

1. **Dá para sair.** O Tab sempre leva adiante. Uma cena que segura o Tab prende a pessoa.
2. **Dá para ver onde está.** Nunca escreva `outline: none` sem pôr outra marca no lugar.
3. **Dá para fazer tudo.** Arrastar pede uma alternativa: "escolher a peça", depois "escolher o lugar".

## O zoom também

Rodinha e pinça não existem no teclado. Dois botões, **+** e **-**, resolvem para todos, inclusive para quem não descobriu a pinça:

```js trecho
const mais = document.createElement("button");
mais.textContent = "+";
mais.setAttribute("aria-label", "Aproximar");
mais.addEventListener("click", () => {
  camera.zoom = Math.min(camera.zoom * 1.25, 4);
  camera.updateProjectionMatrix();
});
document.body.append(mais);
```

> [!nao] `evento.preventDefault()` em toda tecla
>
> O Tab para de funcionar, e a pessoa fica **presa** na cena. Bloqueie só as teclas que você usa, e só quando a cena tem o foco.

> [!atencao] Esconda o mouse
>
> Vire o mouse de cabeça para baixo e tente fazer a tarefa principal da página: achar o produto, trocar a cor, comprar. O ponto em que você travar é o próximo conserto.
