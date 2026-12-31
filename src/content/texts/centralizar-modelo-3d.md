> [!definicao]
>
> Cada programa e cada autor usa a sua medida e o seu ponto zero. **Centralizar e escalar** é medir o modelo que chegou e ajustá-lo ao tamanho e ao lugar da **sua** cena.

> [!analogia] O prato do micro-ondas
>
> O prato gira certo quando está no **meio** do vidro. Um dedo para o lado, e ele bate na parede a cada volta. O problema não é o prato nem o motor: é que o centro de um não está sobre o centro do outro.

```animacao
prato-do-micro-ondas-threejs
```

## A função

```js ajustar.js
import * as THREE from "three";

// devolve um grupo com o modelo do tamanho pedido, com a base no zero
export function ajustar(modelo, alturaDesejada) {
  const caixa = new THREE.Box3().setFromObject(modelo);
  const tamanho = caixa.getSize(new THREE.Vector3());
  const escala = alturaDesejada / tamanho.y;
  modelo.scale.multiplyScalar(escala);

  caixa.setFromObject(modelo); // mede de novo, já no tamanho certo
  const centro = caixa.getCenter(new THREE.Vector3());
  modelo.position.x -= centro.x;
  modelo.position.z -= centro.z;
  modelo.position.y -= caixa.min.y; // os pés no chão

  return new THREE.Group().add(modelo);
}
```

Quem usa mexe no **grupo**: move, gira, copia. O modelo lá dentro guarda o ajuste e ninguém mais toca nele.

## Dois modelos, uma medida

```js cena.js
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { cena, camera, controles, aCadaQuadro } from "./palco.js";
import { ajustar } from "./ajustar.js";

const carregador = new GLTFLoader();
const medir = (objeto) =>
  new THREE.Box3().setFromObject(objeto).getSize(new THREE.Vector3()).toArray().map((n) => n.toFixed(2)).join(" x ");

const grupos = [];
for (const [arquivo, x] of [["/robo.glb", -1.2], ["/abacate.glb", 1.2]]) {
  const { scene } = await carregador.loadAsync(arquivo);
  console.log(arquivo, "chegou com", medir(scene));
  const grupo = ajustar(scene, 1.5);
  console.log(arquivo, "ficou com ", medir(grupo));
  grupo.position.x = x;
  cena.add(grupo);
  grupos.push(grupo);
}

cena.add(new THREE.GridHelper(6, 6, "gray", "dimgray"));
camera.position.set(0, 2, 5);
controles.target.set(0, 0.7, 0);
aCadaQuadro((segundos) => grupos.forEach((grupo) => (grupo.rotation.y = segundos * 0.5)));
```

O console mostra largura, altura e profundidade dos modelos usados em [carregar um modelo](/conceitos/carregar-gltf):

```text console
/robo.glb chegou com 3.20 x 4.79 x 3.20
/robo.glb ficou com  1.00 x 1.50 x 1.00
/abacate.glb chegou com 0.04 x 0.06 x 0.03
/abacate.glb ficou com  1.02 x 1.50 x 0.66
```

O abacate chegou com seis **centímetros**, o tamanho de verdade. O robô, com mais de quatro metros. Agora os dois têm um metro e meio, giram no próprio eixo e pisam na grade.

## Por que um grupo

Se você somar o deslocamento no modelo e depois quiser girá-lo, ele gira em volta do **ponto zero antigo**, e sai voando em círculo, como o prato fora do centro. Dentro do grupo, o meio do modelo coincide com o meio do grupo. É a mesma ideia do [ponto de giro](/conceitos/ponto-de-giro).

## Por qual medida escalar

| O objeto | Escale por |
| --- | --- |
| Pessoa, garrafa, árvore | Altura |
| Carro, sofá | Comprimento |
| Formatos variados em uma lista | A maior das três: `Math.max(x, y, z)` |

Para uma vitrine que aceita qualquer arquivo, a maior medida é a mais segura: tudo cabe na mesma moldura.

## Deitado ou de costas

O glTF combina que o eixo **Y** é para cima e a frente olha para **Z positivo**. Nem todo autor respeita. Gire o modelo dentro do grupo, **antes** de medir:

```js trecho
const { scene: modelo2 } = await new GLTFLoader().loadAsync("/robo.glb");
modelo2.rotation.x = -Math.PI / 2; // estava em pé no Z
modelo2.updateMatrixWorld(true);
const caixa2 = new THREE.Box3().setFromObject(modelo2);
cena.add(modelo2, new THREE.Box3Helper(caixa2, "yellow"));
```

O `Box3Helper` desenha a caixa medida. Se ela é muito maior que o modelo, há algo perdido lá dentro: um plano escondido, um ponto esquecido longe.

## Medida de verdade

Em uma cena que simula o mundo, não force todos ao mesmo tamanho: uma xícara de 1,5 metro ao lado de uma mesa é um erro. Lá, a escala corrige **unidade**: `0.01` para quem veio em centímetros, `0.0254` para polegadas. Sombras, física e realidade aumentada contam com metros.

> [!nao] A caixa de um personagem animado sai errada
>
> O `setFromObject` mede a pose atual. Se ele está deitado ou de braços abertos, a altura muda. Meça na pose de pé, uma vez, e guarde o número. Para malha com esqueleto, o segundo argumento, `true`, mede ponto a ponto.

> [!atencao] Arrume na origem
>
> Se o modelo é seu, aplique a escala e ponha o ponto zero nos pés dentro do Blender. O código fica sem remendo, e o mesmo arquivo serve em qualquer lugar.
