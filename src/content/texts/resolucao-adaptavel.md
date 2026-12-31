> [!definicao]
>
> **Resolução adaptável** é deixar o programa mudar o `pixelRatio` sozinho. Ele mede quanto os quadros estão demorando. Passou do prazo, desenha com menos pixels. Sobrou tempo, tenta mais. O custo de pintar cai com o **quadrado** da razão, e por isso funciona tão bem.

> [!analogia] O câmbio automático
>
> O motorista não pensa na marcha. Veio a subida, o motor sofre, e o câmbio **reduz**. Passou a subida, ele espera um pouco e volta. Se trocasse a cada tremida do motor, o carro andaria aos soluços. O segredo está na espera.

```animacao
cambio-automatico-threejs
```

## O câmbio

```js cambio.js
export class Cambio {
  constructor({ razoes = [0.75, 1, 1.25, 1.5, 2], alvo = 16.7, comeco = 2 } = {}) {
    Object.assign(this, { razoes, alvo, marcha: comeco, tempos: [], calma: 0 });
  }
  get razao() { return this.razoes[this.marcha]; }

  medir(ms) { // devolve true quando a marcha muda
    this.tempos.push(ms);
    if (this.tempos.length < 30) return false;
    const mediana = this.tempos.sort((a, b) => a - b)[15]; // ignora um tranco solto
    this.tempos = [];
    if (mediana > this.alvo * 1.15 && this.marcha > 0) { this.marcha--; this.calma = 0; return true; }
    const sobra = mediana < this.alvo * 1.05;
    this.calma = sobra ? this.calma + 1 : 0;
    if (this.calma >= 6 && this.marcha < this.razoes.length - 1) { this.marcha++; this.calma = 0; return true; }
    return false;
  }
}
```

Dois cuidados estão aí. **Descer** exige uma medição ruim, e **subir** exige seis boas seguidas. E entre 5% e 15% acima do alvo existe uma faixa em que nada acontece: a **zona morta**.

## Testar sem navegador

Um aparelho de mentira: 5 ms fixos, mais um tanto por pixel. No meio, o celular esquenta e fica mais lento:

```js simular.js
import { Cambio } from "./cambio.js";

const cambio = new Cambio();
let quente = 1;
for (let quadro = 0; quadro < 1200; quadro++) {
  if (quadro === 600) { quente = 1.6; console.log("--- esquentou ---"); }
  const trabalho = (5 + 7 * cambio.razao ** 2) * quente;
  const antes = cambio.razao;
  if (cambio.medir(Math.max(16.7, trabalho))) { // a tela não mostra menos que 16,7
    console.log(`quadro ${String(quadro + 1).padStart(4)}: ${antes} -> ${cambio.razao}`);
  }
}
console.log("terminou em", cambio.razao);
```

```bash
node simular.js
```

```text saída
quadro  180: 1.25 -> 1.5
quadro  210: 1.5 -> 1.25
quadro  390: 1.25 -> 1.5
quadro  420: 1.5 -> 1.25
quadro  600: 1.25 -> 1.5
--- esquentou ---
quadro  630: 1.5 -> 1.25
quadro  660: 1.25 -> 1
terminou em 1
```

Ele sobe quando sobra, volta quando exagera e, no calor, acha uma marcha menor. As tentativas de subir que voltam atrás são o preço de não saber de antemão. Aumentar o `6` as deixa mais raras.

## Na cena

```js cena.js
import * as THREE from "three";
import { Cambio } from "./cambio.js";
import { cena, renderer, aCadaQuadro } from "./palco.js";

const no = new THREE.Mesh(new THREE.TorusKnotGeometry(1, 0.32, 200, 32), new THREE.MeshPhysicalMaterial({ color: "orange", clearcoat: 1 }));
cena.add(no);

const cambio = new Cambio({ razoes: [0.5, 0.75, 1, 1.5, 2], comeco: Math.min(devicePixelRatio, 2) >= 2 ? 3 : 2 });
renderer.setPixelRatio(cambio.razao);
const letreiro = document.createElement("div");
letreiro.style.cssText = "position:fixed; top:12px; left:12px; color:white; font:16px monospace";
document.body.append(letreiro);

let antes = performance.now();
aCadaQuadro((segundos) => {
  no.rotation.y = segundos;
  const agora = performance.now();
  const passou = agora - antes;
  antes = agora;
  if (passou < 250 && cambio.medir(passou)) renderer.setPixelRatio(cambio.razao); // 250: a aba estava parada
  letreiro.textContent = `razão ${cambio.razao}`;
});
```

Um nó laranja e, no canto, a razão em uso. A filtragem de `250` evita que uma troca de aba, com um quadro de vários segundos, derrube a qualidade à toa.

## O que mais dá para ajustar

A resolução é a primeira marcha, porque ninguém precisa recarregar nada. Se nem a menor bastar, desça outros degraus, do menos ao mais visível:

| Degrau | Ação |
| --- | --- |
| 1 | `pixelRatio` |
| 2 | Resolução dos efeitos pela metade |
| 3 | Desligar bloom e oclusão |
| 4 | Sombra: atualizar a cada dois quadros, ou desligar |
| 5 | Menos partículas |

Trocar materiais no meio do uso [recompila shaders](/conceitos/compilar-shaders-antes) e dá um tranco, bem na hora em que a cena já está lenta. Prefira o que muda por **valor**.

## Durante o movimento

Outra ideia, que combina com esta: menos pixels **enquanto** a câmera se move, e nitidez total ao parar. O olho não vê detalhe em movimento.

```js trecho
controles.addEventListener("start", () => renderer.setPixelRatio(1));
controles.addEventListener("end", () => renderer.setPixelRatio(Math.min(devicePixelRatio, 2)));
```

Com `EffectComposer`, chame também `compositor.setPixelRatio`. No WebGPU, há o [upscaling](/conceitos/upscaling-no-threejs), que disfarça bem melhor a imagem menor.

> [!nao] A resolução cai até o mínimo e a cena segue lenta
>
> O gargalo não são os pixels. O programa desceu todas as marchas em vão, e o visitante ficou com uma imagem ruim **e** lenta. Se depois de duas descidas o tempo não mudou, volte à marcha inicial e procure em outro lugar.

> [!atencao] Guarde a marcha
>
> Ao sair, salve a razão final em `localStorage`. Na próxima visita, comece por ela. O primeiro minuto, que é quando a pessoa decide se fica, já começa certo.
