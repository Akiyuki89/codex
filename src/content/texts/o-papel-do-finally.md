> [!definicao]
>
> **`finally`** é o trecho que roda **sempre**, depois do `try` e do `catch`. Serve para **desfazer** o que foi aberto: esconder um aviso, fechar um arquivo, soltar uma trava.

> [!analogia] Apagar a luz ao sair
>
> Você entrou no depósito e acendeu a luz. Achou o que queria? **Apague ao sair.** Não achou? **Apague ao sair.** O telefone tocou e você saiu correndo? Apague do mesmo jeito.

```animacao
luz-do-deposito-js
```

## Três saídas, uma limpeza

```js luz.js
function procurar(oQue) {
  console.log('acende')
  try {
    if (oQue === 'uva') return 'achei'
    if (oQue === 'fogo') throw new Error('fogo!')
    console.log('não achei')
  } catch (erro) {
    console.log('corre:', erro.message)
  } finally {
    console.log('apaga')
  }
}

console.log(procurar('uva'))
procurar('coco')
procurar('fogo')
```

O resultado:

```text saída
acende
apaga
achei
acende
não achei
apaga
acende
corre: fogo!
apaga
```

Na primeira, o `return` **esperou** o `finally` antes de sair.

## Sem catch

Dá para usar só `try` e `finally`. A limpeza acontece, e o erro **continua subindo** para quem souber resolver:

```js sem-catch.js
function usarImpressora() {
  try {
    throw new Error('sem papel')
  } finally {
    console.log('desliguei a impressora')
  }
}

try {
  usarImpressora()
} catch (erro) {
  console.log('quem chamou soube:', erro.message)
}
```

O resultado:

```text saída
desliguei a impressora
quem chamou soube: sem papel
```

## Na tela

```js
botao.disabled = true
try {
  await salvar(pedido)
  mostrar('Salvo')
} catch {
  mostrar('Não foi possível salvar. Tente de novo.')
} finally {
  botao.disabled = false
}
```

Sem o `finally`, um erro deixaria o botão travado até a pessoa recarregar a página.

## O return que engole erros

```js engole.js
function perigo() {
  try {
    throw new Error('isto era importante')
  } finally {
    return 'tudo bem'
  }
}
console.log(perigo())
```

O resultado:

```text saída
tudo bem
```

O erro **sumiu** sem deixar rastro. Um `return` (ou `break`) no `finally` passa por cima de tudo.

> [!atencao] Quando a limpeza também falha
>
> Se o `finally` lançar um erro, esse toma o lugar do original, e você investiga o problema errado. Mantenha o `finally` curto, com coisas que não falham. Para recursos de verdade, `using` cuida disso melhor: guarda os dois erros.
