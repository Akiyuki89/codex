> [!definicao]
>
> Um **editor de cena** é uma tela em que a pessoa põe objetos, arrasta, gira e salva, sem tocar no código. Serve para quem monta fases de jogo, arruma móveis ou prepara uma vitrine. Ele parece grande, e o núcleo cabe em uma página: **escolher, mover, guardar, desfazer**.

> [!analogia] O presépio da avó
>
> Todo ano as peças saem da caixa. Um carneiro mais para cá, a estrela mais alta. Quando fica bom, alguém tira uma **foto**, para repetir no ano seguinte. A foto não guarda o barro nem a tinta: só **onde** cada peça ficou. É o que um editor salva.

```animacao
presepio-da-avo-threejs
```

## A lista é a verdade

Guardar a cena inteira do Three.js gera um arquivo enorme, preso à versão dele. O editor guarda só o que a pessoa decidiu:

```json fase.json
[
  { "tipo": "arvore", "posicao": [0, 0, 0], "giro": 0, "escala": 1 },
  { "tipo": "pedra", "posicao": [1.5, 0, 0.5], "giro": 0.8, "escala": 1.2 }
]
```

O resto está no catálogo, que sabe **construir** cada tipo:

```js catalogo.js
import * as THREE from "three";

const tinta = (cor) => new THREE.MeshStandardMaterial({ color: cor, flatShading: true });
const peca = (forma, cor, y) => {
  const malha = new THREE.Mesh(forma, tinta(cor));
  malha.position.y = y;
  return malha;
};

export const catalogo = {
  arvore: () => [peca(new THREE.CylinderGeometry(0.1, 0.14, 0.6, 7), "#6b4a2f", 0.3), peca(new THREE.ConeGeometry(0.5, 1.2, 7), "#3f8f5f", 1.1)],
  pedra: () => [peca(new THREE.DodecahedronGeometry(0.4), "#8d93a3", 0.25)],
  casa: () => [peca(new THREE.BoxGeometry(1, 0.8, 1), "#e8d9bd", 0.4), peca(new THREE.ConeGeometry(0.85, 0.6, 4).rotateY(Math.PI / 4), "tomato", 1.1)],
};
```

## O editor

```js editor.js
import * as THREE from "three";
import { TransformControls } from "three/addons/controls/TransformControls.js";
import { catalogo } from "./catalogo.js";

export function criarEditor({ cena, camera, renderer, controles }) {
  const mesa = new THREE.Group();
  const alca = new TransformControls(camera, renderer.domElement);
  cena.add(mesa, alca.getHelper());
  let historia = ["[]"];

  const ler = () => mesa.children.map(({ userData, position, rotation, scale }) => ({
    tipo: userData.tipo,
    posicao: position.toArray().map((n) => Number(n.toFixed(2))),
    giro: Number(rotation.y.toFixed(2)),
    escala: Number(scale.x.toFixed(2)),
  }));

  function colocar({ tipo, posicao = [0, 0, 0], giro = 0, escala = 1 }) {
    const objeto = new THREE.Group();
    objeto.add(...catalogo[tipo]());
    objeto.userData.tipo = tipo;
    objeto.position.fromArray(posicao);
    objeto.rotation.y = giro;
    objeto.scale.setScalar(escala);
    mesa.add(objeto);
    return objeto;
  }
  function abrir(lista) {
    alca.detach();
    mesa.clear();
    lista.forEach(colocar);
  }
  const guardar = () => { historia.push(JSON.stringify(ler())); };

  alca.addEventListener("dragging-changed", ({ value: arrastando }) => {
    controles.enabled = !arrastando; // não gire a câmera enquanto arrasta a peça
    if (!arrastando) guardar();
  });

  const raio = new THREE.Raycaster();
  renderer.domElement.addEventListener("pointerdown", (evento) => {
    if (alca.axis) return; // o clique foi na alça, e não em outra peça
    const mouse = new THREE.Vector2((evento.clientX / innerWidth) * 2 - 1, 1 - (evento.clientY / innerHeight) * 2);
    raio.setFromCamera(mouse, camera);
    let alvo = raio.intersectObjects(mesa.children)[0]?.object;
    while (alvo && alvo.parent !== mesa) alvo = alvo.parent; // sobe da folha até a árvore
    alvo ? alca.attach(alvo) : alca.detach();
  });

  return {
    abrir(lista) { abrir(lista); historia = [JSON.stringify(ler())]; },
    acrescentar(tipo) { alca.attach(colocar({ tipo })); guardar(); },
    apagar() { alca.object?.removeFromParent(); alca.detach(); guardar(); },
    desfazer() { if (historia.length > 1) { historia.pop(); abrir(JSON.parse(historia.at(-1))); } },
    modo(nome) { alca.setMode(nome); }, // translate, rotate ou scale
    salvar: ler,
  };
}
```

A página liga os botões ao editor:

```js cena.js
import * as THREE from "three";
import { criarEditor } from "./editor.js";
import * as palco from "./palco.js";

palco.cena.background = new THREE.Color("#cfe0ee");
palco.cena.add(new THREE.GridHelper(8, 16, "#7a8aa0", "#a9b8c8"));
palco.camera.position.set(2, 4, 6);

const editor = criarEditor(palco);
editor.abrir([{ tipo: "arvore", posicao: [-1.5, 0, 0] }, { tipo: "pedra", posicao: [1.5, 0, 0.5], escala: 1.2 }]);

const barra = document.createElement("div");
barra.style.cssText = "position: absolute; top: 12px; left: 12px; display: flex; gap: 8px";
const botao = (texto, acao) => {
  const elemento = document.createElement("button");
  elemento.textContent = texto;
  elemento.addEventListener("click", acao);
  barra.append(elemento);
};
botao("Casa", () => editor.acrescentar("casa"));
botao("Desfazer", () => editor.desfazer());
botao("Salvar", () => console.log(editor.salvar().map((o) => `${o.tipo} em ${o.posicao.join(" ")}`).join(" | ")));
document.body.append(barra);
```

O teste põe uma casa, arrasta pela seta vermelha, salva, desfaz e salva de novo:

```text console
arvore em -1.5 0 0 | pedra em 1.5 0 0.5 | casa em 1.3 0 0
arvore em -1.5 0 0 | pedra em 1.5 0 0.5 | casa em 0 0 0
```

O desfazer é a parte mais barata: a lista é pequena, então guardar uma cópia inteira a cada ação resolve. Editores profissionais guardam só a **diferença**, porque as listas deles têm milhares de itens.

## O que falta para virar ferramenta

| Recurso | Como |
| --- | --- |
| Encaixar na grade | `alca.setTranslationSnap(0.5)` |
| Girar em passos | `alca.setRotationSnap(Math.PI / 12)` |
| Atalhos | `keydown`: Ctrl+Z, Delete, G, R, S |
| Não perder o trabalho | `localStorage` a cada mudança |
| Dados numéricos | Campos de HTML, ou [lil-gui](/conceitos/lil-gui) |
| Levar para outro programa | [Exportar glTF](/conceitos/exportar-gltf) |

```ramos
Vale fazer um editor próprio?
Uma pessoa que já usa Blender -> não; use o Blender
Montar a cena uma vez só -> não; escreva os números
O cliente ou o time arruma toda semana -> sim
Só ajustar uma cor e uma luz -> um painel com lil-gui
```

O próprio Three.js tem um editor aberto, em `threejs.org/editor`. Ele é completo, e bom para olhar como cada parte foi resolvida.

> [!nao] Arrastar a peça gira a câmera junto
>
> Os dois controles ouvem o mesmo mouse. Desligue o `OrbitControls` no evento `dragging-changed`, e ligue de volta quando soltar.

> [!atencao] Trate o arquivo salvo como de fora
>
> Um arquivo aberto pelo usuário pode ter tipo que não existe, número gigante ou texto no lugar de número. Confira cada campo antes de construir, e ignore com aviso o que não conhece.
