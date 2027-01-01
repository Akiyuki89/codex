> [!definicao]
>
> Um arquivo **`.ts`** é um arquivo de texto com código TypeScript. A terminação avisa ao editor e ao compilador que ali pode haver etiquetas de tipo.

> [!analogia] O primeiro dia no depósito
>
> No primeiro dia, ninguém recebe um caminhão inteiro para conferir. O Téo entrega **uma caixa** e pede: "cole a etiqueta, mostre ao conferente e ponha na esteira". Se der certo com uma, dá certo com mil.

```animacao
primeira-caixa-do-dia-ts
```

## Escreva

Crie um arquivo chamado `etiqueta.ts`:

```ts etiqueta.ts
const cliente: string = 'Lia'
const caixas: number = 3
const urgente: boolean = true

function montarEtiqueta(nome: string, quantidade: number): string {
  return `${nome}: ${quantidade} caixas`
}

console.log(montarEtiqueta(cliente, caixas))
console.log('Urgente?', urgente)
```

Três etiquetas resolvem boa parte do dia a dia:

| Etiqueta | O que cabe | Exemplo |
| --- | --- | --- |
| `string` | Texto | `'Lia'` |
| `number` | Número, com ou sem vírgula | `3`, `2.5` |
| `boolean` | Sim ou não | `true`, `false` |

São todas em letra **minúscula**. `String` e `Number`, com maiúscula, são outra coisa e quase nunca é o que você quer.

## Mostre ao conferente

```bash
npx tsc --noEmit etiqueta.ts
```

Não aparece nada. Silêncio quer dizer aprovado.

## Rode

O Node.js entende arquivos `.ts` diretamente:

```bash
node etiqueta.ts
```

```text saída
Lia: 3 caixas
Urgente? true
```

## Agora erre de propósito

Troque a ordem dos argumentos, como quem está com pressa:

```ts trocado.ts
function montarEtiqueta(nome: string, quantidade: number): string {
  return `${nome}: ${quantidade} caixas`
}

console.log(montarEtiqueta(3, 'Lia'))
```

O resultado:

```text saída
trocado.ts:5:28 - error TS2345: Argument of type 'number' is not assignable to parameter of type 'string'.

5 console.log(montarEtiqueta(3, 'Lia'))
                             ~
```

Leia da esquerda para a direita: arquivo, linha 5, coluna 28, código do erro e motivo. Ele aponta o **primeiro** argumento que não serve. Consertando esse, ele olharia o próximo.

E se você rodar mesmo assim?

```text saída
3: Lia caixas
```

O Node.js **não confere** tipos. Ele apaga as etiquetas e roda. A etiqueta da encomenda sai com "3" no lugar do nome, e ninguém é avisado. Por isso são dois passos: conferir e rodar.

## As terminações

| Arquivo | Quando usar |
| --- | --- |
| `.ts` | O comum |
| `.tsx` | Código com telas em JSX, como no React |
| `.mts` | Força o sistema de módulos moderno (ESM) |
| `.cts` | Força o sistema antigo do Node.js (CommonJS) |
| `.d.ts` | Só etiquetas, sem código que roda |

No começo, use só `.ts`.

## Dois arquivos que brigam

Se você criar `a.ts` e `b.ts` e os dois tiverem `const cliente`, pode aparecer um erro dizendo que a variável já foi declarada. Sem `import` nem `export`, o TypeScript trata os arquivos como **um espaço só**:

```ts a.ts
const cliente = 'Lia'
```

```ts b.ts
const cliente = 'Davi'
```

O resultado:

```text saída
a.ts(1,7): error TS2451: Cannot redeclare block-scoped variable 'cliente'.
b.ts(1,7): error TS2451: Cannot redeclare block-scoped variable 'cliente'.
```

A saída é escrever `export {}` no fim do arquivo. Isso o transforma em **módulo**, com gaveta própria. Em um projeto de verdade, com `import` e `export`, o problema não aparece.

> [!atencao] Não etiquete tudo
>
> `const cliente = 'Lia'` já é entendido como texto. Escrever `: string` ali foi só para praticar. No dia a dia, etiquete os **parâmetros das funções** e deixe o resto para a inferência.
