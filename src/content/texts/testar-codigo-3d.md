> [!definicao]
>
> Um **teste automático** é um programa que usa o seu código e confere o resultado. No 3D, muita gente desiste antes de começar, porque "não dá para testar imagem". Mas quase tudo o que quebra é **conta**: posição, colisão, clique, tamanho do modelo. E o Three.js faz contas no Node, sem tela nenhuma.

> [!analogia] O alarme de incêndio
>
> Uma vez por mês, alguém aperta o botão de teste. Ninguém põe fogo na sala. Se o alarme apita, o fio, a pilha e a sirene estão bons. Se um dia ficar mudo, descobre-se **numa terça-feira calma**, e não na noite do incêndio.

```animacao
teste-do-alarme-threejs
```

## O que testar, e onde

| O que | Onde roda | Rapidez |
| --- | --- | --- |
| Regras: preço, vagas, pontos | Node | Milésimos |
| Contas da cena: posição, colisão, clique | Node, com o `three` | Milésimos |
| A página abre e nada grita no console | Navegador | Segundos |
| O desenho não mudou sem querer | Navegador, [comparando imagens](/conceitos/comparar-imagens-da-cena) | Segundos |
| Está bonito e gostoso de usar | Uma pessoa | Minutos |

Tenha muitos dos primeiros, e poucos dos últimos.

## Uma função da cena

Esta arruma produtos em uma prateleira, encostados e sem sobrar buraco:

```js arrumar.js
import * as THREE from "three";

export function arrumarEmFila(objetos, espaco = 0.1) {
  const caixa = new THREE.Box3();
  let x = 0;
  for (const objeto of objetos) {
    objeto.position.set(0, 0, 0);
    objeto.updateWorldMatrix(true, true);
    caixa.setFromObject(objeto);
    objeto.position.set(x - caixa.min.x, -caixa.min.y, 0); // encosta à esquerda, apoia no chão
    x += caixa.max.x - caixa.min.x + espaco;
  }
  return Math.max(0, x - espaco); // a largura total
}
```

## Os testes

O Node já vem com um executor de testes. Não precisa instalar nada:

```js arrumar.test.js
import test from "node:test";
import assert from "node:assert/strict";
import * as THREE from "three";
import { arrumarEmFila } from "./arrumar.js";

const caixa = (largura, altura) => new THREE.Mesh(new THREE.BoxGeometry(largura, altura, 1));
const quase = (recebido, esperado) => assert.ok(Math.abs(recebido - esperado) < 1e-6, `${recebido} não é ${esperado}`);

test("soma as larguras e os espaços", () => {
  quase(arrumarEmFila([caixa(1, 1), caixa(2, 1), caixa(3, 1)], 0.5), 7);
});

test("todos apoiados no chão, qualquer que seja a altura", () => {
  const objetos = [caixa(1, 1), caixa(1, 4)];
  arrumarEmFila(objetos);
  for (const objeto of objetos) quase(new THREE.Box3().setFromObject(objeto).min.y, 0);
});

test("um não entra no outro", () => {
  const objetos = [caixa(1, 1), caixa(2, 1)];
  arrumarEmFila(objetos);
  const [a, b] = objetos.map((objeto) => new THREE.Box3().setFromObject(objeto));
  assert.equal(a.intersectsBox(b), false);
});

test("o clique no meio da tela acerta o objeto da frente", () => {
  const camera = new THREE.PerspectiveCamera(50, 16 / 9, 0.1, 100);
  camera.position.z = 5;
  camera.updateMatrixWorld();
  const frente = caixa(1, 1);
  const tras = caixa(1, 1);
  frente.name = "frente";
  tras.position.z = -3;
  for (const objeto of [frente, tras]) objeto.updateMatrixWorld();

  const raio = new THREE.Raycaster();
  raio.setFromCamera(new THREE.Vector2(0, 0), camera);
  assert.equal(raio.intersectObjects([tras, frente])[0].object.name, "frente");
});

test("fila vazia não quebra", () => assert.equal(arrumarEmFila([]), 0));
```

```bash
node --test
```

```text saída
✔ soma as larguras e os espaços
✔ todos apoiados no chão, qualquer que seja a altura
✔ um não entra no outro
✔ o clique no meio da tela acerta o objeto da frente
✔ fila vazia não quebra
ℹ tests 5
ℹ pass 5
ℹ fail 0
```

O quarto teste merece atenção: um clique inteiro, com câmera e raio, sem navegador. O que muda no Node é que **ninguém desenha**, então ninguém atualiza as matrizes por você. Por isso o `updateMatrixWorld()` aparece escrito.

## Comparar com folga

Conta com vírgula quase nunca dá exato. `0.1 + 0.2` dá `0.30000000000000004`. O teste que exige igualdade falha sem haver erro nenhum. Escolha uma folga: um milionésimo para contas, meio centímetro para "encostou na parede".

Para giros, não compare os três ângulos: o mesmo giro pode ser escrito de vários modos. Compare a direção para onde o objeto aponta, ou use `quaternion.angleTo(outro) < 0.001`.

## O teste de fumaça

Alguns erros só existem no navegador: um shader com vírgula a mais, um arquivo que mudou de lugar. Um teste só, que abre a página e escuta o console, pega a maioria:

```js fumaca.mjs
import { createServer } from "vite";
import { chromium } from "playwright";

const servidor = await createServer({ server: { host: "127.0.0.1", port: 5199 }, logLevel: "error" });
await servidor.listen();
const navegador = await chromium.launch();
const pagina = await navegador.newPage();
const erros = [];
pagina.on("console", (m) => { if (m.type() === "error") erros.push(m.text()); });
pagina.on("pageerror", (e) => erros.push(e.message));
pagina.on("response", (r) => { if (r.status() >= 400) erros.push(`${r.status()} ${new URL(r.url()).pathname}`); });

await pagina.goto("http://127.0.0.1:5199/");
await pagina.waitForFunction(() => document.querySelector("canvas")?.dataset.pronto === "sim", null, { timeout: 15000 });
console.log(erros.length ? `FALHOU: ${erros.join(" | ")}` : "abriu, desenhou e o console ficou quieto");

await navegador.close();
await servidor.close();
process.exitCode = erros.length ? 1 : 0;
```

Rodando o arquivo:

```bash
node fumaca.mjs
```

```text saída
abriu, desenhou e o console ficou quieto
```

A página precisa **contar** quando terminou. Uma linha basta, depois do primeiro desenho completo:

```js no Vite
renderer.domElement.dataset.pronto = "sim";
```

Esperar "três segundos" no lugar disso falha em máquina lenta, e desperdiça tempo na rápida.

Em um servidor de testes sem placa de vídeo, o Chromium desenha pelo processador. É lento, e desenha certo. Serve para conferir, e não para medir velocidade.

> [!nao] "document is not defined" ao rodar o teste
>
> O arquivo testado cria um `WebGLRenderer`, uma textura ou um controle logo no topo. Mova a criação para dentro de uma função, e deixe as contas em um arquivo separado.

> [!atencao] Um teste para cada defeito
>
> Achou um erro? Antes de consertar, escreva o teste que **falha** por causa dele. Conserte até passar. Aquele defeito nunca mais volta calado.
