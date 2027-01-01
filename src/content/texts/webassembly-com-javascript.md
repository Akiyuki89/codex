> [!definicao]
>
> **WebAssembly** (Wasm) é um formato de programa que os navegadores entendem **além** do JavaScript. Você raramente o escreve à mão: escreve em Rust, C++ ou Go, e um compilador gera o arquivo `.wasm`.

> [!analogia] A máquina importada
>
> A sua cozinha faz quase tudo. Para moer cem quilos de gelo, você traz uma **máquina industrial** de fora. Ela é rápida e só faz aquilo. Não atende clientes nem decora a vitrine: **você** põe o gelo, aperta o botão e recolhe.

```animacao
maquina-importada-js
```

## Um módulo minúsculo

Este módulo só soma dois números. Em texto, a linguagem do Wasm é assim:

```text soma.wat
(module
  (func (export "somar") (param i32 i32) (result i32)
    local.get 0
    local.get 1
    i32.add))
```

Compilado, são 41 bytes. Como é pequeno, dá para escrevê-los direto e chamar:

```js somar.js
const bytes = Uint8Array.fromHex(
  '0061736d01000000' + // "sou um wasm, versão 1"
    '0107016002' + '7f7f017f' + // um tipo: (i32, i32) → i32
    '03020100' + // uma função desse tipo
    '0709' + '0105' + '736f6d6172' + '0000' + // exportada com o nome "somar"
    '0a09010700200020016a0b', // o corpo: pega os dois e soma
)

const { instance } = await WebAssembly.instantiate(bytes)
console.log(instance.exports.somar(8, 9))
console.log(instance.exports.somar(2_147_483_647, 1))
```

```text saída
17
-2147483648
```

A segunda conta **deu a volta**: os números ali são inteiros de 32 bits, como em C, e não os do JavaScript.

## Na página

```js
const { instance } = await WebAssembly.instantiateStreaming(fetch('/soma.wasm'))
```

Ele compila **enquanto baixa**. O servidor precisa responder com o tipo `application/wasm`.

Com Rust, a ferramenta `wasm-pack` gera o `.wasm` e um arquivo `.js` que cuida de textos e objetos, que o Wasm puro não conhece. Você só importa as funções.

## Quando compensa

| Bom | Não ajuda |
| --- | --- |
| Editar vídeo, imagem e áudio | Mostrar uma lista |
| Jogos, 3D, simulações | Validar um formulário |
| Aproveitar uma biblioteca em C ou Rust | Buscar dados |
| Criptografia, compressão | Mexer no DOM |

Cada ida e volta entre os dois mundos custa um pouco. Mil chamadas pequenas podem ser **mais lentas** do que tudo em JavaScript. Envie muito trabalho de uma vez.

> [!atencao] Meça antes de trocar
>
> O motor do JavaScript já é muito rápido. Na maioria dos sites, a lentidão vem de imagens grandes, de código demais e de redesenhar a tela, e o Wasm não muda nada disso.
