> [!definicao]
>
> A "inteligência" de um inimigo costuma ser uma **máquina de estados**: ele está **patrulhando**, **perseguindo** ou **procurando**. Em cada estado faz uma coisa só. Os sentidos, como ver e ouvir, decidem a troca.

> [!analogia] O pega-pega no pátio
>
> O pegador passeia de olho em todo mundo. Viu alguém **na frente** dele, corre. A criança some atrás da árvore: ele vai até **onde a viu pela última vez**, olha em volta e desiste. Ele não sabe onde ela está. Sabe só o que viu.

```animacao
pega-pega-no-patio-threejs
```

## Um guarda e um fugitivo

```js cena.js
import * as THREE from "three";
import { cena, camera, controles, aCadaQuadro } from "./palco.js";

const boneco = (color) => {
  const malha = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 0.6).translate(0, 0.6, 0), new THREE.MeshStandardMaterial({ color }));
  cena.add(malha);
  return malha;
};
const alvo = boneco("deepskyblue");
const guarda = boneco("tomato");
const muro = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.6, 4), new THREE.MeshStandardMaterial({ color: "slategray" }));
muro.position.set(1, 0.8, 0);
cena.add(muro, new THREE.GridHelper(16, 16, "gray", "dimgray"));

// o cone de visão, pintado no chão
const ALCANCE = 5, ABERTURA = Math.PI / 3; // 60 graus ao todo
const cone = new THREE.Mesh(
  new THREE.CircleGeometry(ALCANCE, 24, Math.PI / 2 - ABERTURA / 2, ABERTURA).rotateX(Math.PI / 2),
  new THREE.MeshBasicMaterial({ color: "gold", transparent: true, opacity: 0.25, side: THREE.DoubleSide }),
);
cone.position.y = 0.02;
guarda.add(cone);

const ronda = [[-5, -3], [-5, 3], [4, 4], [4, -4]].map(([x, z]) => new THREE.Vector3(x, 0, z));
const raio = new THREE.Raycaster();
const ate = new THREE.Vector3(), frente = new THREE.Vector3(), ultimoLugar = new THREE.Vector3();
const giro = new THREE.Quaternion(), CIMA = new THREE.Vector3(0, 1, 0);
let estado = "patrulhar", parada = 0, paciencia = 0;

function ve() {
  ate.subVectors(alvo.position, guarda.position);
  const longe = ate.length();
  if (longe > ALCANCE) return false;                              // 1. perto?
  ate.normalize();
  guarda.getWorldDirection(frente);
  if (frente.dot(ate) < Math.cos(ABERTURA / 2)) return false;     // 2. na frente?
  raio.set(guarda.position.clone().setY(1), ate);
  raio.far = longe;
  return raio.intersectObject(muro).length === 0;                 // 3. sem parede no meio?
}
function andarAte(destino, pressa, delta) { // devolve true quando chega
  ate.subVectors(destino, guarda.position).setY(0);
  const falta = ate.length();
  if (falta < 0.2) return true;
  giro.setFromAxisAngle(CIMA, Math.atan2(ate.x, ate.z));
  guarda.quaternion.rotateTowards(giro, 4 * delta);
  guarda.position.addScaledVector(ate.normalize(), Math.min(pressa * delta, falta));
  return false;
}
const estados = {
  patrulhar(delta) {
    if (andarAte(ronda[parada], 1.5, delta)) parada = (parada + 1) % ronda.length;
    if (ve()) estado = "perseguir";
  },
  perseguir(delta) {
    if (ve()) ultimoLugar.copy(alvo.position);
    else { estado = "procurar"; paciencia = 3; }
    andarAte(ultimoLugar, 3, delta);
  },
  procurar(delta) {
    if (andarAte(ultimoLugar, 2, delta)) { guarda.rotation.y += 2 * delta; paciencia -= delta; } // chegou: olha em volta
    if (ve()) estado = "perseguir";
    else if (paciencia <= 0) estado = "patrulhar";
  },
};
const cores = { patrulhar: "gold", perseguir: "red", procurar: "orange" };

guarda.position.set(-5, 0, -3);
camera.position.set(0, 11, 9);
controles.target.set(0, 0, 0);
aCadaQuadro((segundos, delta) => {
  alvo.position.set(Math.cos(segundos * 0.35) * 3.4, 0, Math.sin(segundos * 0.7) * 3.4); // o fugitivo passeia
  estados[estado](Math.min(delta, 0.05));
  cone.material.color.set(cores[estado]);
});
```

O guarda vermelho dá a sua ronda com um cone amarelo à frente. O fugitivo azul entra no cone, e o cone fica **vermelho**: começou a perseguição. Atrás do muro, ele o perde, vai até o último lugar visto, gira procurando e volta à ronda.

## As três perguntas de ver

A ordem importa, porque a última é a mais cara:

**ve()**

```fluxo
perto o bastante? -> dentro do ângulo? -> um raio sem parede no meio? -> vi!
```

O ângulo sai do **produto escalar** das duas direções, como em [produtos de vetores](/conceitos/produtos-de-vetores-no-threejs):

```js cone.js
import * as THREE from "three";
const frente = new THREE.Vector3(0, 0, 1);
const limite = Math.cos(THREE.MathUtils.degToRad(30)); // metade de 60
for (const graus of [0, 20, 40, 180]) {
  const alvo = frente.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), THREE.MathUtils.degToRad(graus));
  const d = frente.dot(alvo);
  console.log(String(graus).padStart(3), "graus | produto", d.toFixed(2).padStart(5), "|", d >= limite ? "vejo" : "não vejo");
}
```

```bash
node cone.js
```

```text saída
  0 graus | produto  1.00 | vejo
 20 graus | produto  0.94 | vejo
 40 graus | produto  0.77 | não vejo
180 graus | produto -1.00 | não vejo
```

## Esperto demais não tem graça

| Ajuste | Efeito |
| --- | --- |
| Reação de 0,3 a 0,6 segundo | O jogador tem chance de se esconder |
| Memória do último lugar | Ele procura, em vez de adivinhar |
| Correr mais devagar que o jogador | Fugir é possível |
| Avisar antes de atacar | A derrota parece justa |

O bom inimigo não é o que sempre ganha. É o que a pessoa consegue **entender** e enganar.

## Em bando

Dez guardas atrás do mesmo alvo viram um guarda só, uns dentro dos outros. Some um empurrão de separação:

```js trecho
function separar(bando, eu, delta) {
  for (const outro of bando) {
    const longe = eu.position.distanceTo(outro.position);
    if (outro === eu || longe > 1 || longe === 0) continue;
    const fora = eu.position.clone().sub(outro.position).setY(0).normalize();
    eu.position.addScaledVector(fora, (1 - longe) * 3 * delta); // mais perto, mais força
  }
}
```

> [!nao] O guarda anda contra a parede sem sair do lugar
>
> Ele vai em linha reta, e a linha passa pelo muro. Contornar é outro problema, que pede um **mapa do chão**. Veja [achar o caminho](/conceitos/navmesh).

> [!atencao] Nem todos pensam em todo quadro
>
> Ver custa um raio. Com cem inimigos, faça cada um olhar a cada 0,2 segundo, em horas diferentes. Os pés andam sempre, e ninguém nota que os olhos piscam.
