> [!definicao]
>
> **`throw`** interrompe a função e manda um erro para quem chamou. Use quando a função **não consegue cumprir** o que o nome dela promete.

> [!analogia] A massa que não cresceu
>
> O padeiro vê que o fermento estragou. Ele pode **parar agora** e avisar, ou assar assim mesmo e descobrir **na mesa do cliente**. Quanto mais cedo se para, mais barato é, e mais perto da causa você está.

```animacao
massa-que-nao-cresceu-js
```

## O estrago de não lançar

```js tarde.js
function precoCalado(sabor) {
  const precos = { uva: 8 }
  return precos[sabor]          // figo? undefined
}
const total = precoCalado('figo') * 2
console.log('na nota fiscal:', total)

function preco(sabor) {
  const precos = { uva: 8 }
  if (!(sabor in precos)) throw new Error(`Sem preço para ${sabor}`)
  return precos[sabor]
}
try { preco('figo') } catch (e) { console.log('na hora:', e.message) }
```

O resultado:

```text saída
na nota fiscal: NaN
na hora: Sem preço para figo
```

O `NaN` viaja por telas, somas e bancos até alguém notar. O erro aponta a **linha exata**.

## Logo na entrada

Confira os parâmetros no começo, antes de mudar qualquer coisa:

```js entrada.js
function transferir(de, para, valor) {
  if (!(valor > 0)) throw new RangeError('o valor precisa ser maior que zero')
  if (de === para) throw new Error('as contas são a mesma')

  // daqui para baixo, está tudo certo
  return `R$ ${valor} de ${de} para ${para}`
}

console.log(transferir('Ana', 'Léo', 10))
try { transferir('Ana', 'Ana', 10) } catch (e) { console.log(e.message) }
```

O resultado:

```text saída
R$ 10 de Ana para Léo
as contas são a mesma
```

Escrever `!(valor > 0)` em vez de `valor <= 0` também barra `NaN` e `undefined`.

## Lançar ou não?

| Situação | Lançar? |
| --- | --- |
| Quem chamou passou algo inválido | Sim |
| O arquivo de configuração não existe, e nada funciona sem ele | Sim |
| A busca não achou ninguém | Não: devolva `[]` ou `undefined` |
| A pessoa digitou a senha errada | Não: é parte do dia a dia |
| Um `switch` chegou ao `default` que não deveria existir | Sim |

A pergunta que ajuda: **isto é um acidente, ou é um dos resultados possíveis?**

> [!atencao] Lançar no meio da mudança
>
> Se você já tirou o dinheiro de uma conta e então lança, a outra não recebeu. Confira tudo **antes** de mexer, ou use uma transação.
