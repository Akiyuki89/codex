> [!definicao]
>
> **Deformar** uma geometria é mudar a posição dos **pontos**, e não do objeto. O objeto fica no lugar; a forma dele é que muda.

> [!analogia] O lençol no varal
>
> O varal não sai do quintal. Mas o vento passa e cada pedaço do pano vai para a frente e para trás, **um depois do outro**. Quem está perto do prendedor quase não se mexe. A ponta solta balança muito.

```animacao
lencol-no-varal-threejs
```

## Uma bandeira

```js cena.js
import * as THREE from "three";
import { cena, aCadaQuadro } from "./palco.js";

const forma = new THREE.PlaneGeometry(3, 1.8, 40, 20); // 41 x 21 pontos
const pos = forma.attributes.position;
const original = pos.clone(); // guarda o pano esticado

const bandeira = new THREE.Mesh(forma, new THREE.MeshStandardMaterial({
  color: "crimson",
  side: THREE.DoubleSide,
}));
cena.add(bandeira);

aCadaQuadro((segundos) => {
  for (let i = 0; i < pos.count; i++) {
    const x = original.getX(i);
    const solto = (x + 1.5) / 3; // 0 no mastro, 1 na ponta
    pos.setZ(i, Math.sin(x * 3 - segundos * 4) * 0.25 * solto);
  }
  pos.needsUpdate = true;
  forma.computeVertexNormals();
});
```

Aparece um pano vermelho ondulando, preso do lado esquerdo. Leia a conta por partes:

| Pedaço | O que faz |
| --- | --- |
| `Math.sin(...)` | Vai e volta entre -1 e 1 |
| `x * 3` | Cada coluna está em um momento diferente da onda |
| `- segundos * 4` | A onda caminha para a direita |
| `* 0.25` | Altura da onda |
| `* solto` | Zero no mastro, inteira na ponta |

O seno já apareceu em [seno e cosseno em animações](/conceitos/seno-e-cosseno-em-animacoes).

## Só dobra onde há ponto

O plano comum tem quatro pontos, um em cada canto. Ondular quatro pontos dá no máximo uma folha torta. Para uma onda aparecer, ela precisa de vários pontos **por onda**.

```js dobras.js
const onda = (x) => Math.sin(x * 3);

for (const divisoes of [1, 4, 12, 40]) {
  const passo = 3 / divisoes;
  let erro = 0;
  for (let x = 0; x <= 3; x += 0.001) {
    const antes = Math.min(Math.floor(x / passo), divisoes - 1) * passo;
    const parte = (x - antes) / passo;
    const reta = onda(antes) * (1 - parte) + onda(antes + passo) * parte;
    erro = Math.max(erro, Math.abs(reta - onda(x)));
  }
  console.log(`${String(divisoes).padStart(2)} divisões | maior distância até a onda: ${erro.toFixed(2)}`);
}
```

```bash
node dobras.js
```

```text saída
 1 divisões | maior distância até a onda: 1.22
 4 divisões | maior distância até a onda: 0.57
12 divisões | maior distância até a onda: 0.07
40 divisões | maior distância até a onda: 0.01
```

A conta compara a onda com as retas que a malha desenha entre um ponto e o seguinte. Com uma divisão, o pano erra mais que a altura da própria onda, que é 1. Com 40, a diferença não aparece.

## Sempre a partir do original

Compare as duas contas:

```js acumular.js
import * as THREE from "three";

const errado = new THREE.PlaneGeometry(1, 1).attributes.position;
const certo = new THREE.PlaneGeometry(1, 1).attributes.position;
const original = certo.clone();

for (let quadro = 0; quadro < 60; quadro++) {
  errado.setX(0, errado.getX(0) * 1.05);  // aumenta o que já aumentou
  certo.setX(0, original.getX(0) * 1.05); // aumenta o original
}

console.log("sobre si mesmo:", errado.getX(0).toFixed(2));
console.log("do original:   ", certo.getX(0).toFixed(2));
```

```bash
node acumular.js
```

```text saída
sobre si mesmo: -9.34
do original:    -0.52
```

Em um segundo, o pano que se soma a si mesmo já fugiu da tela. Guardar uma cópia e partir dela mantém a forma sob controle.

## Uma vez ou a cada quadro

Se a deformação é fixa, como uma pedra irregular, faça uma vez ao criar e não toque mais:

```js pedra.js
import * as THREE from "three";
import { cena } from "./palco.js";

const forma = new THREE.IcosahedronGeometry(1, 6);
const pos = forma.attributes.position;
const p = new THREE.Vector3();

for (let i = 0; i < pos.count; i++) {
  p.fromBufferAttribute(pos, i);
  const calombo = Math.sin(p.x * 4) * Math.sin(p.y * 5) * Math.sin(p.z * 3);
  p.multiplyScalar(1 + calombo * 0.25); // para fora ou para dentro
  pos.setXYZ(i, p.x, p.y, p.z);
}
forma.computeVertexNormals();
forma.computeBoundingSphere();

cena.add(new THREE.Mesh(forma, new THREE.MeshStandardMaterial({ color: "gray", flatShading: true })));
```

Aparece uma pedra cheia de calombos. A conta usa a **posição** do ponto, e não um sorteio. Isso é importante: o `IcosahedronGeometry` repete pontos, e um sorteio daria um lugar diferente para cada cópia, abrindo rachaduras.

## Quando a conta pesa

Cada ponto passa pelo JavaScript e a lista inteira viaja para a placa a cada quadro. Alguns milhares de pontos vão bem. Com centenas de milhares, a tela engasga.

A saída é fazer a mesma conta no *vertex shader*, um programa que roda na placa em muitos pontos ao mesmo tempo. A forma nunca viaja, e só o `segundos` é enviado.

> [!nao] Esquecer o `needsUpdate`
>
> Os números mudam na memória, o console confirma, e a tela continua parada. A placa trabalha com a **cópia dela**. Sem o aviso, essa cópia fica velha.

> [!atencao] Se o objeto some perto da borda
>
> A bola de limite foi calculada com a forma antiga. Refaça com `computeBoundingSphere()`, ou, para uma bandeira que balança pouco, use `bandeira.frustumCulled = false` e deixe o Three.js desenhar sempre.
