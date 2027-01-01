> [!definicao]
>
> Um projeto pode ter arquivos `.js` e `.ts` lado a lado. **`allowJs`** faz o conferente **ler** os `.js` e aprender os tipos deles. **`checkJs`** faz também **conferir** os `.js`, como se fossem TypeScript.

> [!analogia] Os funcionários antigos
>
> O Téo passou a exigir crachá. Os novos já chegam com um. E os antigos? Ele pode **deixá-los entrar** e anotar o que fazem (allowJs). Ou pode também **fiscalizar** o serviço deles (checkJs). Ninguém precisa ser mandado embora para o galpão mudar.

```animacao
antigos-e-novos-ts
```

## Um JavaScript e um TypeScript

```js frete.js
export function frete(peso, urgente = false) {
  return urgente ? peso * 2 : peso
}

/** @param {number} peso */
export function dobro(peso) {
  return peso * 2
}
```

```ts pedido.ts
import { frete, dobro } from './frete.js'

console.log(frete(10), dobro(4))
dobro('4')
```

Sem nenhuma opção, o conferente nem abre o `.js`:

```text saída
pedido.ts:1:30 - error TS7016: Could not find a declaration file for module './frete.js'. 'frete.js' implicitly has an 'any' type.

1 import { frete, dobro } from './frete.js'
                               ~~~~~~~~~~~~
```

## Com allowJs

```bash
npx tsc --noEmit --allowJs pedido.ts
```

```text saída
pedido.ts:4:7 - error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.

4 dobro('4')
        ~~~
```

Agora ele leu o arquivo. Aprendeu que `dobro` quer um número, pelo comentário, e pegou o erro. E o que ele entendeu de `frete`?

```ts visto.ts
import { frete } from './frete.js'

const calculo = frete
//    ^?
```

O resultado:

```text saída
const calculo: (peso: any, urgente?: boolean) => any
```

O `peso` não tem pista nenhuma e virou `any`. O `urgente` foi deduzido pelo valor padrão.

## Com checkJs

```bash
npx tsc --noEmit --checkJs pedido.ts
```

```text saída
frete.js:1:23 - error TS7006: Parameter 'peso' implicitly has an 'any' type.

1 export function frete(peso, urgente = false) {
                        ~~~~

pedido.ts:4:7 - error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.

4 dobro('4')
        ~~~
```

O próprio `frete.js` entrou na inspeção. O `checkJs` já liga o `allowJs` junto.

## Arquivo por arquivo

Ligar tudo em um projeto grande pode dar centenas de erros. Dá para ir com calma, com um comentário na **primeira linha**:

| Comentário | Efeito |
| --- | --- |
| `// @ts-check` | Confere **este** `.js`, mesmo sem `checkJs` |
| `// @ts-nocheck` | Não confere este arquivo, mesmo com `checkJs` |
| `// @ts-expect-error` | Espera um erro na linha de baixo |

```js conferido.js
// @ts-check
const peso = 4
console.log(peso.toUpperCase())
```

O resultado:

```text saída
conferido.js:3:18 - error TS2339: Property 'toUpperCase' does not exist on type '4'.

3 console.log(peso.toUpperCase())
                   ~~~~~~~~~~~
```

O `@ts-check` funciona também no VS Code, **sem** tsconfig nenhum. É o jeito mais barato de experimentar o TypeScript em um JavaScript que já existe.

## No tsconfig

```json
{
  "compilerOptions": {
    "allowJs": true,
    "checkJs": false
  },
  "include": ["src"]
}
```

## O que sai na compilação

Com `allowJs`, o `tsc` também **copia e converte** os `.js` para a pasta de saída. Por isso, a pasta de saída não pode ser a mesma da origem: ele se recusa a escrever por cima.

> [!nao] TypeScript 7 e JavaScript
>
> A versão 7 lê o JavaScript de um jeito mais parecido com o TypeScript e deixou de aceitar algumas escritas antigas de comentário, como as do estilo Closure. Se um projeto com `checkJs` ganhar erros na atualização, comece por aí.

> [!atencao] allowJs sozinho dá falsa paz
>
> Funções sem comentários chegam com parâmetros `any`, e quem as usa não é protegido. Trate o `allowJs` como uma ponte, e não como o destino.
