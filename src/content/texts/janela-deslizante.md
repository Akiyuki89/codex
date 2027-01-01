> [!definicao]
>
> Uma **janela deslizante** é um trecho de itens **vizinhos** que anda pela lista. Em vez de recalcular o trecho inteiro a cada passo, você aproveita a conta anterior: **entra** um item, **sai** outro.

> [!analogia] A vista do trem
>
> Pela janela do trem você vê três casas por vez. Quando ele anda um pouco, **uma** casa entra pela direita e **uma** some pela esquerda. As duas do meio continuam lá. Para saber quantas têm luz acesa, você não conta as três de novo: soma a que entrou e desconta a que saiu.

```animacao
vista-do-trem-js
```

## Tamanho fixo

Em quais três dias seguidos a Bia vendeu mais?

```js fixa.js
function melhorTrecho(vendas, k) {
  let soma = 0
  for (let i = 0; i < k; i++) soma += vendas[i]
  let melhor = { soma, inicio: 0 }
  console.log(vendas.slice(0, k), soma)

  for (let fim = k; fim < vendas.length; fim++) {
    soma += vendas[fim] - vendas[fim - k]
    console.log(vendas.slice(fim - k + 1, fim + 1), soma, `(+${vendas[fim]} -${vendas[fim - k]})`)
    if (soma > melhor.soma) melhor = { soma, inicio: fim - k + 1 }
  }
  return melhor
}

console.log(melhorTrecho([10, 40, 20, 50, 30, 5], 3))
```

O resultado:

```text saída
[ 10, 40, 20 ] 70
[ 40, 20, 50 ] 110 (+50 -10)
[ 20, 50, 30 ] 100 (+30 -40)
[ 50, 30, 5 ] 85 (+5 -20)
{ soma: 110, inicio: 1 }
```

Cada passo fez **duas** contas, seja a janela de três dias ou de trezentos. Refazer a soma a cada vez custaria O(n × k). Assim, é O(n).

## Tamanho variável

Qual o maior trecho **sem letra repetida**? A janela cresce até aparecer uma repetida, e então encolhe:

```js variavel.js
function maiorSemRepetir(texto) {
  const naJanela = new Set()
  let inicio = 0
  let melhor = ''
  for (let fim = 0; fim < texto.length; fim++) {
    while (naJanela.has(texto[fim])) naJanela.delete(texto[inicio++])
    naJanela.add(texto[fim])
    const janela = texto.slice(inicio, fim + 1)
    if (janela.length > melhor.length) melhor = janela
    console.log(texto[fim], '→', janela)
  }
  return melhor
}

console.log('maior:', maiorSemRepetir('chocolate'))
```

O resultado:

```text saída
c → c
h → ch
o → cho
c → hoc
o → co
l → col
a → cola
t → colat
e → colate
maior: colate
```

Veja o segundo `c`: a janela `cho` já tinha um, e o começo andou uma casa. No segundo `o`, andou até deixar o primeiro `o` para trás.

Há um laço dentro do outro, e mesmo assim é O(n). O `inicio` **nunca volta**: no programa inteiro, ele anda no máximo n casas.

## O menor trecho que atinge a meta

```js menor.js
function menosDias(vendas, meta) {
  let inicio = 0
  let soma = 0
  let menor = Infinity
  for (let fim = 0; fim < vendas.length; fim++) {
    soma += vendas[fim]
    while (soma >= meta) {
      menor = Math.min(menor, fim - inicio + 1)
      soma -= vendas[inicio++]
    }
  }
  return menor === Infinity ? 'nunca' : menor
}

console.log(menosDias([10, 40, 20, 50, 30, 5], 80))
```

O resultado:

```text saída
2
```

Aqui é o contrário: enquanto a janela **atinge** a meta, tenta-se encolhê-la. 50 e 30 dão 80 em dois dias.

| Pergunta | Janela |
| --- | --- |
| "Nos últimos 7 dias", "k seguidos" | Fixa |
| "O maior trecho em que..." | Variável: encolhe quando a regra quebra |
| "O menor trecho em que..." | Variável: encolhe enquanto a regra vale |

Na vida real, ela aparece em médias móveis, limites de requisição por minuto e gráficos.

> [!atencao] Negativos quebram a janela variável
>
> O raciocínio "se passou, encolha" supõe que tirar um item **diminui** a soma. Com números negativos, tirar pode aumentar. Nesse caso, use [soma de prefixos](/conceitos/soma-de-prefixos).
