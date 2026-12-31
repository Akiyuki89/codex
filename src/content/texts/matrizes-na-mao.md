> [!definicao]
>
> A cada quadro, o Three.js transforma `position`, `rotation` e `scale` em **matrizes**. Fazer isso **na mão** é pedir a conta antes da hora, ou dispensá-la em objetos parados.

> [!analogia] O censo da cidade
>
> Todo dia, um funcionário bate em **todas** as portas: "mudou alguém?". Em um bairro que cresce, faz sentido. No **cemitério**, dá para dispensar a visita. E, se você precisa do número agora, não espere a ronda: ligue e pergunte.

```animacao
censo-da-cidade-threejs
```

## O padrão funciona

Você muda `position`, e `renderer.render` cuida do resto. Em 99% das cenas, este artigo não é necessário. Ele serve para três casos.

## Caso 1: preciso do valor antes de desenhar

```js antes.js
import * as THREE from "three";

const carro = new THREE.Group();
const roda = new THREE.Object3D();
roda.position.x = 1;
carro.add(roda);
carro.position.x = 10;

const ler = () => new THREE.Vector3().setFromMatrixPosition(roda.matrixWorld).x;
console.log("logo depois de mover:", ler());

carro.updateMatrixWorld();
console.log("depois de atualizar:", ler());
```

```bash
node antes.js
```

```text saída
logo depois de mover: 0
depois de atualizar: 11
```

| Método | Atualiza |
| --- | --- |
| `o.updateMatrix()` | Só a matriz local de `o` |
| `o.updateMatrixWorld()` | `o` e todos os **filhos** |
| `o.updateWorldMatrix(true, false)` | Os **pais** e `o` |

`getWorldPosition`, `lookAt` e `attach` já chamam a atualização sozinhos. `localToWorld` e `Raycaster` usam a matriz do mundo, e aqui o descuido aparece.

## Caso 2: milhares de objetos parados

Uma cidade tem 20 mil prédios. Nenhum anda. Mesmo assim, o Three.js refaz a conta de todos, 60 vezes por segundo. Dispense:

```js parados.js
import * as THREE from "three";

function cidade({ prediosParados, cenaParada }) {
  const cena = new THREE.Scene();
  for (let i = 0; i < 20_000; i++) {
    const predio = new THREE.Object3D();
    predio.position.set(i % 100, 0, Math.floor(i / 100));
    if (prediosParados) {
      predio.updateMatrix(); // uma vez, com a posição certa
      predio.matrixAutoUpdate = false; // e nunca mais
    }
    cena.add(predio);
  }
  cena.updateMatrixWorld();
  if (cenaParada) cena.matrixAutoUpdate = false;
  return cena;
}

function medir(opcoes) {
  const cena = cidade(opcoes);
  const tempos = [];
  for (let quadro = 0; quadro < 200; quadro++) {
    const inicio = performance.now();
    cena.updateMatrixWorld();
    tempos.push(performance.now() - inicio);
  }
  return tempos.sort((a, b) => a - b)[100].toFixed(2) + " ms";
}

const casos = {
  "tudo automático": {},
  "só os prédios parados": { prediosParados: true },
  "a cena também": { prediosParados: true, cenaParada: true },
};
for (const opcoes of Object.values(casos)) medir(opcoes); // aquecimento
for (const [nome, opcoes] of Object.entries(casos)) console.log(nome, medir(opcoes));
```

```bash
node parados.js
```

```text saída
tudo automático 0.92 ms
só os prédios parados 0.68 ms
a cena também 0.22 ms
```

O número muda de um computador para outro, mas a ordem não. Parar os prédios já corta uma parte da conta. O corte grande vem ao parar **também a cena**: enquanto ela refaz a própria matriz, avisa que mudou, e todos os filhos refazem a deles, por precaução. O mesmo vale para um grupo no meio do caminho.

Se você mover um prédio depois, chame `predio.updateMatrix()`. Sem isso, a mudança em `position` é ignorada, sem nenhum aviso.

Antes de fazer isso, considere [juntar as geometrias](/conceitos/juntar-geometrias). Vinte mil prédios em uma malha só são **uma** matriz e um pedido de desenho.

## Caso 3: a matriz vem pronta de fora

Motores de física, realidade aumentada e captura de movimento entregam matrizes prontas. Escreva direto e desligue o automático:

```js pronta.js
import * as THREE from "three";

const caixa = new THREE.Object3D();
caixa.matrixAutoUpdate = false;

const daFisica = new THREE.Matrix4().makeTranslation(7, 0, 0);
caixa.matrix.copy(daFisica);
caixa.matrixWorldNeedsUpdate = true;
caixa.updateMatrixWorld();

console.log("no mundo:", caixa.matrixWorld.elements[12], "| position.x:", caixa.position.x);
```

```bash
node pronta.js
```

```text saída
no mundo: 7 | position.x: 0
```

`matrixWorldNeedsUpdate = true` avisa que a matriz local mudou. Sem a marca, o Three.js acha que está tudo igual e não atualiza a do mundo.

Repare que `position` continua zero. Quem lê `position` depois é enganado. Se você precisar dos dois, use `matriz.decompose(caixa.position, caixa.quaternion, caixa.scale)` e deixe o automático ligado.

> [!nao] Desligar para todos com `Object3D.DEFAULT_MATRIX_AUTO_UPDATE`
>
> Esse ajuste geral está obsoleto desde a r188. A orientação é mudar `matrixAutoUpdate` em cada objeto que precisa.

> [!atencao] Meça antes
>
> A economia só aparece com milhares de objetos. Em uma cena de cem, você troca um ganho que ninguém percebe por um defeito difícil de achar: "mudei a posição, e nada acontece".
