> [!definicao]
>
> **Three.js**, **Babylon.js**, **PlayCanvas** e **Spline** colocam 3D no navegador. Eles diferem em quanto já vem pronto e em onde você trabalha: no código ou em um editor visual.

> [!analogia] Quatro jeitos de fazer uma festa
>
> Comprar os ingredientes e cozinhar **do seu jeito** (Three.js). Alugar um salão com cozinha, som e equipe (Babylon.js). Um salão que se decora **pela internet**, com a turma toda (PlayCanvas). Ou encomendar pelo aplicativo, escolhendo os enfeites na tela (Spline).

```animacao
quatro-festas-threejs
```

## A comparação

| | Three.js | Babylon.js | PlayCanvas | Spline |
| --- | --- | --- | --- | --- |
| O que é | Biblioteca | Motor de jogos | Motor e editor | Ferramenta visual |
| Onde se trabalha | Código | Código | Editor on-line ou código | Editor on-line |
| Física | Você escolhe e instala | Integração pronta | Integração pronta | Pronta no editor |
| Editor de cena | Básico | Ferramentas por assunto | Completo | Completo |
| Versão no npm | 0.188 | 9.40 | 2.25 | Só o tocador |
| Licença | MIT | Apache 2.0 | MIT, o motor | Proprietária |
| Preço | Grátis | Grátis | Editor grátis para projetos públicos | Grátis com limites |

Versões e planos conferidos em dezembro de 2026. No PlayCanvas, projetos privados pedem plano pago, a partir de 15 dólares por mês. No Spline, os planos pagos começam em 12 dólares por mês no contrato anual e tiram a marca d'água.

## O mesmo cubo em dois deles

Three.js: você monta cada peça.

```js trecho
const cena = new THREE.Scene();
const cubo = new THREE.Mesh(
  new THREE.BoxGeometry(1, 1, 1),
  new THREE.MeshStandardMaterial({ color: "tomato" }),
);
cena.add(cubo);
```

Babylon.js: a cena pertence ao motor, e a forma já nasce dentro dela.

```js trecho
const motor = new BABYLON.Engine(canvas, true);
const cena = new BABYLON.Scene(motor);
const cubo = BABYLON.MeshBuilder.CreateBox("cubo", { size: 1 }, cena);
```

Os conceitos são os mesmos: cena, malha, material, câmera e luz. Aprender um deles encurta o caminho nos outros.

Um cuidado: no Three.js, o eixo Z positivo vem **na sua direção**. No Babylon.js, por padrão, ele vai **para o fundo**. Copiar posições de um para o outro espelha a cena.

## Como escolher

```ramos
O que você precisa?
Um site com um toque de 3D, com controle total -> Three.js
Um jogo completo, em código -> Babylon.js ou PlayCanvas
Um time com artistas mexendo na cena -> PlayCanvas
Uma peça visual, sem programar -> Spline
Um projeto em React -> Three.js, com React Three Fiber
```

## Por que esta trilha usa o Three.js

- É, de longe, o mais baixado dos quatro no npm. Há mais exemplos e respostas prontas.
- Ele mostra as peças. Você entende o que acontece por baixo.
- Há um ecossistema grande em volta: React Three Fiber, Rapier, Drei.

O preço dessa liberdade: decisões que um motor já tomou ficam com você. Física, estrutura de pastas e fases do jogo são escolhas suas.

> [!nao] Escolher pela demonstração mais bonita
>
> Toda página inicial mostra um trabalho de meses, feito por especialistas. Monte um protótipo de um dia com a **sua** ideia, em dois deles, e compare.

> [!atencao] Dá para misturar
>
> Um modelo criado no Spline ou no Blender pode ser exportado em glTF e aberto no Three.js. O artista trabalha em uma ferramenta, e você em outra. Confira se o plano do Spline libera a exportação que você quer.
