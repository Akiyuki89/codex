> [!definicao]
>
> **Blending** é a conta que junta a cor da peça com a cor que **já está** no pixel. Trocar a conta muda o efeito: cobrir, somar ou multiplicar.

> [!analogia] Lanterna e tinta
>
> Aponte duas lanternas para a mesma parede: onde elas se cruzam, fica **mais claro**. Agora passe duas camadas de tinta no papel: onde elas se cruzam, fica **mais escuro**. Luz soma, e tinta tira. São as duas contas.

```animacao
lanterna-e-tinta-threejs
```

## Somar

```js cena.js
import * as THREE from "three";
import { cena, camera } from "./palco.js";

cena.background = new THREE.Color("black");
camera.position.set(0, 0, 5);

["#ff0000", "#00ff00", "#0000ff"].forEach((cor, i) => {
  const circulo = new THREE.Mesh(
    new THREE.CircleGeometry(0.9, 64),
    new THREE.MeshBasicMaterial({
      color: cor,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  const angulo = (i / 3) * Math.PI * 2 + Math.PI / 2;
  circulo.position.set(Math.cos(angulo) * 0.55, Math.sin(angulo) * 0.55, i * 0.001);
  cena.add(circulo);
});
```

São três lanternas em uma parede preta. Vermelho com verde dá **amarelo**, e no centro, onde as três se cruzam, fica branco.

Somar com preto não muda nada. Por isso uma imagem de fogo com **fundo preto** serve sem recorte: o preto some sozinho.

## Multiplicar

```js tinta.js
import * as THREE from "three";
import { cena, camera } from "./palco.js";

cena.background = new THREE.Color("white");
camera.position.set(0, 0, 5);

["#00ffff", "#ff00ff", "#ffff00"].forEach((cor, i) => {
  const circulo = new THREE.Mesh(
    new THREE.CircleGeometry(0.9, 64),
    new THREE.MeshBasicMaterial({
      color: cor,
      blending: THREE.MultiplyBlending,
      premultipliedAlpha: true, // exigido por esta mistura
      depthWrite: false,
    }),
  );
  const angulo = (i / 3) * Math.PI * 2 + Math.PI / 2;
  circulo.position.set(Math.cos(angulo) * 0.55, Math.sin(angulo) * 0.55, i * 0.001);
  cena.add(circulo);
});
```

Agora são filtros em um papel branco: ciano com amarelo dá verde, e no centro fica preto. É a mistura da impressora.

## As contas

```js contas.js
const tela = 0.6; // o que já está no pixel
const nova = 0.5; // a cor da peça
const alfa = 0.4; // a opacidade dela

console.log("normal:     ", (nova * alfa + tela * (1 - alfa)).toFixed(2));
console.log("soma:       ", Math.min(1, nova * alfa + tela).toFixed(2));
console.log("multiplica: ", (nova * tela).toFixed(2));
```

```bash
node contas.js
```

```text saída
normal:      0.56
soma:        0.80
multiplica:  0.30
```

| Constante | Efeito | Uso |
| --- | --- | --- |
| `NormalBlending` | Cobre | Vidro, fumaça, tudo o que é comum |
| `AdditiveBlending` | Clareia | Fogo, faísca, laser, holograma, estrela |
| `MultiplyBlending` | Escurece | Sombra falsa, vidro colorido |
| `SubtractiveBlending` | Escurece até inverter | Raro |
| `NoBlending` | Troca, sem misturar | Efeitos em textura |
| `CustomBlending` | A conta que você montar | Casos especiais |

`MultiplyBlending` e `SubtractiveBlending` exigem `premultipliedAlpha: true`. Sem isso, o console mostra um erro, e a mistura não acontece.

## Por que os brilhos somam

Com a mistura normal, partículas de fogo precisam entrar na fila certa, da mais longe para a mais perto. Na soma, a ordem não importa: 2 + 3 é igual a 3 + 2. Mil faíscas podem ser desenhadas em qualquer sequência, sem ordenar nada.

O `depthWrite: false` completa a receita. Uma faísca não deve esconder a que está atrás dela.

```js trecho
new THREE.PointsMaterial({
  map: brilho,       // bolinha branca em fundo preto
  color: "orange",
  size: 0.3,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
  transparent: true,
});
```

> [!nao] Somar em cena clara
>
> Sobre um céu quase branco, somar luz não aparece: já não há para onde clarear. Fogo de dia pede mistura normal, com uma fumaça escura atrás para dar contraste.

> [!atencao] Tudo ficou branco
>
> Muitas camadas somadas passam do limite da tela e perdem a cor. Baixe a cor da partícula, e não só o tamanho: um laranja escuro repetido vinte vezes chega ao amarelo com o centro branco, que é a cara do fogo.
