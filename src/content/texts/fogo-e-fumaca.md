> [!definicao]
>
> Um **sistema de partículas** cria manchas que **nascem, mudam e somem**. Cada uma tem uma **idade**: 0 ao nascer, 1 ao sumir. O fogo e a fumaça usam o mesmo programa, com receitas diferentes para o que acontece entre 0 e 1.

> [!analogia] As bolhas de sabão
>
> A criança sopra. Cada bolha sai pequena, cresce, sobe balançando, fica transparente e **estoura**. Nenhuma dura, e o ar segue cheio, porque outras não param de sair. O que você vê é um grupo, e não uma bolha.

```animacao
bolhas-de-sabao-threejs
```

## A fogueira

```js cena.js
import * as THREE from "three";
import { cena, camera, controles, sol, aCadaQuadro } from "./palco.js";

const tela = document.createElement("canvas"); // a mancha macia
tela.width = tela.height = 64;
const ctx = tela.getContext("2d");
const degrade = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
degrade.addColorStop(0, "white");
degrade.addColorStop(1, "transparent");
ctx.fillStyle = degrade;
ctx.fillRect(0, 0, 64, 64);
const mancha = new THREE.CanvasTexture(tela);

function emissor({ quantas, vida, blending, regra }) {
  const lista = Array.from({ length: quantas }, (_, i) => {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: mancha, blending, transparent: true, depthWrite: false }));
    cena.add(sprite);
    return { sprite, atraso: i / quantas, x: THREE.MathUtils.randFloatSpread(1), z: THREE.MathUtils.randFloatSpread(1) };
  });
  return (segundos) => {
    for (const p of lista) regra(p.sprite, (segundos / vida + p.atraso) % 1, p); // idade: 0 a 1
  };
}

const amarelo = new THREE.Color("#ffd27a"), vermelho = new THREE.Color("#d0220a");
const fogo = emissor({
  quantas: 60, vida: 1.1, blending: THREE.AdditiveBlending,
  regra(s, idade, { x, z }) {
    const aperto = 1 - idade; // a chama afina em cima
    s.position.set(x * 0.6 * aperto, 0.2 + idade * 1.7, z * 0.6 * aperto);
    s.scale.setScalar(0.75 * aperto + 0.1);
    s.material.color.lerpColors(amarelo, vermelho, idade);
    s.material.opacity = 0.5 * aperto;
  },
});
const fumaca = emissor({
  quantas: 25, vida: 5, blending: THREE.NormalBlending,
  regra(s, idade, { x, z }) {
    s.position.set(x * 0.4 + idade * 0.8, 1.5 + idade * 2.6, z * 0.4); // o vento leva
    s.scale.setScalar(0.5 + idade * 1.6);                              // e ela se abre
    s.material.color.set("#8a8f99");
    s.material.opacity = Math.sin(idade * Math.PI) * 0.22;             // surge e some macia
  },
});

const luz = new THREE.PointLight("orange", 12, 10);
luz.position.y = 0.8;
const chao = new THREE.Mesh(new THREE.CircleGeometry(4, 48).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#6b5a48" }));
const lenha = new THREE.CylinderGeometry(0.1, 0.1, 1.4, 12).rotateZ(Math.PI / 2);
for (const giro of [0, 1.05, 2.1]) {
  const tora = new THREE.Mesh(lenha, new THREE.MeshStandardMaterial({ color: "#4a2f1b" }));
  tora.rotation.y = giro;
  tora.position.y = 0.12;
  cena.add(tora);
}
cena.add(luz, chao);
sol.intensity = 0.2;
camera.position.set(0, 2.2, 6);
controles.target.set(0, 1.5, 0);

aCadaQuadro((segundos) => {
  fogo(segundos);
  fumaca(segundos);
  luz.intensity = 12 + Math.sin(segundos * 11) * 2 + Math.sin(segundos * 23) * 1.5; // treme
});
```

Três toras, chamas que vão do amarelo ao vermelho e uma fumaça cinza que o vento leva para a direita. O chão clareia e escurece com o tremor da luz.

## Fogo soma, fumaça cobre

| | Fogo | Fumaça |
| --- | --- | --- |
| Mistura | `AdditiveBlending`: soma luz | `NormalBlending`: tapa o fundo |
| Tamanho | Diminui | Cresce |
| Vida | 1 segundo | 4 a 8 segundos |
| Cor | Amarelo, laranja, vermelho | Cinza, sempre igual |
| Transparência | Forte e some | Entra e sai macia |

Onde as chamas se empilham, a soma chega ao quase branco. É o que faz o miolo parecer mais quente, sem ninguém pintar isso. A conta está em [blending](/conceitos/blending-no-threejs).

## A idade manda em tudo

```js idade.js
const vida = 2, atraso = 0.5; // segundos; metade da vida na frente
for (const segundos of [0, 0.5, 1, 1.5, 2]) {
  const idade = (segundos / vida + atraso) % 1;
  const opacidade = Math.sin(idade * Math.PI);
  console.log(`${segundos} s | idade ${idade.toFixed(2)} | opacidade ${opacidade.toFixed(2)}`);
}
```

```bash
node idade.js
```

```text saída
0 s | idade 0.50 | opacidade 1.00
0.5 s | idade 0.75 | opacidade 0.71
1 s | idade 0.00 | opacidade 0.00
1.5 s | idade 0.25 | opacidade 0.71
2 s | idade 0.50 | opacidade 1.00
```

No segundo 1, a idade volta a zero: a mesma mancha **nasce outra vez**. O `atraso` diferente em cada uma espalha os nascimentos. Sem ele, todas sairiam juntas, em soluços.

O `Math.sin(idade * Math.PI)` começa em 0, passa por 1 no meio e termina em 0. Ninguém vê a mancha aparecer nem sumir.

## Outras receitas

- **Faísca.** Pontos pequenos, com velocidade para cima e gravidade para baixo.
- **Vapor.** A fumaça em branco, mais transparente e mais curta.
- **Explosão.** Todas nascem no mesmo instante, para todos os lados, e uma vez só.

> [!nao] O fogo some em um fundo claro
>
> Somar luz ao branco dá branco. O `AdditiveBlending` precisa de fundo escuro. De dia, use mistura normal nas chamas e capriche na fumaça, que é o que se vê de um fogo ao sol.

> [!atencao] Sprites até uma centena
>
> Cada sprite é uma chamada de desenho. Uma fogueira cabe; dez, não. Para muitas, passe as manchas a um `Points` com shader, em que o tamanho e a cor são calculados pela idade [dentro da GPU](/conceitos/particulas-na-gpu).
