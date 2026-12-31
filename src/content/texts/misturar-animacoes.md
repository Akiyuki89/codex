> [!definicao]
>
> **Misturar** é tocar mais de um clipe no mesmo personagem **ao mesmo tempo**. Há três jeitos: a média entre dois, a divisão do corpo em partes e a soma de um movimento pequeno por cima de outro.

> [!analogia] Andar falando ao telefone
>
> As pernas seguem no automático, um passo depois do outro. O braço segura o aparelho, e a cabeça concorda com alguém. Ninguém aprendeu a "andar falando ao telefone" como um movimento só. São dois, em **partes diferentes** do corpo.

```animacao
andar-ao-telefone-threejs
```

## Pernas de um, braço de outro

```js cena.js
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { cena, camera, controles, aCadaQuadro } from "./palco.js";

const { scene: robo, animations } = await new GLTFLoader().loadAsync("/robo.glb");
cena.add(robo, new THREE.HemisphereLight("white", "dimgray", 2));
camera.position.set(-2, 4, 9);
controles.target.set(0, 2.2, 0);

const doBraco = /^(Shoulder|UpperArm|LowerArm|Palm|Middle|Thumb|Index|Ring)\d?\d?.*R\./;
const pegar = (nome) => THREE.AnimationClip.findByName(animations, nome).clone();

const aceno = pegar("Wave");
aceno.tracks = aceno.tracks.filter((trilha) => doBraco.test(trilha.name));

const andar = pegar("Walking");
andar.tracks = andar.tracks.filter((trilha) => !doBraco.test(trilha.name));

const mixer = new THREE.AnimationMixer(robo);
mixer.clipAction(andar).play();
mixer.clipAction(aceno).play();
console.log("andar ficou com", andar.tracks.length, "trilhas; aceno, com", aceno.tracks.length);

aCadaQuadro((segundos, delta) => mixer.update(delta));
```

O console conta quantas trilhas ficaram com cada clipe:

```text console
andar ficou com 19 trilhas; aceno, com 11
```

O robô anda no lugar com as pernas e o braço esquerdo, e acena com o direito.

O filtro olha o **nome** de cada trilha, como `UpperArmR.quaternion`. O `clone()` é importante: sem ele, o corte estragaria o clipe original para os outros usos.

## A média

Com pesos parciais, o resultado fica **entre** os dois:

```js trecho
function ritmo(andando, correndo, quanto) { // 0 = andar, 1 = correr
  andando.setEffectiveWeight(1 - quanto);
  correndo.setEffectiveWeight(quanto);
}
```

Ligado à alavanca do controle, isso dá uma corridinha leve no meio do caminho. Os dois clipes tocam **sempre**, com os passos sincronizados, e só os pesos mudam.

Se a soma dos pesos passa de 1, o mixer normaliza. Se fica abaixo, completa com a pose original.

## Somar por cima

Uma animação **aditiva** guarda só a **diferença** em relação a uma pose. Ela serve para respirar, mancar, tremer de frio ou virar a cabeça, por cima de qualquer movimento:

```js aditiva.js
import * as THREE from "three";

const objeto = new THREE.Object3D();
const clipe = (nome, de, ate) => new THREE.AnimationClip(nome, 1, [
  new THREE.NumberKeyframeTrack(".position[y]", [0, 1], [de, ate]),
]);
const pose = clipe("de pé", 10, 10);
const respirar = clipe("respirar", 10, 11);          // gravado de pé: sobe de 10 para 11
THREE.AnimationUtils.makeClipAdditive(respirar);     // agora diz só "suba 1"
const agachado = clipe("agachado", 4, 4);

for (const base of [pose, agachado]) {
  const mixer = new THREE.AnimationMixer(objeto);
  mixer.clipAction(base).play();
  mixer.clipAction(respirar).play();
  mixer.update(0.5); // meio da respiração
  console.log(base.name.padEnd(9), "-> altura", objeto.position.y);
  mixer.stopAllAction();
}
```

```bash
node aditiva.js
```

```text saída
de pé     -> altura 10.5
agachado  -> altura 4.5
```

A respiração foi gravada em pé e funcionou agachado. Com a mistura comum, ela puxaria o corpo de volta para a altura 10.

O `makeClipAdditive` usa o primeiro quadro como referência. Grave o movimento a partir de uma pose neutra. E use uma cópia do clipe, porque a conversão muda o original.

## Qual jeito

| Quero | Jeito |
| --- | --- |
| Passar de um movimento a outro | [Crossfade](/conceitos/crossfade-de-animacoes) |
| Um meio-termo entre dois | Pesos parciais |
| Partes diferentes do corpo | Filtrar trilhas |
| Um detalhe sobre qualquer coisa | Aditiva |
| Olhar para o jogador, pegar um copo | Mexer no osso por código |

O último caso acontece **depois** do `mixer.update`. Se você girar a cabeça antes, o mixer escreve por cima.

```js trecho
const cabecaDele = new THREE.Object3D();
const mixerDele = new THREE.AnimationMixer(grupo);
aCadaQuadro((segundos, delta) => {
  mixerDele.update(delta);                        // 1. a gravação
  cabecaDele.rotation.y += Math.sin(segundos) * 0.4; // 2. o seu ajuste
});
```

> [!nao] O quadril entorta quando divide o corpo
>
> O osso da bacia, muitas vezes chamado `Hips`, carrega **tudo**: pernas e tronco. Ele deve ficar em um clipe só, quase sempre no das pernas.

> [!atencao] Cada ação ligada custa
>
> O mixer calcula todas as trilhas com peso maior que zero. Em uma multidão, use uma ação por personagem e reserve as misturas para quem está perto da câmera.
