> [!definicao]
>
> A **distância de edição** entre dois textos é o **menor número de mudanças** para transformar um no outro. Cada mudança é uma de três: **trocar** uma letra, **pôr** uma letra ou **tirar** uma letra. Também se chama distância de Levenshtein.

> [!analogia] Corrigir a plaquinha
>
> A Bia encomendou a plaquinha "menta" e veio "**n**ent**r**a". Com letras de encaixe, ela conta os gestos: **troca** o `n` pelo `m`, **tira** o `r`. Dois gestos. Dava para arrancar tudo e montar de novo, com mais de dez. Interessa o **mínimo**.

```animacao
corrigir-a-plaquinha-js
```

## A tabela

Cada casa responde: "quanto custa transformar **este começo** naquele começo?". E só depende de três vizinhas:

```js distancia.js
function distancia(a, b, mostrar = false) {
  const t = Array.from({ length: a.length + 1 }, (_, l) => [l])
  for (let c = 0; c <= b.length; c++) t[0][c] = c

  for (let l = 1; l <= a.length; l++) {
    for (let c = 1; c <= b.length; c++) {
      const igual = a[l - 1] === b[c - 1]
      t[l][c] = igual
        ? t[l - 1][c - 1]
        : 1 + Math.min(t[l - 1][c - 1], t[l - 1][c], t[l][c - 1])
    }
  }
  if (mostrar) {
    console.log('    ' + [...b].join(' '))
    t.forEach((linha, l) => console.log((l ? a[l - 1] : ' ') + ' ' + linha.join(' ')))
  }
  return t[a.length][b.length]
}

console.log('distância:', distancia('nentra', 'menta', true))
```

O resultado:

```text saída
    m e n t a
  0 1 2 3 4 5
n 1 1 2 2 3 4
e 2 2 1 2 3 4
n 3 3 2 1 2 3
t 4 4 3 2 1 2
r 5 5 4 3 2 2
a 6 6 5 4 3 2
distância: 2
```

Como ler:

- A **primeira linha** é transformar "nada" em `m`, `me`, `men`...: pôr 1, 2, 3 letras.
- Letras iguais: copia o número da **diagonal**, sem custo.
- Letras diferentes: 1 mais a **menor** das três vizinhas. Diagonal é trocar, acima é tirar, à esquerda é pôr.
- A resposta está no **canto de baixo**, à direita.

É [programação dinâmica](/conceitos/programacao-dinamica): resolver os pedaços pequenos uma vez e reaproveitá-los. Testar todas as sequências de mudanças levaria um tempo exponencial.

## "Você quis dizer...?"

```js sugerir.js
function distancia(a, b) {
  let linha = Array.from({ length: b.length + 1 }, (_, c) => c)
  for (let l = 1; l <= a.length; l++) {
    const nova = [l]
    for (let c = 1; c <= b.length; c++) {
      nova[c] = a[l - 1] === b[c - 1] ? linha[c - 1] : 1 + Math.min(linha[c - 1], linha[c], nova[c - 1])
    }
    linha = nova
  }
  return linha.at(-1)
}

const sabores = ['baunilha', 'chocolate', 'pistache', 'morango', 'menta']

function sugerir(digitado) {
  const [melhor] = sabores
    .map((s) => ({ s, d: distancia(digitado, s) }))
    .sort((a, b) => a.d - b.d)
  return melhor.d <= 2 ? `Você quis dizer "${melhor.s}"?` : 'Não temos nada parecido'
}

console.log(sugerir('xocolate'))
console.log(sugerir('pistaxe'))
console.log(sugerir('abacaxi'))
```

O resultado:

```text saída
Você quis dizer "chocolate"?
Você quis dizer "pistache"?
Não temos nada parecido
```

Esta versão guarda só **duas linhas** da tabela, porque cada uma depende apenas da anterior. O espaço cai de O(n × m) para O(m).

O limite de 2 é uma escolha. Para palavras curtas, use 1: com 2, "uva" e "ovo" seriam "parecidas".

| Uso | Observação |
| --- | --- |
| Corretor ortográfico | Junto com a frequência das palavras |
| Achar cadastros repetidos | "Jose Silva" e "José da Silva" |
| Comparar arquivos, como o Git | Usa uma ideia irmã, a [maior subsequência comum](/conceitos/maior-subsequencia-comum) |
| Comparar DNA | Com custos diferentes para cada mudança |

> [!atencao] Caro em listas grandes
>
> Comparar o que foi digitado com cem mil produtos, a cada tecla, pesa. Filtre antes, por exemplo pela primeira letra ou pelo tamanho, e limpe acentos e maiúsculas: `Açaí` e `acai` têm distância 3 sem a limpeza.
