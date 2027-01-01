> [!definicao]
>
> **`void`** ("vazio") é o tipo de retorno de uma função que **faz** algo e não devolve um resultado. Mostrar na tela, gravar um arquivo, enviar um aviso: o trabalho é o efeito, e não uma resposta.

> [!analogia] "Pode deixar"
>
> O Téo pede: "leve esta caixa até a doca". O ajudante vai e volta. Se ele disser alguma coisa na volta, **não importa**: o pedido era levar. Isso é `void`. Já se o Téo pergunta "quantas caixas há lá?" e o ajudante responde "nenhuma", essa é uma **resposta**. Isso é `undefined`.

```animacao
levar-ou-perguntar-ts
```

## Ele aparece sozinho

```ts avisar.ts
function avisar(texto: string) {
//       ^?
  console.log('Aviso:', texto)
}

const resultado = avisar('doca livre')
//    ^?
console.log(resultado)
```

O resultado:

```text saída
function avisar(texto: string): void
const resultado: void
Aviso: doca livre
undefined
```

Você não escreveu `void`; o TypeScript deduziu, porque não há `return`. Por baixo, o JavaScript entrega `undefined`, mas o tipo diz "não conte com isso".

Tentar usar o resultado é acusado:

```ts usar.ts
function avisar(texto: string): void {
  console.log(texto)
}

if (avisar('doca livre')) {
  console.log('avisado')
}
```

O resultado:

```text saída
usar.ts:5:5 - error TS1345: An expression of type 'void' cannot be tested for truthiness.

5 if (avisar('doca livre')) {
      ~~~~~~~~~~~~~~~~~~~~
```

## void, undefined e never

| Retorno | Quer dizer | Exemplo |
| --- | --- | --- |
| `void` | Termina, e o resultado não interessa | `console.log` |
| `undefined` | Termina e responde "nada" | Uma busca que não achou |
| `T \| undefined` | Responde algo ou nada | `find` |
| `never` | Não termina normalmente | Uma função que só lança erro |

Se a função **às vezes** responde, o tipo é `T | undefined`, e não `T | void`.

## Em funções assíncronas

Uma função `async` sem resultado devolve `Promise<void>`:

```ts gravar.ts
async function gravar(codigo: string): Promise<void> {
  await Promise.resolve()
  console.log('gravado', codigo)
}

await gravar('A1')
console.log('depois')

export {}
```

O resultado:

```text saída
gravado A1
depois
```

Quer dizer "espere terminar, mas não há nada para receber".

## A surpresa do callback

Uma função passada a outra pode devolver algo mesmo quando se pede `void`:

```ts callback.ts
const nomes: string[] = []

const guardar = ['livros', 'vidro'].forEach((nome) => nomes.push(nome))
console.log(nomes)
```

O resultado:

```text saída
[ 'livros', 'vidro' ]
```

`push` devolve um número, e o `forEach` pede um callback `void`. Mesmo assim é aceito. Aqui, `void` quer dizer "eu, `forEach`, **vou ignorar** o que você devolver".

## Onde não usar

- `let x: void` não serve para nada: só cabe `undefined`.
- Parâmetro `void` confunde. Para "pode faltar", use `?`.
- `string | void` como retorno: troque por `string | undefined`.

> [!atencao] Esquecer o return também dá void
>
> Se a função devia calcular e o editor mostra `void`, provavelmente faltou escrever `return`. Nas setas, `(x) => { x * 2 }` não devolve nada: com chaves, o `return` é obrigatório.
