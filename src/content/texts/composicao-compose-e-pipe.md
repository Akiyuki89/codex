> [!definicao]
>
> **Compor** funções é ligá-las em fila: o resultado da primeira vira a entrada da segunda, e assim por diante. **`pipe`** e **`compose`** são os nomes de duas funções curtas, que você mesmo escreve ou importa, para montar essa fila.

> [!analogia] A linha de produção do picolé
>
> O suco entra na primeira máquina e sai **coado**. Cai na segunda e sai **adoçado**. Cai na terceira e sai **congelado**. Nenhuma máquina sabe das outras: cada uma recebe algo e entrega algo. Para mudar a receita, a Bia troca **uma** máquina de lugar, e o resto da linha continua igual.

```animacao
linha-de-picole-js
```

## O problema: ler de dentro para fora

Queremos transformar o que o cliente digitou em um nome apresentável:

```js dentro.js
const aparar = (t) => t.trim()
const minusculas = (t) => t.toLowerCase()
const inicialMaiuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1)

console.log(inicialMaiuscula(minusculas(aparar('  aNA  '))))
```

O resultado:

```text saída
Ana
```

Funciona, e se lê **ao contrário**: a primeira a rodar é a última da linha, lá no meio dos parênteses. Com seis passos, ninguém entende.

## pipe: na ordem da leitura

```js pipe.js
const pipe = (...funcoes) => (valor) => funcoes.reduce((atual, f) => f(atual), valor)

const aparar = (t) => t.trim()
const minusculas = (t) => t.toLowerCase()
const inicialMaiuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1)

const arrumarNome = pipe(aparar, minusculas, inicialMaiuscula)

console.log(arrumarNome('  aNA  '))
console.log(['  RUI', 'eVa '].map(arrumarNome))
```

O resultado:

```text saída
Ana
[ 'Rui', 'Eva' ]
```

A linha do `pipe` é um `reduce`: começa com o valor e, a cada função, troca o valor pelo que ela devolveu. Passo a passo com `'  aNA  '`:

| Passo | Função | Entra | Sai |
| --- | --- | --- | --- |
| 1 | `aparar` | `'  aNA  '` | `'aNA'` |
| 2 | `minusculas` | `'aNA'` | `'ana'` |
| 3 | `inicialMaiuscula` | `'ana'` | `'Ana'` |

## compose: a ordem da matemática

```js compose.js
const compose = (...funcoes) => (valor) => funcoes.reduceRight((atual, f) => f(atual), valor)

const dobro = (n) => n * 2
const maisUm = (n) => n + 1

console.log(compose(maisUm, dobro)(5))
console.log(compose(dobro, maisUm)(5))
```

O resultado:

```text saída
11
12
```

`compose` começa pela **última**. `compose(maisUm, dobro)(5)` é o mesmo que `maisUm(dobro(5))`: dobra, dá 10, soma 1, dá 11. Trocando a ordem, dá 12. A ordem **importa**.

| | `pipe` | `compose` |
| --- | --- | --- |
| Começa por | A primeira | A última |
| Parece com | Uma lista de passos | A escrita da matemática |
| Mais comum em | Código novo | Bibliotecas antigas, como o Redux |

## Quando uma função pede dois valores

Cada etapa recebe **um** valor. Se a função precisa de mais, prepare-a antes com [currying](/conceitos/currying-em-javascript):

```js preparar.js
const pipe = (...fs) => (v) => fs.reduce((a, f) => f(a), v)

const comDesconto = (porcento) => (preco) => preco * (1 - porcento / 100)
const comTaxa = (taxa) => (preco) => preco + taxa
const emReais = (preco) => `R$ ${preco.toFixed(2).replace('.', ',')}`

const precoFinal = pipe(comDesconto(10), comTaxa(2), emReais)
console.log(precoFinal(50))
```

O resultado:

```text saída
R$ 47,00
```

## Espiar o meio do caminho

Uma função que mostra o valor e o devolve sem mexer serve de janelinha:

```js espiar.js
const pipe = (...fs) => (v) => fs.reduce((a, f) => f(a), v)
const espiar = (nome) => (v) => {
  console.log(`[${nome}]`, v)
  return v
}

pipe((n) => n * 2, espiar('depois de dobrar'), (n) => n + 1, espiar('no fim'))(5)
```

O resultado:

```text saída
[depois de dobrar] 10
[no fim] 11
```

> [!nao] E o operador de pipeline?
>
> Existe uma proposta para escrever `valor |> f(%)` direto na linguagem. Em janeiro de 2027 ela continuava no estágio 2 do comitê, sem data para chegar. Nenhum navegador a entende sem tradução.

> [!atencao] Uma etapa assíncrona quebra a fila
>
> Se uma função devolve uma Promise, a seguinte recebe **a Promise**, e não o valor. Para esse caso é preciso um `pipe` que espere: `(v) => fs.reduce((p, f) => p.then(f), Promise.resolve(v))`.
