> [!definicao]
>
> **Singleton** é algo de que existe **um só** no programa: uma conexão com o banco, uma configuração. Em JavaScript, o **módulo** já se comporta assim, sem nenhum truque.

> [!analogia] O quadro de avisos
>
> A loja tem **um** quadro de avisos. Quem chega pela porta da frente e quem chega pelos fundos leem o mesmo. Ninguém "cria um quadro" ao entrar. O arquivo é o quadro: importou, está olhando para aquele.

```animacao
um-quadro-so-js
```

## O módulo já resolve

```js config.js
console.log('(config carregada)')
export const config = { tema: 'claro' }
```

```js a.js
import { config } from './config.js'
config.tema = 'escuro'
```

```js b.js
import { config } from './config.js'
export const ler = () => config.tema
```

```js main.js
import './a.js'
import { ler } from './b.js'
console.log(ler())
```

```text saída
(config carregada)
escuro
```

Dois arquivos importaram, e `config.js` rodou **uma vez**. A mudança feita em `a` apareceu em `b`.

## Criar só quando alguém pedir

Abrir uma conexão é caro. Adie até o primeiro uso:

```js banco.js
let conexao

export function banco() {
  conexao ??= conectar()
  return conexao
}

async function conectar() {
  console.log('(conectando…)')
  return { consultar: (q) => `resultado de ${q}` }
}
```

```js usar.js
import { banco } from './banco.js'

const [a, b] = await Promise.all([banco(), banco()])
console.log(a === b, a.consultar('sabores'))
```

O resultado:

```text saída
(conectando…)
true resultado de sabores
```

Duas chamadas ao mesmo tempo, e **uma** conexão. Funcionou porque guardamos a **Promise**, e não o resultado: a segunda chamada encontrou a espera já em andamento.

## A versão com classe

Você vai ver isto em material de outras linguagens:

```js classe.js
class Config {
  static #unica
  static obter() {
    return (Config.#unica ??= new Config())
  }
}
console.log(Config.obter() === Config.obter())
```

O resultado:

```text saída
true
```

Funciona, e faz com mais peças o que o módulo já fazia.

## O preço

| Situação | Problema |
| --- | --- |
| Testes | O que um teste muda vaza para o próximo |
| Leitura | A função usa algo que não aparece nos parâmetros |
| Servidor | Guardar "o usuário atual" nele mistura pessoas diferentes |

O terceiro é grave: em um servidor, o mesmo módulo atende **todo mundo**. Dados de uma pessoa nunca podem morar em uma variável de módulo.

> [!nao] Único, mas nem sempre
>
> Se a biblioteca está instalada em duas versões, há dois módulos. E cada aba, cada *worker* e cada processo do servidor tem os seus.

> [!atencao] Passe por parâmetro o que puder
>
> Crie o único na entrada do programa e **entregue** a quem precisa. Continua havendo um só, e os testes podem entregar outro.
