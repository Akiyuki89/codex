> [!definicao]
>
> **Retorno antecipado** é sair da função **assim que você descobre** que não dá para continuar. Cada conferência no começo se chama **guarda**, porque fica na porta e barra quem não pode passar.

> [!analogia] O porteiro antes do salão
>
> Na sorveteria, o "estamos fechados" está na **porta**, e não na mesa depois de você se sentar, ler o cardápio e escolher. Quem não pode ser atendido descobre **logo na entrada**. Do lado de dentro, a Bia só atende quem já passou, e trabalha em paz.

```animacao
aviso-na-porta-js
```

## Antes: a escadaria

```js antes.js
function servir(pedido) {
  if (pedido) {
    if (pedido.bolas > 0) {
      if (pedido.bolas <= 5) {
        return `Saindo ${pedido.bolas} bolas de ${pedido.sabor}!`
      } else {
        return 'Não cabe no copo'
      }
    } else {
      return 'Quantas bolas?'
    }
  } else {
    return 'Sem pedido'
  }
}

console.log(servir({ sabor: 'uva', bolas: 2 }))
```

A frase importante está no **quarto degrau**. E cada `else` fica longe do `if` a que responde.

## Depois: guardas na porta

```js depois.js
function servir(pedido) {
  if (!pedido) return 'Sem pedido'
  if (!(pedido.bolas > 0)) return 'Quantas bolas?'
  if (pedido.bolas > 5) return 'Não cabe no copo'

  return `Saindo ${pedido.bolas} bolas de ${pedido.sabor}!`
}

console.log(servir(null))
console.log(servir({ sabor: 'uva' }))
console.log(servir({ sabor: 'uva', bolas: 9 }))
console.log(servir({ sabor: 'uva', bolas: 2 }))
```

O resultado:

```text saída
Sem pedido
Quantas bolas?
Não cabe no copo
Saindo 2 bolas de uva!
```

Cada problema está **ao lado** da sua resposta. Depois das guardas, você sabe que o pedido é bom, e a última linha conta o que a função faz.

> [!nao] Por que não `bolas <= 0`?
>
> Quando `bolas` não foi informado, ele é `undefined`, e toda comparação com `undefined` dá falso. `!(bolas > 0)` pega os dois casos: negativo e ausente.

## Devolver ou lançar?

| A situação | Na guarda |
| --- | --- |
| É normal e quem chamou sabe tratar | `return` com um valor |
| Não deveria acontecer nunca | `throw new Error('...')` |
| Não há nada a fazer | `return`, sozinho |

```js lancar.js
function dividirConta(total, pessoas) {
  if (pessoas < 1) throw new RangeError('Precisa de pelo menos uma pessoa')
  return total / pessoas
}

console.log(dividirConta(60, 3))
console.log(dividirConta(60, 0))
```

O resultado:

```text saída
20
RangeError: Precisa de pelo menos uma pessoa
```

## Dentro de um laço, o equivalente é continue

```js laco.js
for (const p of [{ bolas: 2 }, { bolas: 0 }, { bolas: 3 }]) {
  if (p.bolas === 0) continue
  console.log('Servindo', p.bolas)
}
```

O resultado:

```text saída
Servindo 2
Servindo 3
```

> [!atencao] Muitas guardas são um recado
>
> Se a função começa com oito conferências, talvez ela esteja fazendo o trabalho de outra. Confira os dados **uma vez**, na entrada do sistema, e deixe as funções de dentro confiarem neles.
