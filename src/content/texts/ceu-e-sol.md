> [!definicao]
>
> O **`Sky`** é um addon: uma caixa gigante em volta da cena, pintada por um shader que imita a luz do sol atravessando o ar. Você diz **onde está o sol**. O azul do meio-dia e o laranja do fim da tarde saem da conta.

> [!analogia] O copo com gotas de leite
>
> Pingue leite em um copo de água e acenda uma lanterna atrás. De lado, o copo parece **azulado**. De frente para a luz, ela chega **alaranjada**, porque o azul se perdeu no caminho. No fim da tarde, a luz do sol atravessa muito mais ar, e acontece igual.

```animacao
copo-com-leite-threejs
```

## O sol na mão

```js cena.js
import * as THREE from "three";
import { Sky } from "three/addons/objects/Sky.js";
import { GUI } from "three/addons/libs/lil-gui.module.min.js";
import { cena, camera, controles, renderer, sol } from "./palco.js";

renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.5;

const ceu = new Sky();
ceu.scale.setScalar(1000);
const ajustes = ceu.material.uniforms;
ajustes.rayleigh.value = 2;         // o quanto o ar espalha o azul
ajustes.cloudCoverage.value = 0;    // sem nuvens
cena.add(ceu);

const hora = { altura: 12, lado: 200 }; // graus: acima do horizonte e em volta
const fabrica = new THREE.PMREMGenerator(renderer);
const soCeu = new THREE.Scene();
let mapa;

function moverSol() {
  const deCima = THREE.MathUtils.degToRad(90 - hora.altura); // 0 é bem em cima
  const direcao = new THREE.Vector3().setFromSphericalCoords(1, deCima, THREE.MathUtils.degToRad(hora.lado));
  ajustes.sunPosition.value.copy(direcao);

  // a luz que ilumina os objetos vem do mesmo lugar
  sol.position.copy(direcao).multiplyScalar(20);
  sol.color.lerpColors(new THREE.Color("#ff7a30"), new THREE.Color("white"), THREE.MathUtils.smoothstep(hora.altura, 0, 30));
  sol.intensity = 4 * THREE.MathUtils.smoothstep(hora.altura, -3, 10);

  // e o céu vira também o mapa de ambiente
  mapa?.dispose();
  ajustes.showSunDisc.value = 0; // o disco faria manchas nos reflexos
  soCeu.add(ceu);
  mapa = fabrica.fromScene(soCeu);
  cena.add(ceu);
  ajustes.showSunDisc.value = 1;
  cena.environment = mapa.texture;
}
moverSol();

const painel = new GUI({ title: "Sol" });
painel.add(hora, "altura", -3, 90).onChange(moverSol);
painel.add(hora, "lado", 90, 270).onChange(moverSol);

const chao = new THREE.Mesh(new THREE.CircleGeometry(60, 64).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#6d7a55" }));
const bola = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32).translate(0, 1, 0), new THREE.MeshStandardMaterial({ metalness: 1, roughness: 0.1 }));
cena.add(chao, bola);
camera.position.set(0, 1.4, 6);
controles.target.set(0, 2, 0);
```

Desça a `altura` até 2 graus: o horizonte pega fogo, o chão escurece e a bola espelhada muda junto. **Um** número mudou o céu, a luz e o reflexo.

## Altura e lado viram um ponto

```js direcao.js
import * as THREE from "three";

const { degToRad } = THREE.MathUtils;
for (const [nome, altura, lado] of [["meio-dia", 90, 180], ["fim da tarde", 10, 180], ["pôr do sol", 0, 180]]) {
  const d = new THREE.Vector3().setFromSphericalCoords(1, degToRad(90 - altura), degToRad(lado));
  console.log(nome.padEnd(13), d.toArray().map((n) => (n + 0).toFixed(2)).join("  "));
}
```

```bash
node direcao.js
```

```text saída
meio-dia      0.00  1.00  0.00
fim da tarde  0.00  0.17  -0.98
pôr do sol    0.00  0.00  -1.00
```

O número do meio, o `y`, é a altura do sol: cheio ao meio-dia, zero no horizonte. Com o lado em 180, o sol fica no `-z`, à **frente** de uma câmera que olha para o fundo da cena.

## Os ajustes do céu

| Nome | O que muda |
| --- | --- |
| `rayleigh` | O azul e, no fim do dia, o laranja. De 0 a 4 |
| `mieCoefficient` | Poeira e névoa. Alto deixa o céu leitoso |
| `mieDirectionalG` | O tamanho do clarão em volta do sol |
| `cloudCoverage` | [Nuvens](/conceitos/nuvens-no-threejs) prontas, de 0 a 1 |
| `showSunDisc` | Mostra ou esconde o disco do sol |

Em tutoriais antigos aparece `turbidity`. Na versão 188 ele foi aposentado, e o ajuste passou para o `mieCoefficient`.

## O dia que passa

Para um ciclo de dia, ande com a `altura` no tempo. Só não chame `moverSol` em todo quadro: refazer o mapa de ambiente custa caro. O sol e a luz podem andar sempre; o mapa, a cada grau ou dois.

De noite, o `Sky` não ajuda: ele não tem estrelas nem lua. Troque por um fundo escuro com um [Points](/conceitos/points-no-threejs) de estrelas.

> [!nao] O céu saiu todo branco
>
> A conta devolve uma luz forte, como a de verdade, e a tela corta o que passa de 1. Ligue um [tone mapping](/conceitos/tone-mapping) e baixe o `toneMappingExposure` até o azul aparecer.

> [!atencao] Foto ou conta?
>
> Um HDRI é uma foto: nuvens lindas e o sol parado. O `Sky` é uma conta: pesa quase nada para baixar, e o sol anda. Para uma vitrine de produto, use a foto. Para um passeio ao ar livre, o `Sky`.
