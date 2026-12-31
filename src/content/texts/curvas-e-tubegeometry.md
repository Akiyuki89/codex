> [!definicao]
>
> Uma **curva** no Three.js é uma conta que responde "onde estou?" para qualquer valor de `t` entre 0 e 1. **`TubeGeometry`** usa essa conta para passar um cano ao longo do caminho.

> [!analogia] A mangueira do jardim
>
> Você finca quatro estacas na grama e passa a mangueira por elas. Ela não faz quinas: **curva sozinha** entre uma estaca e a outra. Você escolheu só as estacas. A mangueira cuidou do resto.

```animacao
mangueira-do-jardim-threejs
```

## Quatro pontos, um cano

```js cena.js
import * as THREE from "three";
import { cena, aCadaQuadro } from "./palco.js";

const caminho = new THREE.CatmullRomCurve3([
  new THREE.Vector3(-2, 0, 0),
  new THREE.Vector3(-0.7, 1, 0.8),
  new THREE.Vector3(0.7, -0.6, -0.5),
  new THREE.Vector3(2, 0.4, 0),
]);

const cano = new THREE.Mesh(
  new THREE.TubeGeometry(caminho, 100, 0.08, 12), // curva, divisões, raio, lados
  new THREE.MeshStandardMaterial({ color: "limegreen" }),
);
const gota = new THREE.Mesh(
  new THREE.SphereGeometry(0.18),
  new THREE.MeshStandardMaterial({ color: "deepskyblue" }),
);
cena.add(cano, gota);

aCadaQuadro((segundos) => {
  const t = (segundos * 0.2) % 1;       // 5 segundos para dar a volta
  caminho.getPointAt(t, gota.position); // escreve direto na posição
});
```

Aparece uma mangueira verde ondulada, e uma bola azul corre por ela. As divisões do tubo funcionam como os [segmentos](/conceitos/segmentos-da-geometria): com poucas, a curva mostra quinas.

## Passos iguais ou não

Existem dois jeitos de perguntar o ponto, e os nomes são parecidos:

```js passos.js
import * as THREE from "three";

const caminho = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0, 0, 0),
  new THREE.Vector3(1, 0, 0),  // perto do primeiro
  new THREE.Vector3(10, 0, 0), // longe
]);

const andar = (metodo) => [0, 0.25, 0.5, 0.75, 1]
  .map((t) => caminho[metodo](t).x.toFixed(1).padStart(5)).join("");

console.log("comprimento:", caminho.getLength().toFixed(1));
console.log("getPoint:  ", andar("getPoint"));
console.log("getPointAt:", andar("getPointAt"));
```

```bash
node passos.js
```

```text saída
comprimento: 10.0
getPoint:     0.0  0.4  1.0  4.9 10.0
getPointAt:   0.0  2.5  5.0  7.5 10.0
```

`getPoint` divide o tempo pelo **número de pontos**: metade do tempo foi gasta para andar 1 metro, e a outra metade para andar 9. `getPointAt` divide pela **distância**, e a velocidade fica constante. Para mover objetos, use o que termina em `At`.

## Para onde apontar

`getTangentAt(t)` devolve a direção da curva naquele ponto. É o que falta para um carro ou uma câmera olhar para a frente:

```js trecho
const frente = new THREE.Vector3();
const alvo = new THREE.Vector3();

aCadaQuadro((segundos) => {
  const t = (segundos * 0.1) % 1;
  caminho.getPointAt(t, carro.position);
  caminho.getTangentAt(t, frente);
  carro.lookAt(alvo.copy(carro.position).add(frente));
});
```

## Outras curvas

| Classe | Para quê |
| --- | --- |
| `CatmullRomCurve3` | Passar por pontos escolhidos |
| `CubicBezierCurve3` | Dois pontos e duas alças, como nos programas de desenho |
| `QuadraticBezierCurve3` | Um arco, como o de uma bola lançada |
| `LineCurve3` | Uma reta |
| `CurvePath` | Emendar várias curvas |
| `EllipseCurve` | Círculos e ovais, em 2D |

O `CatmullRomCurve3` aceita mais dois valores: fechar o circuito e o tipo da curva.

```js trecho
new THREE.CatmullRomCurve3(pontos, true);                      // pista fechada
new THREE.CatmullRomCurve3(pontos, false, "catmullrom", 0.1);  // tensão baixa: quase reta
```

E dá para criar a sua, com uma fórmula:

```js mola.js
import * as THREE from "three";
import { cena } from "./palco.js";

class Mola extends THREE.Curve {
  getPoint(t, alvo = new THREE.Vector3()) {
    const giro = t * Math.PI * 2 * 5; // cinco voltas
    return alvo.set(Math.cos(giro) * 0.5, t * 2 - 1, Math.sin(giro) * 0.5);
  }
}

cena.add(new THREE.Mesh(
  new THREE.TubeGeometry(new Mola(), 200, 0.06, 10),
  new THREE.MeshStandardMaterial({ color: "silver" }),
));
```

Aparece uma mola prateada. A ideia de descrever um caminho com `t` está em [curvas paramétricas](/conceitos/curvas-parametricas-e-funcoes-vetoriais).

## Só a linha

Para ver o caminho sem o cano, peça os pontos e use uma `Line`:

```js trecho
const forma = new THREE.BufferGeometry().setFromPoints(caminho.getPoints(100));
cena.add(new THREE.Line(forma, new THREE.LineBasicMaterial({ color: "white" })));
```

> [!nao] Mudar um ponto e o tubo continuar igual
>
> O tubo foi calculado uma vez, com os pontos daquele momento. Mudou o caminho, crie outro `TubeGeometry` e descarte o antigo. Se o caminho muda, chame também `caminho.updateArcLengths()`, porque as distâncias ficam guardadas.

> [!atencao] As pontas do cano são abertas
>
> O tubo não tem tampa. Se a ponta aparece, ponha uma esfera do mesmo raio em cada extremidade. Fica com cara de peça de verdade.
