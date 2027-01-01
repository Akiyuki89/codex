> [!definicao]
>
> **Função de ordem superior** é a que trabalha com **outras funções**: recebe uma como argumento, devolve uma como resultado, ou as duas coisas.

> [!analogia] A batedeira com encaixe
>
> A batedeira sabe **girar**. O que ela faz depende da **peça** que você encaixa: o batedor faz chantili, o gancho faz massa. Ninguém compra três motores. A batedeira é a função de ordem superior; a peça é a função que você entrega.

```animacao
batedeira-com-encaixe-js
```

## Receber uma função

```js repetir.js
function repetir(vezes, acao) {
  for (let i = 1; i <= vezes; i++) acao(i)
}

repetir(3, (i) => console.log('Casquinha', i))
repetir(2, (i) => console.log('-'.repeat(i * 4)))
```

O resultado:

```text saída
Casquinha 1
Casquinha 2
Casquinha 3
----
--------
```

`repetir` cuida do laço. **O que** fazer em cada volta, decide quem chama.

Você já usa várias assim: `lista.map(f)`, `lista.filter(f)`, `setTimeout(f, 1000)`, `botao.addEventListener('click', f)`.

## Devolver uma função: a fábrica

```js fabrica.js
const criarDesconto = (porcento) => (preco) => preco - (preco * porcento) / 100

const estudante = criarDesconto(50)
const aniversario = criarDesconto(100)

console.log(estudante(20), aniversario(20))
```

O resultado:

```text saída
10 0
```

Cada função fabricada **lembra** da porcentagem com que nasceu. Essa memória é uma [closure](/conceitos/escopo-e-closures).

## Embrulhar: receber e devolver

O uso mais útil: acrescentar algo a **qualquer** função sem mexer nela.

```js embrulhar.js
const comRegistro = (f) => (...args) => {
  const resultado = f(...args)
  console.log(`${f.name}(${args.join(', ')}) → ${resultado}`)
  return resultado
}

const somar = (a, b) => a + b
const somarComRegistro = comRegistro(somar)

somarComRegistro(2, 3)
somarComRegistro(10, 5)
```

O resultado:

```text saída
somar(2, 3) → 5
somar(10, 5) → 15
```

`somar` continua igual. Com a mesma ideia se faz "tentar de novo se falhar", "guardar o resultado" e "só rodar uma vez":

```js umavez.js
const umaVez = (f) => {
  let feito = false
  let resultado
  return (...args) => {
    if (!feito) {
      resultado = f(...args)
      feito = true
    }
    return resultado
  }
}

const abrirLoja = umaVez(() => {
  console.log('Abrindo a loja')
  return 'aberta'
})

abrirLoja()
console.log(abrirLoja())
```

O resultado:

```text saída
Abrindo a loja
aberta
```

> [!atencao] Não transforme tudo em fábrica
>
> Uma função que devolve uma função que devolve outra cansa quem lê. Use quando há **repetição de verdade** para tirar. Duas linhas iguais não pedem uma fábrica.
