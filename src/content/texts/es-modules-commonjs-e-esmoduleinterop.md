> [!definicao]
>
> O JavaScript tem **dois sistemas de módulos**: o antigo **CommonJS**, com `require` e `module.exports`, e o padrão **ES Modules**, com `import` e `export`. **`esModuleInterop`** é a regra que permite escrever `import x from 'pacote'` mesmo quando o pacote é do tipo antigo.

> [!analogia] O adaptador de tomada
>
> Metade dos aparelhos do galpão tem a tomada antiga, e a parede nova só aceita a nova. O **adaptador** resolve: de um lado encaixa o antigo, do outro, o novo. Antes, cada um tinha de lembrar de ligar o adaptador. Hoje ele já vem embutido na parede.

```animacao
adaptador-de-tomada-ts
```

## O pacote antigo

Nosso pacote de exemplo, `balanca`, exporta **uma função**, no estilo antigo:

```js
module.exports = function pesar(codigo) {
  return codigo.length * 2
}
```

## O jeito certo

```ts certo.ts
import pesar from 'balanca'

console.log(pesar('A1'), pesar.versao)
```

O resultado:

```text saída
4 3
```

O que o pacote pôs em `module.exports` chega como a **importação padrão**.

## O jeito que engana

Muitos tutoriais antigos usam `* as`:

```ts estrela.ts
import * as pesar from 'balanca'

pesar('A1')
```

O resultado:

```text saída
estrela.ts:3:1 - error TS2349: This expression is not callable.
  Type 'typeof pesar' has no call signatures.

3 pesar('A1')
  ~~~~~

  estrela.ts:1:1 - Type originates at this import. A namespace-style import cannot be called or constructed, and will cause a failure at runtime. Consider using a default import or import require here instead.
    1 import * as pesar from 'balanca'
      ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
```

`* as` traz uma **coleção** de nomes, e uma coleção não se chama como função. O erro do conferente está certo, e com o programa rodando também falharia:

```text saída
TypeError: pesar is not a function
```

## O que mudou com as versões

| Versão | `esModuleInterop` |
| --- | --- |
| Até a 5 | Desligado se você não escrevesse. O `tsc --init` já o punha ligado |
| 6 | Ligado por padrão |
| 7 | **Sempre** ligado. Escrever `false` é erro |

```bash
npx tsc --noEmit --esModuleInterop false certo.ts
```

```text saída
error TS5108: Option 'esModuleInterop=false' has been removed. Please remove it from your configuration.
```

Em um projeto antigo com a opção desligada, aparece muito `import * as express from 'express'`. Ao atualizar, troque por `import express from 'express'`.

## import = require

Há uma escrita só do TypeScript, para arquivos que **saem** em CommonJS:

```ts
import pesar = require('balanca')
```

Ela é clara e exata, mas o Node, ao rodar `.ts` direto, não a aceita. Use apenas se o seu projeto ainda gera CommonJS e a importação padrão não servir.

## Como saber de que tipo é um arquivo

```ramos
O arquivo é ES Module ou CommonJS?
Termina em .mjs ou .mts -> ES Module
Termina em .cjs ou .cts -> CommonJS
É .js ou .ts, e o package.json tem "type": "module" -> ES Module
É .js ou .ts, e não há "type" -> CommonJS, a menos que o Node encontre import ou export dentro dele
```

Com `"module": "nodenext"`, o TypeScript segue essas mesmas regras e confere se a importação vai funcionar de verdade.

## De CommonJS para ES Module

O caminho contrário também existe: um arquivo antigo pode usar `require` em um pacote ES Module, desde o Node 22. Só não funciona se o pacote tiver um `await` solto no topo.

> [!nao] default dentro de default
>
> Alguns pacotes convertidos chegam como `pacote.default.default`. Costuma ser sinal de tipos que descrevem um formato, e de código que entrega outro. Há um site, o *Are the types wrong?*, que examina um pacote publicado e diz qual é o problema.

> [!atencao] O que o conferente aceita, o Node pode recusar
>
> Com `module: esnext`, ele supõe que um empacotador vai resolver as diferenças. Se o seu código roda direto no Node, use `nodenext`.
