> [!definicao]
>
> O 3D não tem `:hover` nem `onclick`. Um objeto é só um desenho dentro do canvas. Com o [raio](/conceitos/raycaster) você monta os três momentos: **entrou**, **saiu** e **clicou**.

> [!analogia] O botão do elevador
>
> Você aproxima o dedo e o botão **acende**. Tirou, apaga. Apertou, a cabine vem. A luz não faz o elevador andar: ela conta que o botão existe e que ouviu você. Sem ela, todo mundo aperta cinco vezes.

```animacao
botao-do-elevador-threejs
```

## A cena que responde

```js cena.js
import * as THREE from "three";
import { cena, camera, renderer, aCadaQuadro } from "./palco.js";

const clicaveis = [];
for (let i = 0; i < 9; i++) {
  const bloco = new THREE.Mesh(
    new THREE.BoxGeometry(0.8, 0.8, 0.8),
    new THREE.MeshStandardMaterial({ color: "steelblue" }),
  );
  bloco.position.set((i % 3) - 1, Math.floor(i / 3) - 1, 0).multiplyScalar(1.1);
  bloco.userData.altura = 0;
  cena.add(bloco);
  clicaveis.push(bloco);
}

const tela = renderer.domElement;
const raio = new THREE.Raycaster();
const ponteiro = new THREE.Vector2(9, 9); // fora da tela, até o mouse chegar
const apertou = new THREE.Vector2();
let aceso = null;

function entrou(objeto) {
  objeto.material.emissive.set("#224466");
  tela.style.cursor = "pointer";
}
function saiu(objeto) {
  objeto.material.emissive.set("black");
  tela.style.cursor = "";
}
function clicou(objeto) {
  objeto.userData.altura = objeto.userData.altura ? 0 : 0.8;
  objeto.material.color.set(objeto.userData.altura ? "orange" : "steelblue");
}

tela.addEventListener("pointermove", (evento) => {
  ponteiro.set((evento.offsetX / tela.clientWidth) * 2 - 1, -(evento.offsetY / tela.clientHeight) * 2 + 1);
});
tela.addEventListener("pointerleave", () => ponteiro.set(9, 9));
tela.addEventListener("pointerdown", (evento) => apertou.set(evento.offsetX, evento.offsetY));
tela.addEventListener("click", (evento) => {
  const andou = Math.hypot(evento.offsetX - apertou.x, evento.offsetY - apertou.y);
  if (andou < 5 && aceso) clicou(aceso); // andou muito? era um arraste
});

aCadaQuadro((segundos, delta) => {
  raio.setFromCamera(ponteiro, camera);
  const agora = raio.intersectObjects(clicaveis)[0]?.object ?? null;
  if (agora !== aceso) {
    if (aceso) saiu(aceso);
    if (agora) entrou(agora);
    aceso = agora;
  }
  for (const { position, userData } of clicaveis) {
    position.z = THREE.MathUtils.damp(position.z, userData.altura, 8, delta);
  }
});
```

Aparece um painel de nove blocos. O que está sob o mouse fica mais claro. O que foi clicado fica laranja e vem para a frente.

## Só quando muda

O mouse manda dezenas de avisos por segundo. O objeto sob ele muda poucas vezes. A variável `aceso` guarda o último, e as funções só são chamadas na **troca**:

**A cada quadro**

```fluxo
Lançar o raio -> comparar com o aceso -> mudou? -> apagar o antigo -> acender o novo
```

Fazer o teste no laço, e não no `pointermove`, traz duas vantagens. O raio roda no máximo uma vez por quadro, e o destaque continua certo quando é o **objeto** que se move embaixo de um mouse parado.

## Arraste não é clique

Com o OrbitControls, a pessoa gira a cena apertando e soltando em cima de um objeto. O navegador chama isso de `click`. Comparar o lugar em que apertou com o lugar em que soltou separa os dois. Cinco pixels de folga perdoam a mão que treme.

## Dono certo do destaque

Se todos os blocos usarem **o mesmo material**, acender um acende todos. No exemplo, cada um tem o seu. Com cem blocos, prefira trocar o material inteiro:

```js trecho
const normal2 = new THREE.MeshStandardMaterial({ color: "steelblue" });
const destacado = new THREE.MeshStandardMaterial({ color: "deepskyblue", emissive: "#112244" });
cubo.material = destacado; // entrou
cubo.material = normal2;   // saiu
```

| Destaque | Efeito |
| --- | --- |
| `emissive` | Clareia, e mantém a cor |
| `scale` um pouco maior | Cresce, como um botão |
| Contorno | O mais claro de todos, com um passe de pós-processamento |
| Rótulo em HTML | Diz o nome da peça |

## No celular não há mouse

O dedo não paira: ele toca ou não toca. Tudo que só aparece ao passar o mouse **não existe** para quem usa o celular. Mostre as dicas com pontos visíveis, ou acenda no primeiro toque. O próximo artigo trata de [dedo, caneta e mouse](/conceitos/pointer-events-no-threejs).

> [!nao] O clique passa através dos botões
>
> Você clica em um botão HTML por cima da cena, e o objeto atrás também responde. Isso acontece quando se escuta o clique na `window`. Escute no **canvas**, como aqui.

> [!atencao] Aumente o alvo
>
> Um parafuso é pequeno demais para o dedo. Ponha em volta uma caixa invisível, com `material.visible = false`, e teste o raio nela. O raio ainda a encontra, e a pessoa acerta de primeira.
