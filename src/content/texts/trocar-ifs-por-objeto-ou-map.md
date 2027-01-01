> [!definicao]
>
> Muitas vezes o `if` não decide nada: só **traduz**. "P" vira 5, "M" vira 9. Isso é uma tabela. Em JavaScript, tabela se escreve com um **objeto** ou um **Map**.

> [!analogia] O cardápio na parede
>
> Um cliente pergunta o preço do copo M. A Bia **não recita** "se for P é 5, se for M é 9, se for G é 12…". Ela aponta para o **cardápio na parede**. Mudou o preço? Troca o número na placa. Ninguém precisa reaprender a recitar.

```animacao
cardapio-na-parede-js
```

## Antes: a ladainha

```js antes.js
function preco(tamanho) {
  if (tamanho === 'P') {
    return 5
  } else if (tamanho === 'M') {
    return 9
  } else if (tamanho === 'G') {
    return 12
  } else {
    return 0
  }
}

console.log(preco('M'), preco('X'))
```

## Depois: a placa

```js depois.js
const PRECOS = { P: 5, M: 9, G: 12 }
const preco = (tamanho) => PRECOS[tamanho] ?? 0

console.log(preco('M'), preco('X'))
```

O resultado:

```text saída
9 0
```

Mesma resposta. Para acrescentar o tamanho família, você muda **dados**, não a lógica.

## A tabela pode guardar ações

```js acoes.js
const descontos = {
  estudante: (total) => total * 0.5,
  aniversario: () => 0,
  vip: (total) => total - 10,
}

function aplicar(tipo, total) {
  const regra = descontos[tipo] ?? ((t) => t)
  return regra(total)
}

console.log(aplicar('estudante', 40), aplicar('vip', 40), aplicar('nenhum', 40))
```

O resultado:

```text saída
20 30 40
```

Quando o tipo não existe, entra uma regra neutra, que devolve o total sem mexer.

## Uma armadilha do objeto

Todo objeto já nasce com alguns nomes herdados. Se o texto vem de fora, isso aparece:

```js armadilha.js
const PRECOS = { P: 5, M: 9 }
console.log(typeof PRECOS['constructor'])

const tabela = new Map([['P', 5], ['M', 9]])
console.log(tabela.get('constructor'))
console.log(tabela.get('M'))
```

O resultado:

```text saída
function
undefined
9
```

O `Map` só tem o que **você** pôs. Com chaves que a pessoa digita, é a escolha mais tranquila.

| | Objeto | Map |
| --- | --- | --- |
| Escrever na mão | Curto | Um pouco mais longo |
| Chaves | Textos e símbolos | Qualquer coisa |
| Nomes herdados | Tem | Não tem |
| Bom para | Tabelas fixas no código | Chaves vindas de fora |

> [!atencao] Nem todo if é tabela
>
> Se cada caminho faz uma pergunta **diferente** ("tem estoque?", "a loja abriu?", "é menor de idade?"), são decisões de verdade. Ali o `if` é o certo.
