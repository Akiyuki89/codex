> [!definicao]
>
> O **WebGPU** é a interface nova entre a página e a placa de vídeo. Faz o que o **WebGL** faz, com dois ganhos: gasta menos processador para dar cada ordem, e permite usar a placa para **qualquer conta**, e não apenas para pintar pixels.

> [!analogia] A lista de compras
>
> Do jeito antigo, você liga para o mercado a cada item: "um leite". Eles anotam, conferem, desligam. "Um pão". De novo. Do jeito novo, você escreve a **lista inteira**, alguém confere uma vez, e ela segue de uma só vez. O leite é o mesmo. O que some são as ligações.

```animacao
lista-de-compras-threejs
```

## Quem está do outro lado

No console do navegador, ou em um arquivo da página, dá para perguntar qual placa responde:

```js placa.js
if (!navigator.gpu) {
  console.log("este navegador não oferece WebGPU nesta página");
} else {
  const adaptador = await navigator.gpu.requestAdapter();
  if (!adaptador) console.log("tem WebGPU, mas nenhuma placa serve");
  else console.log("fabricante:", adaptador.info.vendor, "| arquitetura:", adaptador.info.architecture);
}
```

No console:

```text console
fabricante: google | arquitetura: swiftshader
```

São **três** respostas possíveis, e o seu programa precisa aguentar todas. A saída veio de um navegador de testes sem placa: `swiftshader` é uma placa imitada pelo processador. No seu computador aparece o fabricante de verdade.

O `navigator.gpu` só existe em página **segura**: `https://` ou `localhost`.

## O que o WebGL não faz

Sessenta mil dados jogados de uma vez, na placa. Cada jogada soma 1 na casa da face que saiu:

```js dados.js
import { Fn, atomicAdd, hash, instancedArray, instanceIndex } from "three/tsl";
import { WebGPURenderer } from "three/webgpu";

const renderer = new WebGPURenderer();
await renderer.init();

const casas = instancedArray(6, "uint").toAtomic(); // seis contadores, na placa
const jogar = Fn(() => {
  const face = hash(instanceIndex).mul(6).toUint(); // de 0 a 5
  atomicAdd(casas.element(face), 1);
})().compute(60000);

renderer.compute(jogar);
const contagem = new Uint32Array(await renderer.getArrayBufferAsync(casas.value));
contagem.forEach((vezes, face) => console.log(`face ${face + 1}: ${vezes}`));
```

O console conta as jogadas:

```text console
face 1: 10034
face 2: 10029
face 3: 10060
face 4: 9792
face 5: 10001
face 6: 10084
```

Nada foi desenhado. A placa só contou. As palavras novas, como `Fn` e `instancedArray`, são da **TSL**, a linguagem de shaders do Three.js, assunto dos próximos artigos.

## Lado a lado

| | WebGL 2 | WebGPU |
| --- | --- | --- |
| Conferência das ordens | A cada desenho | Uma vez, ao preparar |
| Contas sem desenho | Truques com textura | Compute shaders |
| Linguagem da placa | GLSL | WGSL |
| Erros | Um código, sem explicação | Mensagem com o lugar |
| Classe no Three.js | `WebGLRenderer` | `WebGPURenderer` |
| Idade nos navegadores | 2017 | 2023 |

## Quem já tem, em dezembro de 2026

| Navegador | Situação |
| --- | --- |
| Chrome e Edge | Windows, macOS e ChromeOS desde a versão 113; Android 12 desde a 121 |
| Chrome no Linux | Em parte das placas, desde a versão 144 |
| Safari | Desde a versão 26, no macOS, iPhone, iPad e Vision Pro |
| Firefox | Windows desde a 141, macOS desde a 145; Linux e Android ainda em teste |

O site caniuse soma perto de **87%** das pessoas com suporte completo. Os outros existem, e o Three.js tem um [plano para eles](/conceitos/navegador-sem-webgpu).

## Fica mais rápido?

```ramos
O que está lento no meu site?
Muitos objetos diferentes, processador no limite -> o WebGPU tende a ajudar
Partículas, tecido, simulação -> ajuda muito, com compute shaders
Pixels demais, efeitos pesados -> quase igual: a placa é a mesma
Modelo de 40 MB que demora a baixar -> não muda nada
```

A placa é a mesma. O que muda é o custo de **falar com ela** e o que se pode pedir. Uma cena com vinte objetos roda igual nos dois.

> [!nao] Troquei e ficou mais lento
>
> Acontece em cenas pequenas: o renderizador novo é um arquivo maior e monta os shaders de outro jeito. Meça antes e depois, no aparelho mais fraco que você atende.

> [!atencao] Não precisa correr
>
> O `WebGLRenderer` continua mantido, e quase todo exemplo da internet usa ele. Comece um projeto em WebGPU se vai precisar de compute, de muitos objetos ou de TSL. Para uma vitrine com um produto, os dois servem.
