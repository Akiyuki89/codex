> [!definicao]
>
> **Profundidade de campo** é o quanto da cena aparece **nítido**. Toda lente de verdade foca em uma distância, e borra o que está antes e depois. A câmera do Three.js não tem lente: tudo sai nítido. O efeito **borra** a imagem conforme a distância de cada pixel.

> [!analogia] O dedo diante do olho
>
> Ponha o dedo na frente do rosto e olhe para ele. A parede atrás vira um borrão. Agora olhe a parede, sem mover nada: o **dedo** é que some. Nada mudou no mundo. Mudou a distância que você escolheu, e quem vê já sabe o que é importante.

```animacao
dedo-diante-do-olho-threejs
```

## Uma fila de peões

```js cena.js
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { BokehPass } from "three/addons/postprocessing/BokehPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { cena, camera, renderer, controles } from "./palco.js";

const pecas = [];
for (let i = 0; i < 9; i++) {
  const perfil = [[0, 0], [0.3, 0], [0.28, 0.12], [0.12, 0.3], [0.1, 0.62], [0.2, 0.7], [0.1, 0.78], [0, 0.8]];
  const corpo = new THREE.LatheGeometry(perfil.map(([x, y]) => new THREE.Vector2(x, y)), 40);
  const peao = new THREE.Mesh(corpo, new THREE.MeshStandardMaterial({ color: i % 2 ? "#f3e6cc" : "#5a3a22", roughness: 0.4, side: THREE.DoubleSide }));
  const cabeca = new THREE.Mesh(new THREE.SphereGeometry(0.17, 32, 24), peao.material);
  cabeca.position.y = 0.92;
  peao.add(cabeca);
  peao.position.set(i * 1.05 - 1.9, 0, -i * 1.4 + 2.4);
  pecas.push(peao);
}
const mesa = new THREE.Mesh(new THREE.PlaneGeometry(30, 30).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#7a8b6f" }));
cena.add(...pecas, mesa);
camera.position.set(-1.6, 1.3, 5);
controles.target.set(-0.2, 0.5, 0);
controles.update();

const compositor = new EffectComposer(renderer);
compositor.addPass(new RenderPass(cena, camera));
const lente = new BokehPass(cena, camera, { focus: 3, aperture: 0.012, maxblur: 0.02 });
compositor.addPass(lente);
compositor.addPass(new OutputPass());

let alvo = pecas[2]; // quem está em foco
const mira = new THREE.Raycaster(), dedo = new THREE.Vector2();
addEventListener("pointerdown", (evento) => {
  dedo.set((evento.clientX / innerWidth) * 2 - 1, 1 - (evento.clientY / innerHeight) * 2);
  mira.setFromCamera(dedo, camera);
  const [achado] = mira.intersectObjects(pecas);
  if (achado) alvo = pecas.find((p) => p === achado.object || p === achado.object.parent);
});

const olhar = new THREE.Vector3(), ate = new THREE.Vector3();
renderer.setAnimationLoop(() => {
  controles.update();
  camera.getWorldDirection(olhar);
  const distancia = ate.copy(alvo.position).sub(camera.position).dot(olhar); // para a frente da câmera
  lente.uniforms.focus.value += (distancia - lente.uniforms.focus.value) * 0.1; // desliza
  compositor.render();
});
```

Uma fila de peões que se afasta. O terceiro está nítido, e os outros se desmancham aos poucos, para a frente e para trás. Clique em outro: o foco **desliza** até ele, como no cinema.

## Os botões do `BokehPass`

| Botão | É | Comece com |
| --- | --- | --- |
| `focus` | Distância nítida, em unidades da cena | A distância até o assunto |
| `aperture` | O quanto borra ao se afastar do foco | Entre 0,001 e 0,02 |
| `maxblur` | O teto do borrão, em pedaço da tela | 0,01 |

A distância é medida **para a frente** da câmera, e não em linha reta até o objeto. Por isso o código usa `dot(olhar)`, em vez de `distanceTo`. A diferença aparece nos cantos da tela.

## Com WebGPURenderer

O nó `dof` é mais novo: separa o que está na frente do que está atrás, e o borrão da frente vaza por cima da borda, como em uma lente real.

```js gpu.js
import * as THREE from "three/webgpu";
import { pass, uniform } from "three/tsl";
import { dof } from "three/addons/tsl/display/DepthOfFieldNode.js";
import { cena, camera, renderer, controles } from "./palco-gpu.js";

for (let i = 0; i < 40; i++) {
  const bola = new THREE.Mesh(new THREE.SphereGeometry(0.25, 32, 24), new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(i / 40, 0.8, 0.6) }));
  bola.position.set(Math.sin(i * 2.4) * 2, Math.cos(i * 1.7) * 1.2, 2 - i * 0.2);
  cena.add(bola);
}
camera.position.set(0, 0, 5);

const foco = uniform(5), faixa = uniform(1.5), tamanho = uniform(4);
const foto = pass(cena, camera);
const efeitos = new THREE.RenderPipeline(renderer);
efeitos.outputNode = dof(foto, foto.getViewZNode(), foco, faixa, tamanho);
renderer.setAnimationLoop(() => { controles.update(); efeitos.render(); });
```

Bolinhas coloridas, nítidas em uma faixa e grandes manchas redondas perto da câmera e ao fundo.

## Onde usar

- **Sim:** foto de produto, tela de abertura, cena de diálogo, visual de maquete.
- **Não:** jogo de ação, mapa, qualquer lugar em que a pessoa **escolhe** para onde olhar. O computador não sabe onde está o olho dela.

> [!nao] O objeto transparente ficou nítido demais, ou borrado errado
>
> O efeito lê a **profundidade**, e transparente não costuma gravar a dele. O vidro recebe o borrão do que está atrás. Deixe vidros perto do plano de foco, ou fora da cena com desfoque.

> [!atencao] Comece exagerado e volte
>
> Suba a abertura até ficar ridículo, ajuste o foco nessa hora, quando o erro salta aos olhos, e só então diminua até quase não notar.
