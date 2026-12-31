> [!definicao]
>
> O Three.js usa **unidades físicas** de luz. A propriedade é sempre `intensity`, mas o que ela mede muda com o tipo: **candela** nas lâmpadas, **lux** no sol e **nit** nos painéis.

> [!analogia] O chuveiro
>
> A conta de água mede **tudo o que saiu** do chuveiro: são os lúmens. A força do jato na sua mão é a candela. E o quanto o chão está molhado em cada azulejo é o lux. É a mesma água, medida em três lugares.

```animacao
chuveiro-threejs
```

## Qual unidade em cada luz

| Luz | `intensity` em | Exemplo |
| --- | --- | --- |
| `DirectionalLight` | Lux | Sol a pino: cerca de 100.000 |
| `PointLight`, `SpotLight` | Candela | Vela: cerca de 1 |
| `RectAreaLight` | Nit (candela por m²) | Tela de celular: centenas |

`AmbientLight` e `HemisphereLight` são invenções práticas, sem equivalente exato no mundo.

## Da caixa da lâmpada para o código

A caixa diz "LED 9 W, 810 lúmens". Existe um atalho para isso:

```js lampada.js
import * as THREE from "three";

const luz = new THREE.PointLight("white");
luz.power = 810; // lúmens
console.log("810 lúmens =", luz.intensity.toFixed(1), "candelas");

for (const metros of [1, 2, 3]) {
  console.log(`a ${metros} m chegam`, (luz.intensity / metros ** 2).toFixed(1), "lux");
}
```

```bash
node lampada.js
```

```text saída
810 lúmens = 64.5 candelas
a 1 m chegam 64.5 lux
a 2 m chegam 16.1 lux
a 3 m chegam 7.2 lux
```

A lâmpada espalha os lúmens por uma esfera inteira, e a conta divide por 4π. Na `SpotLight`, o Three.js divide só por π, sem levar o ângulo em conta: abrir ou fechar o cone muda o círculo, e não a força no centro.

Os watts medem a **energia gasta**, e não a luz. Um LED de 9 W ilumina como uma lâmpada antiga de 60 W.

## O problema dos números reais

Uma sala à noite tem 100 lux. A rua ao meio-dia tem 100.000. A tela só vai de 0 a 1. Nossos olhos resolvem fechando a pupila; no Three.js, quem faz isso é a **exposição**:

```js cena.js
import * as THREE from "three";
import { cena, sol, renderer } from "./palco.js";

const chao = new THREE.Mesh(
  new THREE.PlaneGeometry(6, 6),
  new THREE.MeshStandardMaterial({ color: "#999" }),
);
chao.rotation.x = -Math.PI / 2;
const mesa = new THREE.Mesh(
  new THREE.BoxGeometry(1, 0.7, 1),
  new THREE.MeshStandardMaterial({ color: "peru" }),
);
mesa.position.y = 0.35;
cena.add(chao, mesa);

sol.intensity = 0;
const lampada = new THREE.PointLight("#ffd9a8");
lampada.power = 810;           // o número da caixa
lampada.position.set(0.5, 2, 0.5);
cena.add(lampada);

renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.15; // a "pupila" para esta sala
```

Aparece uma mesa iluminada de cima por uma luz quente. Com a exposição em 1, o tampo ficaria estourado de branco. A exposição só vale com um [tone mapping](/conceitos/tone-mapping) ligado.

## Preciso disso?

Você tem dois caminhos, e os dois funcionam:

1. **Números pequenos**: sol 3, lâmpada 10, exposição 1. É o de quase todos os exemplos.
2. **Números reais**: lúmens da caixa, lux do sol e exposição ajustada. É o de arquitetura e iluminação, em que o valor precisa significar algo.

O que não funciona é **misturar**. Uma lâmpada com 810 lúmens ao lado de um sol de força 3 parece mais forte que o sol.

A escala também entra: a conta supõe que uma unidade é [um metro](/conceitos/unidades-no-threejs). Em uma cena em centímetros, a lâmpada está "cem vezes mais longe" e chega dez mil vezes mais fraca.

> [!nao] Copiar valores de um tutorial antigo
>
> Até a r154, as contas eram outras. Um exemplo de 2020 com intensidade 1 fica escuro hoje. Para luz direcional e ambiente, multiplique por π (uns 3,14). Para lâmpadas, ajuste no olho.

> [!atencao] Meça com o celular
>
> Há aplicativos que usam o sensor do telefone como medidor de lux. Meça a sua mesa e compare com o número calculado. É a melhor maneira de criar intuição sobre esses valores.
