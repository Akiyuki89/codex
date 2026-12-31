> [!definicao]
>
> **`MeshLambertMaterial`** calcula uma luz fosca, que se espalha igual para todo lado. **`MeshPhongMaterial`** faz o mesmo e acrescenta um **ponto de brilho**.

> [!analogia] O giz e a maçã encerada
>
> Um giz na mão tem lado claro e lado escuro, e só. Mexa a cabeça e nada muda. A maçã encerada tem uma **manchinha branca** que anda quando você se mexe. O giz é Lambert, e a maçã é Phong.

```animacao
giz-e-maca-encerada-threejs
```

## Lado a lado

```js cena.js
import * as THREE from "three";
import { cena } from "./palco.js";

const forma = new THREE.SphereGeometry(0.6, 64, 32);

const giz = new THREE.Mesh(forma, new THREE.MeshLambertMaterial({ color: "crimson" }));
const opaca = new THREE.Mesh(forma, new THREE.MeshPhongMaterial({
  color: "crimson",
  shininess: 10,
}));
const encerada = new THREE.Mesh(forma, new THREE.MeshPhongMaterial({
  color: "crimson",
  shininess: 150,
  specular: "white",
}));

giz.position.x = -1.4;
encerada.position.x = 1.4;
cena.add(giz, opaca, encerada);
```

Aparecem três bolas vermelhas: sem brilho, com um brilho fraco e espalhado, e com um ponto branco pequeno e forte.

## A conta por trás

A parte fosca é o [produto escalar](/conceitos/produtos-de-vetores-no-threejs) entre a normal e a direção da luz. Para o brilho, a conta usa também a direção do **olho**, e eleva o resultado a uma potência, o `shininess`:

```js brilho.js
const graus = [0, 5, 10, 20, 40];
console.log("desvio   ", graus.map((g) => `${g}°`.padStart(6)).join(""));

for (const shininess of [10, 30, 150]) {
  const linha = graus.map((g) => {
    const cosseno = Math.cos((g * Math.PI) / 180);
    return (cosseno ** shininess).toFixed(2).padStart(6);
  });
  console.log(String(shininess).padEnd(9), linha.join(""));
}
```

```bash
node brilho.js
```

```text saída
desvio        0°    5°   10°   20°   40°
10          1.00  0.96  0.86  0.54  0.07
30          1.00  0.89  0.63  0.15  0.00
150         1.00  0.56  0.10  0.00  0.00
```

O desvio diz quanto a superfície se afasta da posição de espelho. Com potência 10, a 20° ainda sobra metade do brilho: a mancha é larga. Com 150, a 10° quase tudo sumiu: a mancha é um ponto.

| Propriedade do Phong | Padrão | O que faz |
| --- | --- | --- |
| `shininess` | 30 | Mais alto, brilho menor e mais nítido |
| `specular` | `#111111` | Cor e força do brilho; o padrão é bem fraco |
| `emissive` | preto | Cor que a peça solta sozinha |

Se você aumentou o `shininess` e não viu nada, clareie o `specular`.

## E o Standard?

O Phong é uma receita de 1975, feita para **parecer** bom. O [`MeshStandardMaterial`](/conceitos/meshstandardmaterial) imita como a luz se comporta de verdade: a energia que sai nunca passa da que entrou. Por isso ele continua certo quando você muda a luz, e o Phong pede novos ajustes a cada cena.

| Situação | Escolha |
| --- | --- |
| Projeto novo, sem aperto | Standard |
| Celular fraco e muita área na tela | Lambert |
| Grama, folhas, multidão ao longe | Lambert |
| Visual de jogo dos anos 2000 | Phong |
| Exemplo antigo que você está copiando | O que já está lá |

O Phong não tem `roughness` nem `metalness`, e o Standard não tem `shininess`. Não existe conversão exata entre eles.

> [!nao] Passar `roughness` para o Phong
>
> A propriedade não existe ali. O Three.js avisa no console, `'roughness' is not a property of THREE.MeshPhongMaterial`, e segue sem ela. Leia os avisos: eles apontam o nome trocado.

> [!atencao] Meça antes de trocar
>
> Mudar tudo para Lambert só ajuda se o gargalo for a **conta por pixel**. Teste assim: diminua a janela do navegador. Se a animação ficou lisa, o peso está nos pixels, e um material mais leve resolve.
