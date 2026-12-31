> [!definicao]
>
> Um clipe não pertence a um personagem. Ele diz "gire o osso `Head`", e qualquer esqueleto que tenha um osso com esse **nome** obedece. Isso permite uma biblioteca de movimentos para muitos corpos.

> [!analogia] A partitura
>
> A mesma folha serve ao violino novo e ao antigo, e ao aluno e ao mestre. Cada um toca no **próprio** instrumento e no **próprio** tempo. Mas entregue a partitura do violino a um trompete, e alguém vai precisar **adaptar** as notas.

```animacao
a-mesma-partitura-threejs
```

## Uma plateia

```js cena.js
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import * as SkeletonUtils from "three/addons/utils/SkeletonUtils.js";
import { cena, camera, controles, aCadaQuadro } from "./palco.js";

const { scene: modelo, animations } = await new GLTFLoader().loadAsync("/robo.glb");
cena.add(new THREE.HemisphereLight("white", "dimgray", 2));

const nomes = ["Dance", "Wave", "ThumbsUp", "Yes", "Idle"];
const mixers = [];
for (let i = 0; i < 15; i++) {
  const copia = SkeletonUtils.clone(modelo); // copia a pele e religa os ossos
  copia.position.set(((i % 5) - 2) * 4, 0, Math.floor(i / 5) * -4);
  cena.add(copia);

  const mixer = new THREE.AnimationMixer(copia);
  const clipe = THREE.AnimationClip.findByName(animations, nomes[(i * 7) % 5]);
  const acao = mixer.clipAction(clipe).play();
  acao.time = Math.random() * clipe.duration;      // cada um em um ponto
  acao.timeScale = 0.85 + Math.random() * 0.3;     // e em um ritmo
  mixers.push(mixer);
}

aCadaQuadro((segundos, delta) => mixers.forEach((mixer) => mixer.update(delta)));
camera.position.set(3, 8, 15);
controles.target.set(0, 1, -3);
```

Quinze robôs dançam, acenam e concordam, cada um no seu tempo. O arquivo foi baixado uma vez, e a gravação de cada movimento está uma vez na memória.

## Por que não o clone comum

O `modelo.clone()` copia as malhas e os ossos. Mas a pele copiada continua ligada aos ossos **do original**. O resultado é estranho: as mãos da cópia seguem o primeiro robô, ou ficam amontoadas no lugar dele. O `SkeletonUtils.clone` religa cada pele aos ossos novos.

```js ligacao.js
import * as THREE from "three";
import * as SkeletonUtils from "three/addons/utils/SkeletonUtils.js";

const osso = new THREE.Bone();
osso.name = "braco";
const pele = new THREE.SkinnedMesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial());
pele.add(osso);
pele.bind(new THREE.Skeleton([osso]));

for (const [nome, copia] of [["clone comum", pele.clone()], ["SkeletonUtils", SkeletonUtils.clone(pele)]]) {
  const meu = copia.getObjectByName("braco");
  console.log(nome.padEnd(14), "obedece ao próprio osso?", copia.skeleton.bones[0] === meu);
}
```

```bash
node ligacao.js
```

```text saída
clone comum    obedece ao próprio osso? false
SkeletonUtils  obedece ao próprio osso? true
```

As cópias continuam dividindo geometria e materiais, o que é bom. Para pintar um só, clone o material dele.

## Uma biblioteca separada

Muitos projetos guardam o personagem em um arquivo e os movimentos em outros. Se os esqueletos têm os **mesmos nomes**, basta juntar no código:

```js trecho
async function comBiblioteca(carregar, personagem, arquivos) {
  const [corpo, ...outros] = await Promise.all([personagem, ...arquivos].map((a) => carregar.loadAsync(a)));
  const clipes = outros.flatMap((arquivo) => arquivo.animations);
  return { corpo: corpo.scene, clipes };
}
```

O site Mixamo, da Adobe, funciona assim: você envia um corpo, escolhe movimentos e baixa cada um. A opção *Without Skin* traz só os ossos, em um arquivo pequeno.

## Nomes diferentes

Um esqueleto chama o osso de `Head`, e o outro, de `mixamorigHead`. Troque os nomes nas trilhas de uma **cópia** do clipe:

```js trecho
const deParaNomes = { Head: "cabeca", Neck: "pescoco" };
function traduzir(clipe, mapa) {
  const novo = clipe.clone();
  for (const trilha of novo.tracks) {
    const [osso, propriedade] = trilha.name.split(".");
    if (mapa[osso]) trilha.name = `${mapa[osso]}.${propriedade}`;
  }
  novo.tracks = novo.tracks.filter((t) => Object.values(mapa).includes(t.name.split(".")[0]));
  return novo;
}
```

## Corpos diferentes

Com nomes iguais e proporções diferentes, quase tudo funciona, porque as trilhas guardam **rotações**. Os problemas:

| Problema | Causa | Saída |
| --- | --- | --- |
| Pés afundam ou flutuam | A bacia tem posição gravada para outra altura | Multiplique essa trilha pela razão das alturas |
| Mãos atravessam a barriga | Corpo mais largo | [Cinemática inversa](/conceitos/cinematica-inversa) nas mãos |
| Braços torcidos | Pose de descanso diferente: T em um, A no outro | Adaptar (*retarget*) |

O último caso não se resolve com nomes. O `SkeletonUtils.retargetClip` tenta, com um mapa de ossos e ajustes. Fazer uma vez no Blender, olhando o resultado, costuma dar menos trabalho.

## Multidões de verdade

Quinze robôs, com dezenove malhas cada, já são quase trezentos pedidos de desenho. Para centenas:

- quem está longe atualiza o mixer a cada três quadros;
- quem está muito longe usa um modelo de poucas peças, ou uma imagem parada;
- milhares pedem os movimentos gravados em uma **textura**, lida no shader, com um `InstancedMesh`.

> [!nao] Todos dançam iguais, como um exército
>
> É o mesmo clipe, começado no mesmo instante. Sorteie o `time` e um pouco do `timeScale`. A diferença de 15% no ritmo já desfaz o desfile.

> [!atencao] Um mapa de nomes no projeto
>
> Escolha um padrão de esqueleto no primeiro dia e exija de todos os modelos. Cada personagem novo já nasce sabendo andar, correr e acenar.
