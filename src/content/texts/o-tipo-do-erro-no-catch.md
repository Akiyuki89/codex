> [!definicao]
>
> No bloco `catch (erro)`, o valor recebido tem o tipo **`unknown`**. O TypeScript não sabe o que foi lançado, e nem você: pode ter vindo de uma biblioteca, do próprio JavaScript ou de um colega distraído.

> [!analogia] O alarme tocou
>
> Tocou o alarme da doca. Pode ser fumaça, porta aberta ou um gato. Quem corre com o extintor sem olhar molha o gato. Primeiro se pergunta **"o que houve?"**. Só depois se age.

```animacao
alarme-da-doca-ts
```

## Por que unknown

```ts qualquer.ts
const lancamentos = [
  () => { throw new Error('esteira parada') },
  () => { throw 'só um texto' },
  () => { throw { codigo: 42 } },
]

for (const lancar of lancamentos) {
  try {
    lancar()
  } catch (erro) {
    console.log(erro instanceof Error, typeof erro)
  }
}
```

O resultado:

```text saída
true object
false string
false object
```

Os três são válidos em JavaScript. Só o primeiro é um `Error` de verdade, com `message`.

Por isso, usar direto é recusado:

```ts direto.ts
try {
  JSON.parse('{ quebrado')
} catch (erro) {
  console.log(erro.message)
}
```

O resultado:

```text saída
direto.ts:4:15 - error TS18046: 'erro' is of type 'unknown'.

4   console.log(erro.message)
                ~~~~
```

## O jeito certo

```ts certo.ts
function mensagemDe(erro: unknown): string {
  if (erro instanceof Error) return erro.message

  return String(erro)
}

try {
  JSON.parse('{ quebrado')
} catch (erro) {
  console.log('Falhou:', mensagemDe(erro))
}
```

O resultado:

```text saída
Falhou: Expected property name or '}' in JSON at position 2 (line 1 column 3)
```

Depois do `instanceof Error`, `erro` tem `message`, `name` e `stack`. Uma função pequena como `mensagemDe` evita repetir isso em todo lugar.

## Erros com nome próprio

Para tratar cada falha de um jeito, crie uma classe:

```ts proprios.ts
class PesoInvalido extends Error {
  readonly peso: number

  constructor(peso: number) {
    super(`Peso inválido: ${peso}`)
    this.name = 'PesoInvalido'
    this.peso = peso
  }
}

function despachar(peso: number) {
  if (peso <= 0) throw new PesoInvalido(peso)
  return 'saiu'
}

try {
  despachar(-3)
} catch (erro) {
  if (erro instanceof PesoInvalido) {
    console.log('Pese de novo. Veio', erro.peso)
  } else {
    throw erro
  }
}
```

O resultado:

```text saída
Pese de novo. Veio -3
```

O `else { throw erro }` é importante: o que você **não sabe** tratar deve seguir adiante, e não sumir.

## O tipo não diz o que a função lança

Em algumas linguagens, a função declara os erros que pode lançar. No TypeScript, não há como. `despachar(peso: number): string` não avisa que pode falhar.

| Jeito de avisar | Como |
| --- | --- |
| Comentário | `/** @throws PesoInvalido */` |
| Devolver o erro como valor | Uma união de sucesso e falha, o tipo Result |

O segundo obriga quem chama a olhar. É melhor para falhas **esperadas**, como um CEP que não existe.

## Anotar o catch

Só dois tipos são aceitos ali: `unknown` e `any`.

```ts anotar.ts
try {
  JSON.parse('')
} catch (erro: Error) {
  console.log(erro.message)
}
```

O resultado:

```text saída
anotar.ts:3:16 - error TS1196: Catch clause variable type annotation must be 'any' or 'unknown' if specified.

3 } catch (erro: Error) {
                 ~~~~~
```

Seria uma promessa que ninguém pode cumprir.

> [!nao] Em projetos antigos
>
> Sem `strict`, ou em versões anteriores à 4.4, o erro chega como `any`, e `erro.message` passa sem aviso. A opção que muda isso é `useUnknownInCatchVariables`, que faz parte do `strict`.

> [!atencao] catch vazio esconde tudo
>
> `catch {}` cala o alarme sem olhar. Se a falha pode mesmo ser ignorada, escreva um comentário dizendo por quê.
