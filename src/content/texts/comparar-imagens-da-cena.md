> [!definicao]
>
> Alguns defeitos nenhum número acusa: a sombra sumiu, o metal ficou opaco, a cor mudou um tom. A **comparação de imagens** guarda uma foto que alguém aprovou, tira outra depois de cada mudança e conta os pixels diferentes. Se passar de um limite, o teste para e mostra **onde**.

> [!analogia] O jogo dos sete erros
>
> Dois desenhos quase iguais, lado a lado. O olho passeia, e demora a notar que falta um botão na camisa. Se alguém pusesse uma folha sobre a outra contra a luz, os sete erros saltariam **de uma vez**. O programa faz isso, e não se cansa no trigésimo desenho.

```animacao
jogo-dos-sete-erros-threejs
```

## Uma cena que se deixa fotografar

Duas fotos da mesma cena precisam sair iguais. Tempo e sorteio são os dois inimigos:

```js cena.js
import * as THREE from "three";
import { cena, camera } from "./palco.js";

const opcoes = new URLSearchParams(location.search);
THREE.MathUtils.seededRandom(7); // o sorteio começa sempre do mesmo ponto
const sorteio = () => THREE.MathUtils.seededRandom();

const cores = ["tomato", "gold", "skyblue", "seagreen"];
for (let i = 0; i < 24; i++) {
  const bola = new THREE.Mesh(
    new THREE.SphereGeometry(0.2 + sorteio() * 0.25, 32, 16),
    new THREE.MeshStandardMaterial({ color: cores[i % 4], roughness: 0.35 }),
  );
  bola.position.set((sorteio() - 0.5) * 5, (sorteio() - 0.5) * 2.6, (sorteio() - 0.5) * 2);
  if (i === 8 && opcoes.has("descuido")) bola.scale.setScalar(0.92); // alguém mexeu sem querer
  if (i === 14 && opcoes.has("descuido")) bola.position.y += 0.12;
  cena.add(bola);
}
camera.position.set(0, 0, 6);
```

O `seededRandom` devolve sempre a mesma sequência, a partir da **semente**. Para o tempo, a cena de teste não usa o relógio: ela recebe um instante fixo, como "dois segundos", e desenha aquele quadro.

## Fotografar e comparar

O **pixelmatch** é uma biblioteca pequena que compara duas imagens do mesmo tamanho:

```js comparar.mjs
import fs from "node:fs";
import { PNG } from "pngjs";
import pixelmatch from "pixelmatch";

const [, , antes, depois] = process.argv;
const a = PNG.sync.read(fs.readFileSync(antes));
const b = PNG.sync.read(fs.readFileSync(depois));
if (a.width !== b.width || a.height !== b.height) throw new Error("tamanhos diferentes");

const mapa = new PNG({ width: a.width, height: a.height });
const diferentes = pixelmatch(a.data, b.data, mapa.data, a.width, a.height, { threshold: 0.1 });
const parte = (diferentes / (a.width * a.height)) * 100;
fs.writeFileSync("diferenca.png", PNG.sync.write(mapa));

const passou = parte < 0.1;
console.log(`${depois}: ${diferentes} pixels diferentes (${parte.toFixed(2)}%) ${passou ? "ok" : "FALHOU, veja diferenca.png"}`);
process.exitCode = passou ? 0 : 1;
```

Primeiro, a mesma cena fotografada duas vezes. Depois, a cena com dois descuidos:

```bash
node comparar.mjs referencia.png repetida.png
node comparar.mjs referencia.png agora.png
```

```text saída
repetida.png: 0 pixels diferentes (0.00%) ok
agora.png: 1954 pixels diferentes (0.76%) FALHOU, veja diferenca.png
```

A `diferenca.png` traz a cena apagada, com os pontos mudados em vermelho. Uma bola subiu doze centímetros, e outra encolheu um pouco. A olho nu, em vinte e quatro bolas, a segunda passaria.

O método tem um limite. No mesmo teste, tirar só o **brilho** de uma bola mudou 103 pixels, 0,04% da foto, e foi aprovado. Se o acabamento importa, faça uma foto de perto dele.

## As duas folgas

| Ajuste | O que perdoa |
| --- | --- |
| `threshold: 0.1` | Quanto **um** pixel pode mudar de cor |
| `parte < 0.1` | Quantos pixels podem mudar **no total** |

Com zero nos dois, o teste falha em toda máquina diferente da sua: cada placa arredonda a borda das formas de um jeito. Frouxo demais, ele aprova tudo. Comece com estes valores, e aperte aos poucos.

O mais seguro é tirar as fotos **sempre no mesmo lugar**, em geral no servidor de testes, com desenho pelo processador. Referência feita no notebook de alguém não serve para comparar com a de lá.

## O que travar

| Fonte de diferença | Como travar |
| --- | --- |
| Relógio | Desenhar um instante escolhido |
| `Math.random` | `MathUtils.seededRandom` com semente fixa |
| Tamanho e nitidez | Janela fixa, `setPixelRatio(1)` |
| Modelo que ainda não chegou | Esperar o aviso de pronto |
| Câmera com amortecimento | `enableDamping = false` |
| Data e textos que mudam | Valor de exemplo |

O Playwright traz a comparação pronta, com o `toHaveScreenshot()`, que usa o mesmo pixelmatch por dentro. O exemplo acima mostra o que ele faz.

```ramos
Vale uma foto de referência?
Vitrine com cinco produtos -> sim, uma por produto
Trocar de versão do Three.js -> sim, é o melhor uso
Cena que muda toda semana -> poucas, só das partes estáveis
Jogo com física e sorteio -> só de telas paradas
```

> [!nao] O teste falha, alguém atualiza a referência, e segue
>
> Virou um hábito sem olhar, e o teste não serve mais. Exija que a troca de uma foto passe pela revisão de **outra pessoa**, com a imagem da diferença ao lado.

> [!atencao] Poucas e boas
>
> Dez fotos escolhidas, das telas que dão dinheiro, valem mais que duzentas que ninguém abre. Quando uma falha à toa duas vezes, trave a causa ou apague a foto.
