> [!definicao]
>
> **`declare module`** descreve algo que se **importa** e que o conferente não sabe ler. **`declare global`** descreve algo que existe **solto**, sem importar, como um campo a mais em `window`.

> [!analogia] O quadro de avisos do galpão
>
> Há coisas que todo mundo usa e que ninguém "traz": o sino da doca, o rádio. Um funcionário novo não sabe que existem. O **quadro de avisos** resolve: "há um sino na parede da doca". Escrever no quadro **não instala** o sino. Se ele não estiver lá, o aviso é falso.

```animacao
quadro-de-avisos-ts
```

## Importar o que não é código

Empacotadores como o Vite deixam importar uma imagem. O conferente estranha:

```ts logo.ts
import logo from './logo.svg'

console.log(logo)
```

O resultado:

```text saída
logo.ts:1:18 - error TS2307: Cannot find module './logo.svg' or its corresponding type declarations.

1 import logo from './logo.svg'
                   ~~~~~~~~~~~~
```

Uma declaração com **asterisco** cobre todos os arquivos daquele tipo:

```ts arquivos.d.ts
declare module '*.svg' {
  const endereco: string
  export default endereco
}
```

O resultado:

```text saída
nenhum erro
```

Projetos criados com o Vite já trazem isso pronto: a opção `"types": ["vite/client"]` descreve imagens, estilos e mais.

## Um campo a mais na window

```ts janela.ts
window.galpao = { zona: 'norte' }
```

O resultado:

```text saída
janela.ts:1:8 - error TS2339: Property 'galpao' does not exist on type 'Window & typeof globalThis'.

1 window.galpao = { zona: 'norte' }
         ~~~~~~
```

```ts global.d.ts
export {}

declare global {
  interface Window {
    galpao: { zona: string }
  }

  var MODO_TESTE: boolean
}
```

```ts janelacerta.ts
window.galpao = { zona: 'norte' }

if (globalThis.MODO_TESTE) console.log(window.galpao.zona)
```

O resultado:

```text saída
nenhum erro
```

A `Window` já existia. A interface com o mesmo nome **se somou** a ela.

Repare em `var`: dentro de `declare global`, só ele aparece em `globalThis`. `const` e `let` criam o nome solto, mas não o campo.

## O export vazio

O `export {}` não é enfeite. `declare global` só funciona em um arquivo que seja **módulo**, ou seja, com algum `import` ou `export`:

```ts semexport.ts
declare global {
  var MODO: string
}
```

O resultado:

```text saída
semexport.ts:1:9 - error TS2669: Augmentations for the global scope can only be directly nested in external modules or ambient module declarations.

1 declare global {
          ~~~~~~
```

E o contrário também acontece. Em um `.d.ts` **sem** import nem export, tudo já é global, e `declare global` nem é preciso:

| O arquivo tem import ou export? | Como declarar algo global |
| --- | --- |
| Não | `declare const VERSAO: string`, direto |
| Sim | Dentro de `declare global { ... }` |

Um susto comum: alguém acrescenta um `import` no alto de um `.d.ts`, e todas as declarações globais param de valer. Ele virou módulo.

## O arquivo precisa ser visto

O `.d.ts` não é importado por ninguém. O conferente só o encontra se ele estiver no **`include`** do tsconfig. Se a declaração existe e "não funciona", confira primeiro isso.

## Descreveu, mas não existe

```ts mentira.ts
declare const VERSAO: string

console.log(VERSAO.length)
```

O resultado:

```text saída
ReferenceError: VERSAO is not defined
```

> [!atencao] Global é a última opção
>
> Qualquer arquivo mexe, e ninguém sabe quem mudou. Prefira exportar e importar. Use `declare global` para o que **já é** global e não depende de você.
