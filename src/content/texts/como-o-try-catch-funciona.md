> [!definicao]
>
> **`try`** cerca um trecho que pode falhar. Se um erro acontece ali dentro, o JavaScript **para naquela linha** e pula para o **`catch`**, com o erro na mão. Depois, a vida continua.

> [!analogia] A rede do equilibrista
>
> Sem rede, um tropeço acaba com o espetáculo. Com a rede, ele cai, **levanta e cumprimenta**. Mas a apresentação daquele ponto em diante foi perdida: ele não volta ao meio da corda.

```animacao
rede-do-equilibrista-js
```

## Com e sem

```js rede.js
const texto = '{ sabor: uva }'   // não é um JSON válido

try {
  console.log('1. vou ler')
  const pedido = JSON.parse(texto)
  console.log('2. nunca chego aqui', pedido)
} catch (erro) {
  console.log('3. não deu:', erro.name)
}
console.log('4. o programa segue')
```

O resultado:

```text saída
1. vou ler
3. não deu: SyntaxError
4. o programa segue
```

Sem o `try`, a linha 4 também não rodaria.

## O erro sobe as escadas

Não é preciso tratar o erro onde ele nasce. Ele **sobe** de função em função até achar um `catch`:

```js sobe.js
const ler = (t) => JSON.parse(t)
const abrirPedido = (t) => ler(t)

function tela(t) {
  try {
    return abrirPedido(t)
  } catch {
    return 'mostro um aviso'
  }
}
console.log(tela('xis'))
```

O resultado:

```text saída
mostro um aviso
```

Aqui o `catch` veio sem parênteses: quando você não usa o erro, pode omitir.

Ninguém pegou? No Node.js o programa termina. No navegador, aquele trecho para e o erro aparece no console, mas a página continua de pé.

## O que ele não pega

```js nao-pega.js
try {
  setTimeout(() => { throw new Error('tarde demais') }, 5)
  console.log('o try acabou sem erro')
} catch {
  console.log('peguei')
}
```

O resultado:

```text saída
o try acabou sem erro
Error: tarde demais
```

Quando o erro aconteceu, o `try` já tinha terminado.

| Situação | O `try` pega? |
| --- | --- |
| Erro em uma função chamada dentro dele | Sim |
| Promise rejeitada com `await` | Sim |
| Promise rejeitada **sem** `await` | Não |
| Dentro de um `setTimeout` ou de um clique | Não: ponha o `try` lá dentro |
| Erro de digitação que impede ler o arquivo | Não: nada chega a rodar |

## Não use como um if

```js
// confuso
try { nome = cliente.endereco.cidade } catch { nome = '—' }

// claro
nome = cliente.endereco?.cidade ?? '—'
```

> [!atencao] O catch vazio
>
> `catch {}` é um alarme de incêndio sem pilha. O problema continua lá, e ninguém fica sabendo. Se ignorar é mesmo o certo, escreva um comentário dizendo **por quê**.
