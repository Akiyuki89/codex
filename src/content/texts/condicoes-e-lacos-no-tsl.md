> [!definicao]
>
> Quando a conta precisa de **passos**, e não só de uma fórmula, você a coloca em uma **`Fn`**. Dentro dela valem o **`If`**, o **`Loop`** e variáveis criadas com **`toVar()`**. A inicial maiúscula importa: são funções da TSL, e não palavras do JavaScript.

> [!analogia] A carta com instruções
>
> Você escreve uma carta para o vizinho regar as plantas. "Se chover, não regue" está **na carta**: ele decide lá, a cada dia. Já o "se eu tiver tempo, conto da samambaia" você decidiu **ao escrever**. A carta chegou com ou sem a samambaia, e o vizinho nem sabe que houve dúvida.

```animacao
carta-com-instrucoes-threejs
```

## Um desenho que pede as três coisas

O conjunto de Mandelbrot repete uma conta em cada pixel, até o número escapar. É laço, condição e variável no mesmo lugar:

```js cena.js
import * as THREE from "three/webgpu";
import { Break, Fn, If, Loop, cos, float, uniform, uv, vec2, vec3 } from "three/tsl";
import { cena, camera, aCadaQuadro } from "./palco-gpu.js";

const zoom = uniform(1);

const pintar = Fn(() => {
  console.log("montando a função"); // JavaScript: roda ao montar, e não por pixel
  const c = uv().sub(0.5).mul(vec2(3.6, 2.4)).div(zoom).add(vec2(-0.7436, 0.1318));
  const z = vec2(0).toVar();        // toVar: vai mudar
  const passos = float(0).toVar();

  Loop(120, () => {
    z.assign(vec2(z.x.mul(z.x).sub(z.y.mul(z.y)), z.x.mul(z.y).mul(2)).add(c));
    If(z.dot(z).greaterThan(16), () => { Break(); }); // escapou
    passos.addAssign(1);
  });

  const cor = vec3(0).toVar();
  If(passos.lessThan(120), () => {
    cor.assign(cos(vec3(0.0, 0.6, 1.2).add(passos.mul(0.15))).mul(0.5).add(0.5));
  });
  return cor;
});

const material = new THREE.MeshBasicNodeMaterial();
material.colorNode = pintar();
cena.add(new THREE.Mesh(new THREE.PlaneGeometry(6, 4), material));
camera.position.set(0, 0, 4);

aCadaQuadro((segundos) => { zoom.value = 1.5 ** (segundos % 16); });
```

O console do navegador:

```text console
montando a função
```

A imagem mergulha em uma borda cheia de espirais coloridas. O aviso saiu **uma vez**, e a imagem tem centenas de milhares de pixels. O corpo da `Fn` roda no JavaScript para montar o programa. Quem roda por pixel é o que ela montou.

## `if` e `If`

```js dois.js
import { Fn, If, float, uniform, vec3 } from "three/tsl";

const calor = uniform(0.5);
function criar(comBrilho) {
  return Fn(() => {
    const cor = vec3(0.2).toVar();
    if (comBrilho) cor.addAssign(0.3);                         // decidido agora
    If(calor.greaterThan(0.8), () => { cor.x.assign(1); });    // decidido na placa
    return cor;
  });
}
console.log("duas cartas:", criar(true) !== criar(false));
console.log("um nó dentro de if:", float(0) ? "sempre entra" : "nunca entra");
```

```bash
node dois.js
```

```text saída
duas cartas: true
um nó dentro de if: sempre entra
```

A última linha é a armadilha: um nó é um **objeto**, e todo objeto conta como verdadeiro. `if (calor)` entra sempre, sem erro algum.

| | `if` | `If` |
| --- | --- | --- |
| Quem decide | O JavaScript | A placa |
| Quando | Ao montar o shader | Em cada pixel, em todo quadro |
| Serve para | Ligar e desligar partes do efeito | Depender do lugar, da cor, da hora |
| O lado não escolhido | Não entra no shader | Fica lá, esperando |

O `If` aceita continuação: `If(...).ElseIf(...).Else(...)`.

## Sem desvio, quando dá

Para escolher entre dois valores, há atalhos mais curtos:

| Quero | Use |
| --- | --- |
| Um valor ou outro | `select(condicao, a, b)` |
| Zero ou um, com corte seco | `step(limite, x)` |
| Zero a um, com borda macia | `smoothstep(inicio, fim, x)` |
| Prender entre dois valores | `x.clamp(0, 1)` |

## Funções com entrada

A `Fn` recebe os valores em uma **lista**, entre colchetes:

```js trecho
import { Fn, float, length, smoothstep, uv, vec2 } from "three/tsl";

const disco = Fn(([lugar, centro, raio]) => {
  return smoothstep(raio, raio.sub(0.02), length(lugar.sub(centro)));
});
const olhos = disco(uv(), vec2(0.35, 0.6), float(0.08)).add(disco(uv(), vec2(0.65, 0.6), float(0.08)));
```

Sem `Fn`, uma função comum do JavaScript também serve: ela devolve nós, e o resultado é copiado no lugar da chamada. Use `Fn` quando houver `If`, `Loop`, `toVar` ou `assign`.

> [!nao] "l-value required" no console
>
> Você tentou mudar um ingrediente que vem pronto, como `uv()`. Ele é só de leitura. Faça uma cópia com `const lugar = uv().toVar()` e mude a cópia. E o `If` precisa estar **dentro** de uma `Fn`: solto no arquivo, dá "Cannot read properties of null (reading 'If')".

> [!atencao] O laço tem o preço do pior caso
>
> A placa trabalha em grupos de pixels vizinhos. Se um deles precisa de 120 voltas, os outros do grupo **esperam**. Diminua o limite até o desenho começar a estragar, e fique um pouco acima.
