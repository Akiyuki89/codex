> [!definicao]
>
> A **`AmbientLight`** clareia todos os objetos por igual, sem vir de lugar nenhum. A **`HemisphereLight`** tem duas cores: uma chega de cima, outra de baixo, e as faces de lado recebem a mistura.

> [!analogia] O dia nublado
>
> Não há sol, e mesmo assim você enxerga embaixo da mesa. A luz bateu nas nuvens, na parede e no chão, e chega **de todo canto**. Não há sombra marcada. Se o chão é de terra vermelha, a parede branca fica um pouco avermelhada embaixo.

```animacao
dia-nublado-threejs
```

## As duas, lado a lado

```js cena.js
import * as THREE from "three";
import { cena, camera, renderer } from "./palco.js";

cena.remove(...cena.children.filter((objeto) => objeto.isLight)); // apaga as do palco

const no = new THREE.Mesh(
  new THREE.TorusKnotGeometry(0.8, 0.28, 128, 32),
  new THREE.MeshStandardMaterial({ color: "white" }),
);
cena.add(no);

const ambiente = new THREE.AmbientLight("white", 2);
const hemisferio = new THREE.HemisphereLight("skyblue", "sienna", 3); // céu, chão, força
cena.add(ambiente, hemisferio);

// a tela dividida em duas: em cada metade, uma luz acesa
renderer.setAnimationLoop(() => {
  const meio = innerWidth / 2;
  camera.aspect = meio / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setScissorTest(true);
  [ambiente, hemisferio].forEach((luz, i) => {
    ambiente.visible = luz === ambiente;
    hemisferio.visible = luz === hemisferio;
    renderer.setViewport(i * meio, 0, meio, innerHeight);
    renderer.setScissor(i * meio, 0, meio, innerHeight);
    renderer.render(cena, camera);
  });
});
```

À esquerda, com a luz ambiente, o nó branco vira quase uma **silhueta**: sem diferença de claro e escuro, o olho não vê volume. À direita, o topo é azulado, a parte de baixo é marrom, e a forma aparece.

A técnica de dividir a tela está em [várias câmeras](/conceitos/varias-cameras).

## A conta da hemisfério

O que decide é a [normal](/conceitos/normais-no-threejs): quanto mais a face olha para cima, mais recebe a cor do céu.

```js conta.js
import * as THREE from "three";

const ceu = new THREE.Color("skyblue");
const chao = new THREE.Color("sienna");

for (const [face, y] of [["teto (olha para cima)", 1], ["parede", 0], ["forro (olha para baixo)", -1]]) {
  const quantoCeu = y * 0.5 + 0.5; // de -1..1 para 0..1
  const cor = chao.clone().lerp(ceu, quantoCeu);
  console.log(face.padEnd(24), `${quantoCeu * 100}% céu`.padEnd(9), "#" + cor.getHexString());
}
```

```bash
node conta.js
```

```text saída
teto (olha para cima)    100% céu  #87ceeb
parede                   50% céu   #94a0af
forro (olha para baixo)  0% céu    #a0522d
```

A direção do "céu" vem da **posição** da luz, que nasce em cima. A distância não importa.

## Quanto usar

Estas luzes são **preenchimento**. A principal continua sendo o sol, a janela ou a lâmpada.

| Cena | Principal | Preenchimento |
| --- | --- | --- |
| Dia de sol | `DirectionalLight` 3 | Hemisfério 0,5 a 1 |
| Dia nublado | `DirectionalLight` 0,5 | Hemisfério 2 a 3 |
| Noite | `PointLight` nas lâmpadas | Ambiente 0,05 a 0,2, azulada |
| Vitrine de produto | [Mapa de ambiente](/conceitos/mapa-de-ambiente-e-hdri) | Nenhum |

São pontos de partida. Se a sombra está preta, aumente o preenchimento. Se a cena parece um desenho sem volume, diminua.

Na r188, as duas passaram a dar também um pouco de reflexo ao `MeshStandardMaterial` e ao `MeshPhysicalMaterial`. Quem atualiza um projeto antigo vê os metais mais claros.

## Quando nenhuma das duas serve

O mundo de verdade não é uma cor em cima e outra embaixo. Há uma janela à direita, um abajur atrás. Para isso, uma foto em 360 graus ilumina muito melhor, e o custo por quadro é parecido. A hemisfério continua boa quando não se quer baixar nada.

> [!nao] Resolver cena escura só com ambiente
>
> Subir a `AmbientLight` até enxergar tudo mata o relevo. A cena clareia e perde a graça. Ponha uma luz com direção primeiro e só depois encha as sombras.

> [!atencao] Sombra colorida
>
> Na natureza, a sombra em dia de sol é **azulada**, porque só o céu a ilumina. Uma ambiente azul-clara com um sol amarelado dá mais vida que duas luzes brancas.
