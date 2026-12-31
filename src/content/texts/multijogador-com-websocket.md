> [!definicao]
>
> Em um jogo **multijogador**, vários navegadores mostram o **mesmo mundo**. Um programa no meio, o **servidor**, guarda o estado verdadeiro. A conversa corre por **WebSocket**, uma ligação que fica aberta e deixa os dois lados falarem quando quiserem.

> [!analogia] O xadrez por telefone
>
> Duas pessoas, cada uma com o seu tabuleiro em casa. Você diz "cavalo para a casa tal". O **juiz**, na outra ponta, confere se pode, move no tabuleiro oficial e avisa os dois. Se o seu tabuleiro ficou diferente, vale o dele.

```animacao
xadrez-por-telefone-threejs
```

## O servidor

```bash
npm install ws
```

```js servidor.js
import { WebSocketServer } from "ws";

const LIMITE = 5, VELOCIDADE = 4, ENVIOS = 20; // por segundo
const jogadores = new Map(); // ligação -> estado
let proximo = 1;

const servidor = new WebSocketServer({ host: "127.0.0.1", port: 8123, maxPayload: 200 }); // recado grande é recusado
servidor.on("connection", (ligacao) => {
  const eu = { id: proximo++, x: 0, z: 0, querX: 0, querZ: 0 };
  jogadores.set(ligacao, eu);
  ligacao.send(JSON.stringify({ tipo: "bemVindo", id: eu.id }));

  ligacao.on("message", (texto) => {
    let recado;
    try { recado = JSON.parse(texto); } catch { return; } // lixo: ignora
    // só a intenção entra, e só -1, 0 ou 1
    eu.querX = Math.sign(Number(recado?.x)) || 0;
    eu.querZ = Math.sign(Number(recado?.z)) || 0;
  });
  ligacao.on("close", () => jogadores.delete(ligacao));
});

setInterval(() => {
  const passo = VELOCIDADE / ENVIOS;
  for (const j of jogadores.values()) {
    j.x = Math.max(-LIMITE, Math.min(LIMITE, j.x + j.querX * passo));
    j.z = Math.max(-LIMITE, Math.min(LIMITE, j.z + j.querZ * passo));
  }
  const mapa = JSON.stringify({ tipo: "mapa", jogadores: [...jogadores.values()].map(({ id, x, z }) => ({ id, x, z })) });
  for (const ligacao of jogadores.keys()) ligacao.send(mapa);
}, 1000 / ENVIOS);
```

Repare no que o navegador **não** pode mandar: o próprio lugar. Se pudesse, bastaria mandar `x: 9999` para vencer a corrida.

## Dois jogadores de mentira

Dá para testar sem tela, com dois clientes no terminal:

```js teste.js
import { WebSocket } from "ws";

const entrar = (nome, recado) => new Promise((pronto) => {
  const ligacao = new WebSocket("ws://127.0.0.1:8123");
  ligacao.on("open", () => ligacao.send(recado));
  let mapa;
  ligacao.on("message", (texto) => { const r = JSON.parse(texto); if (r.tipo === "mapa") mapa = r; });
  setTimeout(() => { ligacao.close(); pronto([nome, mapa]); }, 700);
});
const [ana, trapaceiro] = await Promise.all([
  entrar("Ana", JSON.stringify({ x: 1, z: 0 })),
  entrar("Trapaceiro", JSON.stringify({ x: 9999, z: 0 })), // tenta ir mais rápido
]);
for (const [nome, mapa] of [ana, trapaceiro]) {
  console.log(nome, "vê", mapa.jogadores.map((j) => `jogador ${j.id} em x = ${j.x.toFixed(1)}`).join(" e "));
}
```

```bash
node teste.js
```

```text saída
Ana vê jogador 1 em x = 2.8 e jogador 2 em x = 2.8
Trapaceiro vê jogador 1 em x = 2.8 e jogador 2 em x = 2.8
```

Os dois veem o **mesmo** mapa. E o 9999 não adiantou: virou 1, como o da Ana.

## No navegador

```js cena.js
import * as THREE from "three";
import { cena, camera, controles, aCadaQuadro } from "./palco.js";

const ligacao = new WebSocket("ws://127.0.0.1:8123"); // no ar, use wss://
const bonecos = new Map(); // id -> malha
let meu = null;

ligacao.addEventListener("message", ({ data }) => {
  const recado = JSON.parse(data);
  if (recado.tipo === "bemVindo") meu = recado.id;
  if (recado.tipo !== "mapa") return;
  const vivos = new Set();
  for (const { id, x, z } of recado.jogadores) {
    vivos.add(id);
    let boneco = bonecos.get(id);
    if (!boneco) { // alguém entrou
      boneco = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 0.6), new THREE.MeshStandardMaterial({ color: id === meu ? "gold" : "tomato" }));
      boneco.position.set(x, 0.6, z);
      boneco.userData.meta = new THREE.Vector3(x, 0.6, z);
      bonecos.set(id, boneco);
      cena.add(boneco);
    }
    boneco.userData.meta.set(x, 0.6, z); // só anota; quem anda é o laço
  }
  for (const [id, boneco] of bonecos) if (!vivos.has(id)) { cena.remove(boneco); bonecos.delete(id); }
});

const teclas = new Set();
const eixo = (menos, mais) => Number(teclas.has(mais)) - Number(teclas.has(menos));
let ultimo = "";
function contar() {
  const recado = JSON.stringify({ x: eixo("ArrowLeft", "ArrowRight"), z: eixo("ArrowUp", "ArrowDown") });
  if (recado !== ultimo && ligacao.readyState === WebSocket.OPEN) ligacao.send(ultimo = recado); // só quando muda
}
addEventListener("keydown", (e) => { teclas.add(e.code); contar(); });
addEventListener("keyup", (e) => { teclas.delete(e.code); contar(); });

aCadaQuadro((segundos, delta) => {
  for (const b of bonecos.values()) b.position.lerp(b.userData.meta, 1 - Math.exp(-12 * delta)); // desliza
});
cena.add(new THREE.GridHelper(10, 10, "gray", "dimgray"));
camera.position.set(0, 6, 8);
controles.target.set(0, 0, 0);
```

Abra a página em duas janelas: em cada uma, o seu boneco é o amarelo, e o da outra é vermelho.

## O deslizar

Vinte envios por segundo dão um boneco que **pula** de três em três quadros. O `lerp` transforma cada envio em uma **meta**, e o boneco vai até lá. A conta é a de [suavizar sem depender do fps](/conceitos/suavizar-sem-depender-do-fps).

**Uma tecla**

```fluxo
tecla -> recado ao servidor -> ele move -> mapa para todos -> cada tela desliza até a meta
```

## A demora

O recado vai e volta, e isso leva um tempo que varia com a distância. No **seu** boneco, a espera incomoda. A saída se chama **previsão**: mova-o na hora, na sua tela, com a mesma regra do servidor. Quando o mapa chega, corrija com suavidade o que ficou diferente.

É por isso que a regra deve ser um arquivo sem Three.js, usado dos dois lados.

> [!nao] Funciona no computador e falha no ar
>
> Uma página em `https` só pode abrir `wss://`, a versão com cadeado. E confira a **origem** da ligação no servidor, para que outros sites não usem o seu.

> [!atencao] Antes de escrever o seu
>
> Salas, reconexão, compactação e previsão dão meses de trabalho. O Colyseus é um servidor de jogos em Node que já traz isso. Escreva o seu para aprender, ou quando o jogo couber neste artigo.
