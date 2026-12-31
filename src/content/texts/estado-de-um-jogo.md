> [!definicao]
>
> O **estado** de um jogo é tudo o que você precisaria anotar para **continuar amanhã**: fase, pontos, vidas, o que já foi pego. Malhas, luzes e câmera ficam de fora, porque se refazem a partir dele.

> [!analogia] O tabuleiro anotado
>
> Chegou a hora do jantar no meio da partida. Vocês anotam em um papel: azul na casa 12, vermelho na 7, a vez é da Ana. Guardam o tabuleiro na caixa. Amanhã, **do papel**, tudo volta ao lugar. As peças não lembram de nada. O papel, sim.

```animacao
tabuleiro-anotado-threejs
```

## O estado, sem Three.js

```js estado.js
// as fases são dados: para criar mais uma, acrescente uma linha
export const FASES = [
  { nome: "Quintal", moedas: 3, tempo: 20, cor: "#3b7d4f" },
  { nome: "Praia", moedas: 5, tempo: 18, cor: "#c9a35b" },
  { nome: "Vulcão", moedas: 7, tempo: 15, cor: "#7a2b22" },
];

export class Jogo extends EventTarget {
  constructor(salvo = {}) {
    super();
    Object.assign(this, { fase: 0, pontos: 0, pegas: [], tempo: FASES[0].tempo, recorde: 0, ...salvo });
  }
  #avisar(nome) { this.dispatchEvent(new Event(nome)); }

  pegar(numero) {
    if (this.pegas.includes(numero)) return; // a mesma moeda não vale duas vezes
    this.pegas.push(numero);
    this.pontos += 10;
    this.#avisar("mudou");
    if (this.pegas.length === FASES[this.fase].moedas) this.#passarDeFase();
  }
  passarTempo(delta) {
    this.tempo = Math.max(0, this.tempo - delta);
    if (this.tempo === 0) this.#avisar("perdeu");
  }
  #passarDeFase() {
    this.pontos += Math.floor(this.tempo) * 2; // sobrou tempo, sobram pontos
    this.recorde = Math.max(this.recorde, this.pontos);
    this.fase = (this.fase + 1) % FASES.length;
    this.pegas = [];
    this.tempo = FASES[this.fase].tempo;
    this.#avisar("fase");
  }
  salvar() {
    const { fase, pontos, pegas, tempo, recorde } = this;
    return JSON.stringify({ versao: 1, fase, pontos, pegas, tempo, recorde });
  }
}
```

Sem malha, sem tela. Por isso dá para jogar uma partida **inteira** no terminal, em um instante:

```js partida.js
import { Jogo, FASES } from "./estado.js";

const jogo = new Jogo();
jogo.addEventListener("fase", () => console.log("  -> nova fase:", FASES[jogo.fase].nome));
jogo.pegar(0);
jogo.pegar(0); // repetida
jogo.passarTempo(5.5);
jogo.pegar(1);
console.log("pontos:", jogo.pontos, "| falta", jogo.tempo, "s");
jogo.pegar(2);

const papel = jogo.salvar();
console.log("salvo:", papel);
const amanha = new Jogo(JSON.parse(papel));
console.log("amanhã: fase", FASES[amanha.fase].nome, "com", amanha.pontos, "pontos");
```

```bash
node partida.js
```

```text saída
pontos: 20 | falta 14.5 s
  -> nova fase: Praia
salvo: {"versao":1,"fase":1,"pontos":58,"pegas":[],"tempo":18,"recorde":58}
amanhã: fase Praia com 58 pontos
```

## A cena copia o estado

```js cena.js
import * as THREE from "three";
import { Jogo, FASES } from "./estado.js";
import { cena, camera, renderer, aCadaQuadro } from "./palco.js";

const salvo = localStorage.getItem("jogo");
const jogo = new Jogo(salvo ? JSON.parse(salvo) : undefined);

const placar = document.createElement("output"); // leitores de tela anunciam as mudanças
placar.style.cssText = "position:fixed;top:12px;left:16px;color:white;font:20px sans-serif";
document.body.append(placar);

const moedas = new THREE.Group();
const ouro = new THREE.MeshStandardMaterial({ color: "gold", metalness: 0.4, roughness: 0.3 });
const disco = new THREE.CylinderGeometry(0.35, 0.35, 0.08, 40).rotateX(Math.PI / 2);
cena.add(moedas);
camera.position.set(0, 0, 7);

function montarFase() { // tudo aqui sai do estado
  const { cor, moedas: quantas } = FASES[jogo.fase];
  cena.background = new THREE.Color(cor);
  moedas.clear();
  for (let i = 0; i < quantas; i++) {
    const moeda = new THREE.Mesh(disco, ouro);
    moeda.position.setFromCylindricalCoords(1.8, (i / quantas) * Math.PI * 2, 0);
    moeda.position.set(moeda.position.x, moeda.position.z, 0);
    moeda.userData.numero = i;
    moeda.visible = !jogo.pegas.includes(i);
    moedas.add(moeda);
  }
}
function guardar() { localStorage.setItem("jogo", jogo.salvar()); }
jogo.addEventListener("mudou", () => { guardar(); for (const m of moedas.children) m.visible = !jogo.pegas.includes(m.userData.numero); });
jogo.addEventListener("fase", () => { guardar(); montarFase(); });
montarFase();

const raio = new THREE.Raycaster(), mouse = new THREE.Vector2();
renderer.domElement.addEventListener("click", (e) => {
  mouse.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
  raio.setFromCamera(mouse, camera);
  const acerto = raio.intersectObjects(moedas.children).find((a) => a.object.visible);
  if (acerto) jogo.pegar(acerto.object.userData.numero); // avisa a regra, e só
});
aCadaQuadro((segundos, delta) => {
  jogo.passarTempo(delta);
  for (const m of moedas.children) m.rotation.y = Math.sin(segundos * 2) * 0.7;
  placar.textContent = `${FASES[jogo.fase].nome} | ${jogo.pontos} pontos | ${Math.ceil(jogo.tempo)} s`;
});
```

Clique nas moedas. A última troca o cenário e o número de moedas. Recarregue a página no meio: a partida **continua**.

Siga o caminho do clique: ele não esconde a moeda nem soma ponto. Avisa o `jogo`, o `jogo` muda, e **a mudança** esconde a moeda.

**Um clique**

```fluxo
clique -> jogo.pegar(2) -> evento "mudou" -> esconder a moeda, placar, som, salvar
```

## Onde mostrar o placar

| Lugar | Quando |
| --- | --- |
| HTML por cima da tela | Quase sempre: nítido, acessível, com CSS |
| [CSS2DRenderer](/conceitos/css2drenderer) | Nome e vida presos a um personagem |
| Malha 3D | Painel dentro da nave, óculos de VR |

> [!nao] O jogo salvo quebra depois de uma atualização
>
> Você mudou o formato, e o texto antigo não tem o campo novo. Guarde um número de `versao` e converta ao ler. E leia dentro de um `try`: a pessoa pode ter mexido no texto ou bloqueado o armazenamento.

> [!atencao] Placar no navegador não é prova
>
> Tudo o que está no `localStorage` pode ser editado. Para um ranking público, quem soma os pontos é o servidor. É a mesma regra do [multijogador](/conceitos/multijogador-com-websocket).
