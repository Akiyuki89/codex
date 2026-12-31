> [!definicao]
>
> O **som 3D** é um som com lugar. O navegador calcula o volume e o lado a partir da distância entre a **fonte** e o **ouvido**. No Three.js, o ouvido costuma ir na câmera, e a fonte, em um objeto.

> [!analogia] O carrinho de sorvete
>
> A musiquinha começa **longe**, atrás das casas. Cresce, passa pela sua frente, vai para o **outro lado** e some na esquina. De olhos fechados, você sabe onde ele está. O alto-falante do carrinho tocou no mesmo volume o tempo todo.

```animacao
carrinho-de-sorvete-threejs
```

## Um som que passa

Este exemplo cria o próprio som, sem arquivo nenhum:

```js cena.js
import * as THREE from "three";
import { cena, camera, aCadaQuadro } from "./palco.js";

const carrinho = new THREE.Mesh(
  new THREE.BoxGeometry(0.8, 0.8, 1.2),
  new THREE.MeshStandardMaterial({ color: "lightpink" }),
);
cena.add(carrinho, new THREE.GridHelper(20, 20, "gray", "dimgray"));

const botao = document.createElement("button");
botao.textContent = "Ligar o som";
botao.style.cssText = "position:fixed;top:16px;left:16px;font-size:1rem;padding:8px 16px";
document.body.append(botao);

let som;
botao.addEventListener("click", () => {
  if (!som) {
    const ouvido = new THREE.AudioListener(); // nasce depois do clique
    camera.add(ouvido);
    som = new THREE.PositionalAudio(ouvido);
    const apito = ouvido.context.createOscillator(); // um tom contínuo
    apito.type = "triangle";
    apito.frequency.value = 440;
    apito.start();
    som.setNodeSource(apito);
    som.setRefDistance(1.5);
    som.setVolume(0.4);
    carrinho.add(som); // o som mora no carrinho
  } else {
    const mudo = som.listener.getMasterVolume() > 0;
    som.listener.setMasterVolume(mudo ? 0 : 1);
  }
  botao.textContent = som.listener.getMasterVolume() > 0 ? "Silenciar" : "Ligar o som";
});

aCadaQuadro((segundos) => {
  carrinho.position.set(Math.sin(segundos * 0.6) * 4, 0.4, 0);
});
```

Com fones, o tom vai de um ouvido ao outro enquanto o carrinho rosa atravessa a tela.

## Com um arquivo

```js trecho
const ouvido = new THREE.AudioListener();
camera.add(ouvido);
const sino = new THREE.PositionalAudio(ouvido);
sino.setBuffer(await new THREE.AudioLoader().loadAsync("/sino.wav"));
sino.setLoop(true);
cubo.add(sino);
renderer.domElement.addEventListener("click", () => sino.play());
```

Um `AudioBuffer` carregado pode servir a várias fontes. Dez tochas usam o mesmo arquivo, cada uma com o seu `PositionalAudio`.

## Quanto cai com a distância

O modelo padrão divide pela distância, a partir da `refDistance`:

```js volume.js
const volume = (d, ref, queda = 1) => ref / (ref + queda * (Math.max(d, ref) - ref));
for (const ref of [1, 5]) {
  console.log(`refDistance ${ref}:`, [1, 2, 5, 10, 20].map((d) => `${d} m = ${(volume(d, ref) * 100).toFixed(0)}%`).join(" | "));
}
```

```bash
node volume.js
```

```text saída
refDistance 1: 1 m = 100% | 2 m = 50% | 5 m = 20% | 10 m = 10% | 20 m = 5%
refDistance 5: 1 m = 100% | 2 m = 100% | 5 m = 100% | 10 m = 50% | 20 m = 25%
```

Aumente a `refDistance` para algo que deve ser ouvido longe, como um trovão. Deixe pequena para um relógio de parede. O `setRolloffFactor` acelera ou freia a queda.

| Tipo | Classe | Exemplo |
| --- | --- | --- |
| Tem lugar | `PositionalAudio` | Fogueira, passos, motor |
| Está em toda parte | `Audio` | Música, narração, clique de botão |

## O navegador e o silêncio

Nenhum navegador deixa uma página tocar som sozinha. O contexto de áudio nasce **suspenso**, e só anda depois de um gesto da pessoa. Se você criou o ouvido antes, acorde-o no clique com `ouvido.context.resume()`.

Aproveite o clique de "Entrar" ou "Começar". E deixe um botão de silêncio à vista: muita gente abre o site no ônibus.

## Som para um lado

Uma caixa de som não toca para trás. O cone diz o ângulo cheio, o ângulo em que vai caindo e o que sobra fora dele:

```js trecho
const ouvido = new THREE.AudioListener();
const caixaDeSom = new THREE.PositionalAudio(ouvido);
caixaDeSom.setDirectionalCone(90, 200, 0.1); // graus, graus, volume atrás
```

> [!nao] O som está sempre igual, perto ou longe
>
> Você usou `Audio` no lugar de `PositionalAudio`, ou esqueceu de pôr o som **dentro do objeto**. Um som solto fica no centro da cena. Confira também se o arquivo é mono: um estéreo já vem com os lados prontos.

> [!atencao] Nunca só pelo som
>
> Quem está com o volume desligado, ou não ouve, perde o aviso. Todo som importante pede um par na tela: um ícone, uma legenda, uma luz que pisca devagar.
