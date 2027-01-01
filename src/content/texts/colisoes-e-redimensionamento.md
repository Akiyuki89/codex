> [!definicao]
>
> Uma **colisão** acontece quando duas chaves diferentes dão a **mesma gaveta**. Não é defeito: há infinitas chaves e poucas gavetas. **Redimensionar** é aumentar o número de gavetas antes que elas fiquem cheias demais.

> [!analogia] Aniversários na sala
>
> Em uma sala com 23 pessoas, a chance de duas fazerem aniversário **no mesmo dia** já passa da metade. Há 365 dias e só 23 pessoas, e mesmo assim coincide. Com as gavetas é igual: muito antes de encher, duas chaves se encontram. Então não se trata de evitar, e sim de **conviver** e de mudar para uma sala maior na hora certa.

```animacao
duas-chaves-uma-gaveta-js
```

## Coincidências chegam cedo

```js aniversario.js
let semCoincidir = 1
for (let pessoas = 1; pessoas <= 50; pessoas++) {
  semCoincidir *= (365 - (pessoas - 1)) / 365
  if ([10, 23, 50].includes(pessoas)) {
    console.log(pessoas, 'pessoas:', ((1 - semCoincidir) * 100).toFixed(0) + '%')
  }
}
```

O resultado:

```text saída
10 pessoas: 12%
23 pessoas: 51%
50 pessoas: 97%
```

## Duas maneiras de resolver

**Encadear**: cada gaveta guarda uma lista. É o que fizemos em [implementar uma tabela hash](/conceitos/implementar-uma-tabela-hash).

**Endereçamento aberto**: cada gaveta guarda **um** par. Se estiver ocupada, tenta-se a seguinte:

```js aberto.js
const TOTAL = 8
const gavetas = Array(TOTAL).fill(null)
const casa = (chave) => chave % TOTAL

function por(chave, valor) {
  let i = casa(chave)
  const visitadas = [i]
  while (gavetas[i] && gavetas[i][0] !== chave) visitadas.push((i = (i + 1) % TOTAL))
  gavetas[i] = [chave, valor]
  console.log(`chave ${chave}: gavetas`, visitadas.join(' → '))
}

por(3, 'uva')
por(11, 'coco')
por(19, 'menta')
por(4, 'figo')
console.log(gavetas.map((g) => g?.[0] ?? '-').join(' '))
```

O resultado:

```text saída
chave 3: gavetas 3
chave 11: gavetas 3 → 4
chave 19: gavetas 3 → 4 → 5
chave 4: gavetas 4 → 5 → 6
- - - 3 11 19 4 -
```

3, 11 e 19 dão resto 3 na divisão por 8. Cada uma foi empurrada para a frente. E a chave 4, que tinha casa própria, encontrou o lugar tomado e foi parar na 6. Amontoados atraem mais amontoados.

| | Encadear | Endereçamento aberto |
| --- | --- | --- |
| Cada gaveta tem | Uma lista | Um par |
| Aguenta ficar cheia | Piora aos poucos | Piora muito perto de 100% |
| Memória | Listas extras | Um bloco só, mais rápido de ler |
| Apagar | Direto | Precisa de uma marca de "já houve algo aqui" |

## A hora de crescer

O **fator de carga** é itens ÷ gavetas. Quando passa de um limite, comum em 0,75, dobra-se o móvel. E **todos** precisam ser guardados de novo, porque a conta tem o total de gavetas no meio:

```js crescer.js
let gavetas = Array.from({ length: 4 }, () => [])
const mostrar = () => console.log(gavetas.map((g) => `[${g.join(' ')}]`).join(' '))

function por(chave) {
  gavetas[chave % gavetas.length].push(chave)
  const itens = gavetas.flat().length
  mostrar()
  if (itens / gavetas.length > 0.75) {
    const todas = gavetas.flat()
    gavetas = Array.from({ length: gavetas.length * 2 }, () => [])
    for (const c of todas) gavetas[c % gavetas.length].push(c)
    console.log('carga acima de 0,75: dobrou')
    mostrar()
  }
}

for (const chave of [1, 5, 9, 6]) por(chave)
```

O resultado:

```text saída
[] [1] [] []
[] [1 5] [] []
[] [1 5 9] [] []
[] [1 5 9] [6] []
carga acima de 0,75: dobrou
[] [1 9] [] [] [] [5] [6] []
```

1, 5 e 9 dividiam a mesma gaveta. Com oito, o 5 ganhou a dele. Mudar tudo custa O(n), e acontece tão pouco que, na média, cada inserção continua O(1). É o [custo amortizado](/conceitos/custo-amortizado).

## Quando alguém provoca colisões

Se um programa usa uma conta conhecida, uma pessoa mal-intencionada pode enviar milhares de chaves que caem **todas** na mesma gaveta. Cada busca vira O(n), e o servidor trava. Por isso os motores modernos misturam à conta um número **sorteado** a cada execução. Com o `Map`, essa proteção já vem pronta. Com a sua tabela, não.

> [!atencao] O tamanho da tabela não é detalhe
>
> Com 8 gavetas e chaves que são todas múltiplas de 8, tudo cai na gaveta zero. Por isso a função de hash **mistura** os números antes de dividir, e muitas tabelas usam um número primo de gavetas.
