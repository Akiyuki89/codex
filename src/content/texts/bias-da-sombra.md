> [!definicao]
>
> O **bias** é uma folga na comparação entre a distância do ponto e a distância guardada no mapa de sombra. Sem folga, a superfície acha que está **atrás de si mesma** e aparece riscada.

> [!analogia] O calço da mesa
>
> A mesa balança: um pé está um milímetro curto. Um pedaço de papel dobrado resolve. Mas se você empolga e põe um **livro**, a mesa fica torta. O calço certo é o menor que faz parar de balançar.

```animacao
calco-da-mesa-threejs
```

## Os três casos

```js cena.js
import * as THREE from "three";
import { cena, camera, renderer, sol } from "./palco.js";

renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.BasicShadowMap; // mostra melhor o defeito
sol.castShadow = true;
sol.position.set(3, 2.2, 1.5); // sol baixo: o pior caso
sol.shadow.camera.near = 0.5;
sol.shadow.camera.far = 10.5; // 10 metros de fundo

const chao = new THREE.Mesh(
  new THREE.PlaneGeometry(9, 9),
  new THREE.MeshStandardMaterial({ color: "white", side: THREE.DoubleSide }),
);
chao.rotation.x = -Math.PI / 2;
const muro = new THREE.Mesh(
  new THREE.BoxGeometry(0.15, 0.8, 1.4),
  new THREE.MeshStandardMaterial({ color: "tomato" }),
);
muro.position.y = 0.4;
for (const peca of [chao, muro]) peca.castShadow = peca.receiveShadow = true;
cena.add(chao, muro);

const folgas = [0, -0.002, -0.05]; // nenhuma, boa, exagerada
camera.position.set(-1, 3, 4.5);

renderer.setAnimationLoop(() => {
  const largura = innerWidth / 3;
  camera.aspect = largura / innerHeight;
  camera.updateProjectionMatrix();
  camera.lookAt(-0.4, 0, 0);
  renderer.setScissorTest(true);
  folgas.forEach((folga, i) => {
    sol.shadow.bias = folga;
    renderer.setViewport(i * largura, 0, largura, innerHeight);
    renderer.setScissor(i * largura, 0, largura, innerHeight);
    renderer.render(cena, camera);
  });
});
```

À esquerda, o chão está coberto de **listras**. No meio, limpo, com a sombra praticamente encostada no muro. À direita, a sombra **se soltou** do pé do muro, como se ele flutuasse.

O piso usa `side: THREE.DoubleSide` para o defeito aparecer inteiro. Você vai entender por quê mais abaixo.

Os dois defeitos têm nome em inglês, úteis para pesquisar: *shadow acne* e *peter panning*, por causa do Peter Pan, que perdeu a sombra.

## De onde vêm as listras

Um pixel do mapa cobre um pedaço do chão, e guarda **uma distância** para o pedaço todo. Com o sol inclinado, metade desse pedaço está um pouco mais perto da luz, e metade, um pouco mais longe:

```js degrau.js
const larguraDoPixel = 10 / 512; // caixa de 10 m, mapa de 512
for (const graus of [90, 60, 30, 10]) {
  const inclinacao = 1 / Math.tan((graus * Math.PI) / 180);
  const erro = (larguraDoPixel / 2) * inclinacao;
  console.log(`sol a ${graus}°`.padEnd(11), "erro de até", (erro * 1000).toFixed(1), "mm");
}
```

```bash
node degrau.js
```

```text saída
sol a 90°   erro de até 0.0 mm
sol a 60°   erro de até 5.6 mm
sol a 30°   erro de até 16.9 mm
sol a 10°   erro de até 55.4 mm
```

Com o sol a pino, não há erro. Quanto mais baixo o sol, maior a folga necessária. É por isso que o projeto fica bom ao meio-dia e cheio de listras no fim da tarde.

A conta mostra também que o erro nasce da **largura do pixel**. Uma [caixa mais justa](/conceitos/camera-da-sombra) ou um mapa maior reduzem as listras na origem.

## O bias não é em metros

Ele é uma **fração da distância** entre o `near` e o `far` da câmera da sombra. No sol, essa distância começa em quase 500:

```js fracao.js
for (const [near, far] of [[0.5, 500], [0.5, 10.5]]) {
  for (const bias of [-0.0005, -0.005]) {
    const metros = Math.abs(bias) * (far - near);
    console.log(`near ${near}, far ${far}, bias ${bias}`.padEnd(38), "folga de", (metros * 100).toFixed(1), "cm");
  }
}
```

```bash
node fracao.js
```

```text saída
near 0.5, far 500, bias -0.0005        folga de 25.0 cm
near 0.5, far 500, bias -0.005         folga de 249.8 cm
near 0.5, far 10.5, bias -0.0005       folga de 0.5 cm
near 0.5, far 10.5, bias -0.005        folga de 5.0 cm
```

O `-0.005` copiado de um tutorial pode ser uma folga de **dois metros e meio**. A sombra de uma pessoa some inteira, sem aviso.

## A ordem para acertar

1. Aperte a [caixa](/conceitos/camera-da-sombra), com `near` e `far` incluídos.
2. Suba o `mapSize` um degrau.
3. Ponha `normalBias` em 0.02, que é medido em unidades da cena.
4. Se sobrar listra, desça o `bias` aos poucos, a partir de -0.0005.
5. Pare no primeiro valor sem listras.

```js trecho
sol.shadow.camera.far = 20;
sol.shadow.normalBias = 0.02;
sol.shadow.bias = -0.0005;
```

| | `bias` | `normalBias` |
| --- | --- | --- |
| Desloca | A distância comparada | O ponto, na direção da [normal](/conceitos/normais-no-threejs) |
| Medida | Fração de `near` a `far` | Unidades da cena |
| Bom para | Superfícies planas | Superfícies curvas |
| Em excesso | Sombra solta | Sombra mais magra |

## Por que muita cena nunca vê listras

O Three.js desenha no mapa o **verso** das faces, e não a frente. O erro cai na parte que já está escura, onde ninguém percebe. Um piso comum, de um lado só, nem entra no mapa.

A proteção some em dois casos: material com `side: THREE.DoubleSide`, muito comum em modelos prontos, e superfície curva, perto da linha entre claro e escuro. Antes de mexer no bias, veja se a peça precisa mesmo dos [dois lados](/conceitos/lados-da-face). Para escolher à mão, há o `material.shadowSide`.

> [!nao] Usar `bias` positivo
>
> Ele aproxima em vez de afastar, e **cria** listras. No Three.js, a folga que ajuda é negativa. Já o `normalBias` é positivo.

> [!atencao] Teste com o sol baixo
>
> Ajuste com a luz no ângulo mais inclinado que a cena vai ter. Se está limpo ali, está limpo em todos os outros.
