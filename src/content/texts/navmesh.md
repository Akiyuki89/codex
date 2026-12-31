> [!definicao]
>
> Uma **navmesh** (*navigation mesh*) é uma malha invisível que cobre **só o chão onde dá para pisar**. Mesa, parede e buraco ficam de fora. Achar o caminho é ir de triângulo em triângulo até o destino.

> [!analogia] As pedras do riacho
>
> Você quer atravessar sem molhar o pé. Não olha a água: olha as **pedras**. Desta alcanço aquela, daquela alcanço a outra. O caminho não é reto, e nem precisa. A navmesh é o conjunto das pedras.

```animacao
pedras-do-riacho-threejs
```

## Um labirinto

```bash
npm install three-pathfinding
```

Aqui, a navmesh sai do próprio desenho do mapa: um quadrado para cada casa livre.

```js cena.js
import * as THREE from "three";
import { mergeGeometries, mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { Pathfinding } from "three-pathfinding";
import { cena, camera, controles, renderer, aCadaQuadro } from "./palco.js";

const mapa = [
  "..........",
  ".####.###.",
  "......#...",
  ".####.#.##",
  ".#....#...",
  ".#.####.#.",
  ".#......#.",
  "...####...",
];
const casas = [];
mapa.forEach((linha, z) => [...linha].forEach((casa, x) => {
  const [cx, cz] = [x - 4.5, z - 3.5];
  if (casa === ".") {
    casas.push(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(cx, 0, cz));
    return;
  }
  const muro = new THREE.Mesh(new THREE.BoxGeometry(1, 0.8, 1), new THREE.MeshStandardMaterial({ color: "slategray" }));
  muro.position.set(cx, 0.4, cz);
  cena.add(muro);
}));

// uma malha só, com os cantos vizinhos soldados: é assim que um triângulo sabe do outro
const juntas = mergeGeometries(casas);
juntas.deleteAttribute("uv");
juntas.deleteAttribute("normal");
const geometria = mergeVertices(juntas);
const chao = new THREE.Mesh(geometria, new THREE.MeshBasicMaterial({ color: "teal", side: THREE.DoubleSide }));
const arame = new THREE.LineSegments(new THREE.WireframeGeometry(geometria), new THREE.LineBasicMaterial({ color: "aquamarine" }));
arame.position.y = 0.01;
cena.add(chao, arame);

const busca = new Pathfinding();
busca.setZoneData("labirinto", Pathfinding.createZone(geometria));

const andarilho = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.6, 24).rotateX(Math.PI / 2).translate(0, 0.3, 0), new THREE.MeshStandardMaterial({ color: "gold" }));
andarilho.position.set(-4.5, 0, -3.5);
const rastro = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: "white" }));
rastro.frustumCulled = false;
cena.add(andarilho, rastro);

let rota = [];
function irPara(destino) {
  const grupo = busca.getGroup("labirinto", andarilho.position); // ilha de chão em que ele está
  rota = busca.findPath(andarilho.position, destino, "labirinto", grupo) ?? [];
  rastro.geometry.dispose();
  rastro.geometry = new THREE.BufferGeometry().setFromPoints([andarilho.position, ...rota].map((p) => p.clone().setY(0.1)));
}
irPara(new THREE.Vector3(4.5, 0, 0.5));

const raio = new THREE.Raycaster(), mouse = new THREE.Vector2();
renderer.domElement.addEventListener("click", (e) => {
  mouse.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
  raio.setFromCamera(mouse, camera);
  const [acerto] = raio.intersectObject(chao);
  if (acerto) irPara(acerto.point);
});

aCadaQuadro((segundos, delta) => {
  if (rota.length === 0) return;
  const falta = andarilho.position.distanceTo(rota[0]);
  const passo = 2.5 * delta;
  if (passo >= falta) { andarilho.position.copy(rota.shift()); return; } // chegou a este ponto
  andarilho.lookAt(rota[0]);
  andarilho.position.lerp(rota[0], passo / falta);
});
camera.position.set(0, 9, 6);
controles.target.set(0, 0, 0);
```

O cone amarelo percorre o labirinto pela linha branca, sem encostar nos blocos cinza. Clique em qualquer parte do chão, e ele vai até lá.

## O que a busca faz

O método se chama **A\***, lido "a estrela". Ele testa os vizinhos, sempre começando pelo que parece mais perto do destino. Depois, um segundo passo **estica** o caminho, para que ele não ande em zigue-zague pelo meio dos triângulos.

```ramos
Casa vizinha
já visitada por caminho melhor -> ignora
nova -> anota: distância andada mais o que falta em linha reta
é o destino -> volta pelas anotações e entrega a rota
```

## De onde vem a navmesh

| Jeito | Quando |
| --- | --- |
| Do mapa em casas, como aqui | Labirinto, tabuleiro, mundo de blocos |
| Desenhada no Blender, à mão | Cenário pequeno e fixo |
| Gerada pelo **Recast** | Cenário grande, com escadas e ladeiras |

O Recast é o gerador usado por muitos motores de jogo. O pacote `recast-navigation` o traz para o navegador, com `@recast-navigation/three` para ler as suas malhas. Você diz a altura e o raio do boneco, a ladeira que ele encara, e ele devolve a navmesh. Ele também cuida de **multidões**, em que um desvia do outro.

## Paredes têm largura

A rota passa rente à quina, e o personagem tem ombro. Faça a navmesh **menor** que o chão: recue a borda pelo raio do boneco. O Recast faz isso com o ajuste `walkableRadius`.

## Quando recalcular

- O destino mudou de lugar mais que um metro.
- Uma porta abriu ou fechou.
- Passou meio segundo desde a última conta, em uma perseguição.

Em todo quadro, não. Cem inimigos com rota nova sessenta vezes por segundo travam o jogo.

> [!nao] O caminho volta vazio
>
> Os triângulos vizinhos não estão soldados: cada um tem os seus próprios cantos, e a busca os vê como ilhas. O `mergeVertices` solda, desde que você retire antes `uv` e `normal`, que diferem de um para outro.

> [!atencao] Longe, em linha reta; perto, com mapa
>
> Se nada está no meio, ande direto: um raio até o alvo responde. A rota só entra quando o raio bate em algo. Fica mais barato e mais natural.
