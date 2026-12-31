> [!definicao]
>
> O **ciclo de um jogo** (*game loop*) é o laço que nunca para enquanto a página está aberta. Em cada volta: **ler** o que a pessoa fez, **atualizar** o mundo um pouquinho e **desenhar** o resultado.

> [!analogia] A lanchonete do bairro
>
> O chapeiro olha a comanda, vira o hambúrguer, entrega o prato. Olha, vira, entrega. Se ele só olhasse, nada sairia. Se só virasse, sairia errado. E quando a porta está fechada, ele limpa a chapa e **não vira nada**: é a pausa.

```animacao
lanchonete-do-bairro-threejs
```

## Um jogo inteiro

Frutas caem, o cesto apanha, e três erros acabam a partida.

```js cena.js
import * as THREE from "three";
import { cena, camera, controles, aCadaQuadro } from "./palco.js";

// ler: o teclado só anota; quem decide é o laço
const teclas = new Set();
addEventListener("keydown", (e) => teclas.add(e.code));
addEventListener("keyup", (e) => teclas.delete(e.code));

const cesto = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.4, 0.5, 24, 1, true), new THREE.MeshStandardMaterial({ color: "peru", side: THREE.DoubleSide }));
const frutas = Array.from({ length: 5 }, () => new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 16), new THREE.MeshStandardMaterial({ color: "tomato" })));
cena.add(cesto, ...frutas);

const letreiro = document.createElement("p");
letreiro.style.cssText = "position:fixed;inset:16px 0 auto;text-align:center;color:white;font:22px sans-serif";
document.body.append(letreiro);

let fase = "menu"; // menu, jogando, pausado, fim
let pontos = 0, vidas = 3;
const sortear = (fruta) => fruta.position.set(THREE.MathUtils.randFloatSpread(7), 4 + Math.random() * 5, 0);

function comecar() {
  pontos = 0;
  vidas = 3;
  cesto.position.set(0, -2, 0);
  frutas.forEach(sortear);
  fase = "jogando";
}
addEventListener("keydown", (e) => {
  if (e.repeat) return; // segurar a tecla não conta de novo
  if (e.code === "Enter" && (fase === "menu" || fase === "fim")) comecar();
  if (e.code === "KeyP" && (fase === "jogando" || fase === "pausado")) fase = fase === "jogando" ? "pausado" : "jogando";
});
addEventListener("blur", () => { teclas.clear(); if (fase === "jogando") fase = "pausado"; });

function atualizar(delta) {
  const lado = Number(teclas.has("ArrowRight")) - Number(teclas.has("ArrowLeft"));
  cesto.position.x = THREE.MathUtils.clamp(cesto.position.x + lado * 7 * delta, -3.6, 3.6);
  for (const fruta of frutas) {
    fruta.position.y -= (2 + pontos * 0.05) * delta; // cada ponto acelera um tico
    if (fruta.position.distanceTo(cesto.position) < 0.6) { pontos++; sortear(fruta); }
    else if (fruta.position.y < -3) { vidas--; sortear(fruta); }
  }
  if (vidas <= 0) fase = "fim";
}
const textos = {
  menu: () => "Enter para começar",
  jogando: () => `Pontos: ${pontos}   Vidas: ${vidas}`,
  pausado: () => "Pausado. P para voltar",
  fim: () => `Fim! ${pontos} pontos. Enter para jogar de novo`,
};
controles.enabled = false;
camera.position.set(0, 0, 8);
camera.lookAt(0, 0, 0);
frutas.forEach(sortear);

aCadaQuadro((segundos, delta) => {
  if (fase === "jogando") atualizar(Math.min(delta, 0.05)); // só o jogo aberto anda
  letreiro.textContent = textos[fase]();                     // desenhar, sempre
});
```

São oitenta linhas, e já é um jogo: começa, dificulta, acaba e recomeça. As setas movem o cesto, e a tecla `P` pausa.

## A placa na porta

A variável `fase` é a peça mais importante. Sem ela, o cesto anda durante o menu e as frutas caem depois do fim.

```ramos
fase
menu -> Enter leva a jogando
jogando -> P leva a pausado; zero vidas leva a fim
pausado -> P volta a jogando
fim -> Enter zera tudo e volta a jogando
```

A pausa **não** para o laço. Ela só pula o `atualizar`. A cena continua na tela, e a câmera e o menu seguem vivos. Trocar de aba também pausa: é o que o `blur` faz.

## Reaproveitar em vez de criar

São cinco frutas do começo ao fim. A que cai volta para cima com outro lugar. Criar e apagar objetos sem parar enche a memória, e o navegador para o jogo por um instante para limpar. É a causa do soluço que aparece **de tempos em tempos**.

Para tiros e moedas, guarde uma **reserva**: 30 objetos prontos, com `visible = false`. Pegue um, use, devolva.

## Um passo sempre igual

O `Math.min(delta, 0.05)` impede um salto quando a máquina engasga. Para um jogo com física, vá além e use o [passo fixo](/conceitos/sincronizar-fisica-e-desenho).

| Fica onde | O quê |
| --- | --- |
| Evento de teclado | Anotar a tecla; ações de uma vez só, como pausar |
| `atualizar` | Movimento, colisão, placar, fim |
| Fora da pausa | Letreiro, menu, câmera, música |

> [!nao] O cesto anda aos trancos
>
> O movimento foi feito dentro do `keydown`. O teclado manda um aviso, espera meio segundo e só então repete. Anote a tecla em um `Set` e mova no laço, a cada quadro.

> [!atencao] Comece feio
>
> Cubo, esfera e cor lisa. Se não é gostoso apanhar uma bola vermelha com um cilindro, não será com um modelo lindo. Arte vem depois que o jogo prende.
