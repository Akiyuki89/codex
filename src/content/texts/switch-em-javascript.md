> [!definicao]
>
> O **`switch`** pega **um valor** e o compara com uma lista de opções. Achou a igual, executa o que está ali. É útil quando a pergunta é sempre a mesma: "qual destes é?".

> [!analogia] O elevador do prédio
>
> Você aperta **3** e o elevador para no terceiro andar. Mas este elevador tem uma mania: se ninguém apertar o botão **parar** (`break`), ele continua **descendo** e abre a porta em todos os andares de baixo também.

```animacao
elevador-sem-parada-js
```

## A forma

```js tamanho.js
const copo = 'M'

switch (copo) {
  case 'P':
    console.log('1 bola, 5 reais')
    break
  case 'M':
    console.log('2 bolas, 9 reais')
    break
  case 'G':
    console.log('3 bolas, 12 reais')
    break
  default:
    console.log('Não temos esse tamanho')
}
```

O resultado:

```text saída
2 bolas, 9 reais
```

## Sem o break

```js semparar.js
const copo = 'M'

switch (copo) {
  case 'P':
    console.log('P')
  case 'M':
    console.log('M')
  case 'G':
    console.log('G')
  default:
    console.log('outro')
}
```

O resultado:

```text saída
M
G
outro
```

Entrou no M e foi escorregando até o fim. Esse efeito se chama **fallthrough**, e quase sempre é um esquecimento.

## Quando escorregar é útil

Várias opções com a mesma resposta: deixe os `case` empilhados, **sem nada entre eles**.

```js dias.js
function abre(dia) {
  switch (dia) {
    case 'sábado':
    case 'domingo':
      return '10h às 22h'
    case 'segunda':
      return 'fechado'
    default:
      return '13h às 20h'
  }
}

console.log(abre('domingo'), '|', abre('segunda'), '|', abre('quinta'))
```

O resultado:

```text saída
10h às 22h | fechado | 13h às 20h
```

Aqui o `return` já sai da função, então nenhum `break` é necessário. É a forma mais segura de usar.

## Variáveis dentro de um case

Todos os `case` dividem o **mesmo bloco**. Criar `const x` em dois deles dá erro. Ponha chaves:

```js
switch (tipo) {
  case 'copo': {
    const preco = 9
    break
  }
  case 'casquinha': {
    const preco = 7
    break
  }
}
```

| Pergunta | Use |
| --- | --- |
| Um valor contra opções fixas | `switch` |
| Faixas: maior que, entre | `if` e `else if` |
| Só trocar um nome por outro | Um objeto |

> [!atencao] A comparação é com três iguais
>
> `switch ('1')` não entra em `case 1`. Se o valor veio de um formulário, ele é texto. Converta antes.
