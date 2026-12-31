> [!definicao]
>
> São três usos de imagens em tons de cinza. **Oclusão** (`aoMap`) escurece frestas. **Relevo** (`bumpMap`) engana a luz com alturas. **Deslocamento** (`displacementMap`) empurra os pontos da malha para fora.

> [!analogia] Lápis ou dedo na massinha
>
> Você quer um tijolo na placa de massinha. Pode **desenhar** as linhas com lápis e sombrear: de frente, convence. Ou pode **apertar** com o dedo: agora a borda tem altura, e a placa vista de lado mostra. O dedo dá mais trabalho e gasta mais massa.

```animacao
lapis-ou-dedo-na-massinha-threejs
```

## Os três, da mentira à verdade

```js cena.js
import * as THREE from "three";
import { cena, camera, controles, sol } from "./palco.js";

const carregador = new THREE.TextureLoader();
const [cor, oclusao, altura] = await Promise.all(
  ["cor", "oclusao", "altura"].map((n) => carregador.loadAsync(`/tijolo/${n}.jpg`)),
);
cor.colorSpace = THREE.SRGBColorSpace;

const passos = [
  { map: cor, aoMap: oclusao },
  { map: cor, aoMap: oclusao, bumpMap: altura, bumpScale: 6 },
  { map: cor, aoMap: oclusao, displacementMap: altura, displacementScale: 0.25 },
];

passos.forEach((mapas, i) => {
  const lados = i === 2 ? 200 : 1; // só o deslocamento precisa de pontos
  const placa = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 1.5, lados, lados),
    new THREE.MeshStandardMaterial(mapas),
  );
  placa.position.x = (i - 1) * 1.7;
  placa.rotation.x = -0.9; // deitadas, para ver a borda
  cena.add(placa);
});

sol.position.set(4, 3, 1);
controles.target.set(0, 0, 0);
camera.position.set(0, 0.6, 5);
```

Na primeira, a foto com as frestas mais escuras. Na segunda, a luz acompanha os tijolos, mas a **borda é reta**. Na terceira, a borda sobe e desce: os tijolos têm altura.

## Quanto custa a verdade

```js custo.js
import * as THREE from "three";

for (const lados of [1, 50, 200, 500]) {
  const placa = new THREE.PlaneGeometry(1.5, 1.5, lados, lados);
  console.log(`${lados} x ${lados}`.padEnd(10),
    String(placa.index.count / 3).padStart(7), "triângulos");
}
```

```bash
node custo.js
```

```text saída
1 x 1            2 triângulos
50 x 50       5000 triângulos
200 x 200    80000 triângulos
500 x 500   500000 triângulos
```

O deslocamento só consegue mexer nos **pontos que existem**. Com um segmento, há quatro cantos, e nada aparece. Para um tijolo ter borda nítida, são necessários vários pontos por tijolo.

| | Relevo e normal | Deslocamento |
| --- | --- | --- |
| Triângulos | 2 | Dezenas de milhares |
| Contorno | Reto | Com altura |
| Um tijolo tampa o outro | Não | Sim |
| Uso | Quase sempre | Terreno, peça de destaque vista de perto |

`displacementBias` soma um valor a todos os pontos. Com escala 0,25, o viés de -0,125 mantém a peça centrada no plano original.

O Three.js **não recalcula as normais** ao deslocar. A forma muda e a luz continua plana. Use junto o `normalMap` da mesma superfície.

## Relevo ou mapa de normais?

Os dois enganam a luz. O `bumpMap` guarda uma altura por pixel, em cinza, e você mesmo pode desenhá-lo. O `normalMap` guarda a direção pronta e dá um resultado mais fino. Se tiver os dois, use só o de normais.

## Oclusão: o escuro das frestas

A luz do ambiente chega de todo lado, menos onde há parede por perto: o vão entre tijolos, a dobra da roupa. O `aoMap` guarda esse escuro.

Ele **só age na luz indireta**: `AmbientLight`, `HemisphereLight` e mapa de ambiente. Com um sol forte, quase não se nota. `aoMapIntensity` vai de 0 a 1.

Em modelos vindos do Blender, a oclusão às vezes usa outra UV. O arquivo traz um segundo conjunto, `uv1`, e a textura precisa saber disso: `oclusao.channel = 1`. O carregador de glTF já cuida.

> [!nao] `displacementMap` em uma caixa
>
> A caixa **abre nas quinas**. Cada face tem os seus pontos, e cada um anda na direção da própria normal. Uma esfera, em que os pontos vizinhos apontam quase para o mesmo lado, não sofre com isso.

> [!atencao] Perto, desloque; longe, finja
>
> A parede ao alcance da mão pode ter 200 segmentos. A do outro lado da rua fica igual com 1 segmento e um `normalMap`. Quem olha não sabe a diferença, e a placa sabe.
