> [!definicao]
>
> Um milhão de partículas cabe em tempo real quando **nada** passa pelo JavaScript. As posições nascem, mudam e são desenhadas dentro da placa. O programa envia só o que elas não têm como saber: onde está o ponto que as atrai.

> [!analogia] O cardume de sardinhas
>
> Ninguém comanda cada peixe. Cada um sabe onde está, para onde ia, e sente o perigo. Vira na mesma hora que os outros, e o cardume inteiro dobra no mar como um pano só. Se um chefe precisasse gritar o nome de cada um, o tubarão já teria jantado.

```animacao
cardume-de-sardinhas-threejs
```

## O cardume

```js cena.js
import * as THREE from "three/webgpu";
import {
  Fn, color, float, hash, instancedArray, instanceIndex, length, mix, mx_noise_vec3, time, uniform, vec3,
} from "three/tsl";
import { cena, camera, renderer, aCadaQuadro } from "./palco-gpu.js";

const total = Number(new URLSearchParams(location.search).get("total") ?? 1_000_000);
const lugares = instancedArray(total, "vec3");
const pressas = instancedArray(total, "vec3");
const ima = uniform(new THREE.Vector3());

const nascer = Fn(() => {
  const i = instanceIndex;
  const sorte = vec3(hash(i), hash(i.add(total)), hash(i.add(total * 2))); // três sorteios
  lugares.element(i).assign(sorte.sub(0.5).mul(4));
  pressas.element(i).assign(vec3(0));
})().compute(total);

const nadar = Fn(() => {
  const lugar = lugares.element(instanceIndex), pressa = pressas.element(instanceIndex);
  const falta = ima.sub(lugar).toVar();
  const longe = length(falta).max(0.3);
  const puxao = falta.div(longe).mul(0.0022);                                // para o ímã
  const corrente = mx_noise_vec3(lugar.mul(0.9).add(time.mul(0.2))).mul(0.0016); // e para o lado
  const nova = pressa.add(puxao).add(corrente).mul(0.975).toVar();
  pressas.element(instanceIndex).assign(nova);
  lugares.element(instanceIndex).assign(lugar.add(nova));
})().compute(total);

const material = new THREE.SpriteNodeMaterial({ depthWrite: false, transparent: true, blending: THREE.AdditiveBlending });
const ligeira = length(pressas.element(instanceIndex)).mul(28).clamp(0, 1);
material.positionNode = lugares.element(instanceIndex);
material.scaleNode = float(0.012);
material.colorNode = mix(color("#1746a2"), color("#ffb36b"), ligeira);
material.opacityNode = float(0.5);

const cardume = new THREE.Sprite(material);
cardume.count = total;
cardume.frustumCulled = false;
cena.add(cardume);

renderer.compute(nascer);
camera.position.set(0, 0.5, 5);
aCadaQuadro((segundos) => {
  ima.value.set(Math.sin(segundos * 0.7) * 1.6, Math.sin(segundos * 1.1) * 0.8, Math.cos(segundos * 0.5));
  renderer.compute(nadar);
});
```

Uma nuvem se fecha em fitas que correm atrás do ímã, azuis quando lentas e alaranjadas quando rápidas. O endereço da página controla a quantidade: `?total=50000` desenha cinquenta mil.

Uma nota de honestidade: o nosso navegador de testes **não tem placa**, e tudo é imitado pelo processador. Conferimos esta cena com 40 mil. O milhão precisa de uma placa de verdade, mesmo modesta.

## O caminho de um quadro

**O que acontece em um quadro**

```fluxo
JavaScript -> manda o lugar do ímã: 12 bytes
Compute -> atualiza as pressas e os lugares
Material -> lê o lugar na lista
Desenho -> um pedido só, com count = total
```

Compare com mover no JavaScript: o mesmo milhão enviaria **12 MB por quadro**, e a conta sozinha já passaria do tempo.

## Quanto ocupa

```js memoria.js
const porVec3 = { "WebGPU": 16, "plano B (WebGL)": 12 }; // bytes
for (const [motor, bytes] of Object.entries(porVec3)) {
  for (const total of [100_000, 1_000_000]) {
    const mb = (total * bytes * 2) / 1024 / 1024; // duas listas: lugar e pressa
    console.log(motor.padEnd(16), String(total).padStart(8), "partículas:", mb.toFixed(1), "MB");
  }
}
```

```bash
node memoria.js
```

```text saída
WebGPU             100000 partículas: 3.1 MB
WebGPU            1000000 partículas: 30.5 MB
plano B (WebGL)    100000 partículas: 2.3 MB
plano B (WebGL)   1000000 partículas: 22.9 MB
```

Um `vec3` tem três números, mas o WebGPU guarda **quatro**, para alinhar. O quarto fica vazio. Se você precisa de mais um valor por partícula, como a idade, use `vec4`: sai de graça.

## Onde está o limite agora

| Gargalo | Sinal | Saída |
| --- | --- | --- |
| Pintar pixels | Fica lento quando a nuvem enche a tela | Partículas menores, `pixelRatio` menor |
| Transparência | Lento onde muitas se sobrepõem | Opacas, sem `transparent` |
| A conta | Lento até com a câmera longe | Ruído mais barato, ou calcular quadro sim, quadro não |
| Memória | Falha ao criar | Menos listas, ou menos partículas |

Quase sempre é o **primeiro**. Um milhão de pontos de 4 pixels são quatro milhões de pinturas por quadro.

## Por que não `Points`?

No WebGPU, um ponto tem sempre **um pixel**. O `Sprite` com `SpriteNodeMaterial` desenha um quadradinho virado para a câmera, com tamanho, giro e textura. O `count` diz quantas cópias, e cada uma acha o seu lugar pelo `instanceIndex`.

> [!nao] Está tudo amontoado em um ponto só
>
> O compute `nascer` não rodou, ou rodou antes do `renderer.init()`. As listas começam em **zero**, e todas ficam no centro. No `palco-gpu.js`, o `init` já foi esperado.

> [!atencao] Escolha a quantidade pelo aparelho
>
> Comece com 50 mil, meça o quadro por um segundo, e dobre enquanto sobrar tempo. `cardume.count` pode mudar a qualquer hora, sem recriar nada. Cem mil bem animadas impressionam mais que um milhão paradas.
