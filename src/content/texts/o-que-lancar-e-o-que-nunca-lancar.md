> [!definicao]
>
> O `throw` aceita **qualquer valor**: texto, número, objeto. Mas só um **`Error`** traz a **pilha**, o tipo e o que as ferramentas esperam. Lance sempre um `Error`.

> [!analogia] A denúncia anônima
>
> "Tem um problema." Quem? Onde? Quando? Jogar um texto é um bilhete **sem assinatura nem endereço**. O `Error` já vem com data, local e caminho.

```animacao
bilhete-sem-endereco-js
```

## A diferença

```js diferenca.js
function comTexto() { throw 'sem estoque' }
function comErro() { throw new Error('sem estoque') }

for (const f of [comTexto, comErro]) {
  try {
    f()
  } catch (e) {
    console.log(typeof e, '|', e.message, '|', e.stack ? 'tem a pilha' : 'sem a pilha')
  }
}
```

O resultado:

```text saída
string | undefined | sem a pilha
object | sem estoque | tem a pilha
```

Com texto, todo `catch` que usa `e.message` mostra **`undefined`**.

## Quando você recebe algo estranho

Bibliotecas antigas lançam de tudo. Padronize na entrada:

```js padronizar.js
const comoErro = (x) =>
  x instanceof Error ? x : new Error(typeof x === 'string' ? x : 'Erro desconhecido', { cause: x })

console.log(comoErro('caiu').message)
console.log(comoErro({ codigo: 7 }).cause)
```

O resultado:

```text saída
caiu
{ codigo: 7 }
```

## Escrever a mensagem

| Fraca | Útil |
| --- | --- |
| `Erro` | `Não achei o sabor "figo" no cardápio` |
| `Valor inválido` | `bolas deve ser de 1 a 5, recebi 9` |
| `Falhou` | `PORTA não está definida. Copie .env.exemplo para .env` |

Três ingredientes: **o que** aconteceu, **com que valor**, e **o que fazer**. Ponha o valor entre aspas: `recebi ""` revela um texto vazio, que sem aspas pareceria um erro de digitação.

> [!nao] E o React, que lança Promises?
>
> O Suspense usou esse truque por dentro. É um acordo entre a biblioteca e ela mesma, e não um modelo para o seu código. Hoje a função `use` cobre esse caso.

> [!atencao] Lançar null
>
> `throw null` é válido. E aí `catch (e) { e.message }` lança **outro** erro dentro do `catch`. A regra de lint `only-throw-error`, do typescript-eslint, impede tudo isso.
