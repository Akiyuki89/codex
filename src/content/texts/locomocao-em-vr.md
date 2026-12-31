> [!definicao]
>
> A sala da pessoa tem dois metros. O seu museu tem cinquenta. **Locomoção** é o jeito de percorrer a cena sem andar de verdade. O perigo é o **enjoo**: os olhos dizem que o corpo se move, e o ouvido, que cuida do equilíbrio, diz que não. O cérebro não gosta da contradição.

> [!analogia] Ler no carro
>
> No banco de trás, você abre um livro. Os olhos dizem "parado". O corpo sente cada curva. Em dez minutos, o estômago reclama. Na VR é o **inverso**, e o resultado é o mesmo: os olhos veem a curva, e o corpo está parado na cadeira.

```animacao
ler-no-carro-threejs
```

## O carrinho

Dentro da sessão, a posição da câmera é da pessoa, e mexer nela não funciona. A saída é colocar a câmera e os controles dentro de um **grupo**, e mover o grupo. É o vagão que anda com o passageiro dentro.

```js cena.js
import "./emulador.js";
import * as THREE from "three";
import { cena, camera, grade, renderer, aCadaQuadro } from "./palco-xr.js";

const carrinho = new THREE.Group();
carrinho.add(camera);
cena.add(carrinho);

for (let i = 0; i < 6; i++) {
  const coluna = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.3, 3, 24), new THREE.MeshStandardMaterial({ color: "ivory" }));
  coluna.position.set(i % 2 ? 2 : -2, 1.5, -2 - Math.floor(i / 2) * 3);
  cena.add(coluna);
}

const piso = new THREE.Mesh(new THREE.PlaneGeometry(24, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ visible: false }));
const alvo = new THREE.Mesh(new THREE.RingGeometry(0.25, 0.32, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "tomato" }));
alvo.position.y = 0.02;
alvo.visible = false;
cena.add(piso, alvo);

const raio = new THREE.Raycaster();
const miras = [0, 1].map((lado) => {
  const mira = renderer.xr.getController(lado);
  mira.addEventListener("selectstart", () => { mira.userData.mirando = true; });
  mira.addEventListener("selectend", () => {
    mira.userData.mirando = false;
    if (!alvo.visible) return;
    const cabeca = new THREE.Vector3().setFromMatrixPosition(camera.matrixWorld);
    carrinho.position.x += alvo.position.x - cabeca.x;
    carrinho.position.z += alvo.position.z - cabeca.z;
    alvo.visible = false;
    console.log("foi para", carrinho.position.toArray().map((v) => v.toFixed(1)).join(" "));
  });
  carrinho.add(mira);
  return mira;
});

aCadaQuadro(() => {
  const mira = miras.find((m) => m.userData.mirando);
  if (!mira) return;
  raio.setFromXRController(mira);
  const [toque] = raio.intersectObject(piso);
  alvo.visible = Boolean(toque);
  if (toque) alvo.position.set(toque.point.x, 0.02, toque.point.z);
});
```

Segure o gatilho, aponte para o chão, solte. No emulador, com a mão direita apontada para baixo:

```text console
foi para 0.0 0.0 -4.5
```

Repare na conta da chegada: ela desconta a posição **da cabeça**. A pessoa pode ter dado um passo na sala antes de teleportar. Sem o desconto, ela cai um passo ao lado do alvo.

## Os modos de andar

| Modo | Conforto | Presença |
| --- | --- | --- |
| Andar de verdade | Total | Total, e só cabe na sala |
| Teleporte | Alto | Quebra um pouco |
| Andar com o analógico, com moldura escura | Médio | Boa |
| Andar com o analógico, livre | Baixo | A melhor, para quem aguenta |
| Câmera que voa sozinha | Péssimo | Evite |

A **moldura escura**, ou vinheta, escurece as bordas da vista durante o movimento. É na borda dos olhos que o cérebro mais percebe velocidade.

## Girar em saltos

Girar aos poucos com o analógico enjoa mais do que andar. O giro **em saltos** troca de direção de uma vez:

```js no Vite
let solto = true;
function girarEmSaltos(eixoX) {
  if (Math.abs(eixoX) < 0.6) { solto = true; return; }
  if (!solto) return;
  solto = false;
  carrinho.rotateY(-Math.sign(eixoX) * MathUtils.degToRad(30));
}
```

O `solto` faz valer **um** salto por empurrão. Sem ele, seriam setenta por segundo. Para girar em torno da pessoa, e não do centro do carrinho, compense a posição da cabeça como no teleporte.

## Se for andar com o analógico

- Velocidade constante, perto de **1,5 metro por segundo**. Acelerar aos poucos é pior do que sair de uma vez.
- Direção pela mão ou pela cabeça, à escolha da pessoa.
- Nada de balançar a câmera para imitar passos.
- Nunca suba ou desça sem aviso.

```ramos
Que modo oferecer?
Museu, loja, apartamento -> teleporte
Mesa de trabalho, tudo ao alcance -> nenhum; ninguém sai do lugar
Jogo de ação -> analógico com moldura, e teleporte como opção
Público que nunca usou óculos -> teleporte, e sessão curta
```

## O enjoo que vem do computador

Movimento não é a única causa. Quadro perdido, atraso entre virar a cabeça e ver a imagem, e horizonte torto enjoam até quem está parado. Por isso, em VR, desempenho é uma questão de **saúde**: veja [Desempenho em óculos](/conceitos/desempenho-em-vr).

> [!nao] Depois do teleporte, os controles ficaram para trás
>
> As miras foram postas direto na cena. Elas precisam ser filhas do **mesmo** carrinho da câmera, e o modelo da mão também.

> [!atencao] Teste com quem nunca usou
>
> Quem desenvolve se acostuma, e deixa de sentir. Chame alguém novo, deixe cinco minutos, e pergunte como está. Se a pessoa disser "um pouco estranho", mude o movimento.
