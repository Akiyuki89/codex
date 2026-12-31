> [!definicao]
>
> O **`OutlinePass`** desenha uma linha em volta de objetos **escolhidos**. Ele pinta só esses objetos em uma imagem à parte, acha a borda da silhueta, engrossa e soma na imagem final. É o destaque clássico de "você está com este selecionado".

> [!analogia] O marca-texto no caderno
>
> A página continua igual, com a mesma letra. Você passa o marca-texto em **uma** frase, e o olho de quem abrir o caderno vai direto nela. Não reescreveu nada. E se amanhã a frase importante for outra, marca-se a outra.

```animacao
marca-texto-threejs
```

## Passe o mouse

```js cena.js
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { OutlinePass } from "three/addons/postprocessing/OutlinePass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { cena, camera, renderer, controles } from "./palco.js";

const formas = [new THREE.BoxGeometry(0.9, 0.9, 0.9), new THREE.ConeGeometry(0.55, 1.1, 32), new THREE.TorusGeometry(0.42, 0.18, 20, 48)];
const pecas = formas.map((forma, i) => {
  const peca = new THREE.Mesh(forma, new THREE.MeshStandardMaterial({ color: ["teal", "slateblue", "sienna"][i] }));
  peca.position.x = (i - 1) * 1.7;
  return peca;
});
const parede = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.7, 0.1), new THREE.MeshStandardMaterial({ color: "gray" }));
parede.position.set(1.7, -0.3, 1);
cena.add(...pecas, parede);
camera.position.set(0, 0.8, 5);

const compositor = new EffectComposer(renderer);
compositor.addPass(new RenderPass(cena, camera));
const contorno = new OutlinePass(new THREE.Vector2(innerWidth, innerHeight), cena, camera);
contorno.visibleEdgeColor.set("gold");
contorno.hiddenEdgeColor.set("crimson"); // a parte atrás da parede
contorno.edgeStrength = 6;
contorno.edgeThickness = 1.5;
compositor.addPass(contorno);
compositor.addPass(new OutputPass());

const mira = new THREE.Raycaster(), dedo = new THREE.Vector2();
addEventListener("pointermove", (evento) => {
  dedo.set((evento.clientX / innerWidth) * 2 - 1, 1 - (evento.clientY / innerHeight) * 2);
  mira.setFromCamera(dedo, camera);
  const [achado] = mira.intersectObjects(pecas);
  contorno.selectedObjects = achado ? [achado.object] : []; // é só trocar a lista
  document.body.style.cursor = achado ? "pointer" : "default";
});
renderer.setAnimationLoop(() => { controles.update(); compositor.render(); });
```

Passe o mouse na rosca da direita: ela ganha uma linha **dourada**, e o pedaço atrás da placa cinza aparece em **vermelho**. A placa não está na lista, e por isso nunca ganha linha.

## O que dá para ajustar

| Botão | Faz |
| --- | --- |
| `selectedObjects` | A lista; um grupo leva os filhos junto |
| `edgeStrength` | Força da linha |
| `edgeThickness` | Largura |
| `edgeGlow` | Um halo macio, de 0 a 1 |
| `pulsePeriod` | Segundos de cada pulsada; 0 desliga |
| `hiddenEdgeColor` | Cor da parte escondida; preto a faz sumir |

Preto some porque a linha é **somada** à imagem. Pelo mesmo motivo, o contorno não aparece em fundo branco: branco mais qualquer coisa continua branco.

## A casca invertida

Sem efeito nenhum, dá para engrossar uma cópia do objeto e mostrar só as faces **de trás**. Sobra a beirada:

```js casca.js
import * as THREE from "three";
import { cena, aCadaQuadro } from "./palco.js";

cena.background = new THREE.Color("white");
const forma = new THREE.TorusKnotGeometry(0.8, 0.28, 160, 24);
const no = new THREE.Mesh(forma, new THREE.MeshToonMaterial({ color: "orange" }));

const tinta = new THREE.MeshBasicMaterial({ color: "black", side: THREE.BackSide });
tinta.onBeforeCompile = (shader) => {
  shader.vertexShader = shader.vertexShader.replace("#include <begin_vertex>", "vec3 transformed = position + normal * 0.04;");
};
no.add(new THREE.Mesh(forma, tinta)); // filho: acompanha o giro
cena.add(no);
aCadaQuadro((segundos) => { no.rotation.y = segundos * 0.5; });
```

Um nó laranja com traço preto, como em desenho animado, e com fundo branco. O preço é desenhar o objeto duas vezes, e nada mais.

```ramos
Que contorno eu preciso?
Destacar um selecionado, em qualquer cena -> OutlinePass
Ver através da parede -> OutlinePass, com hiddenEdgeColor
Traço de desenho em personagens -> casca invertida
Quinas vivas, como planta técnica -> EdgesGeometry
Projeto com WebGPURenderer -> outline(), de OutlineNode, e ToonOutline
```

As linhas de quina estão em [contornos e arestas](/conceitos/contornos-e-arestas).

> [!nao] A casca abre buracos nos cantos do cubo
>
> No cubo, cada canto tem três normais, e cada face da casca vai para um lado. Para a casca, use uma cópia com as normais **juntas**: `mergeVertices` depois de apagar a normal e a UV, e `computeVertexNormals`.

> [!atencao] Contorno não é o único aviso
>
> Quem usa teclado não passa o mouse, e quem não distingue cores pode não ver a linha. Some um segundo sinal: o nome do objeto em texto, ou um leve aumento de tamanho.
