> [!definicao]
>
> Uma árvore de busca só é rápida enquanto é **baixa**. As **balanceadas** se reorganizam sozinhas a cada inserção, para manter os dois lados com alturas parecidas. Assim a busca é **sempre** O(log n). As mais conhecidas são a **AVL** e a **rubro-negra**.

> [!analogia] O móbile do berço
>
> Um móbile pende torto se todos os bichinhos estão de um lado. Você não precisa desmontá-lo: **segura por outro ponto** e deixa o resto girar. O que era filho vira o topo, e o topo antigo desce para o lado. Os bichinhos são os mesmos, na mesma ordem da esquerda para a direita. Só ficou **reto**.

```animacao
mobile-do-berco-js
```

## O problema

```js torta.js
function inserir(n, v) {
  if (!n) return { v, e: null, d: null }
  if (v < n.v) n.e = inserir(n.e, v)
  else n.d = inserir(n.d, v)
  return n
}
const altura = (n) => (n ? 1 + Math.max(altura(n.e), altura(n.d)) : 0)
const montar = (valores) => valores.reduce(inserir, null)

console.log('misturada:', altura(montar([4, 2, 6, 1, 3, 5, 7])), 'andares')
console.log('em ordem: ', altura(montar([1, 2, 3, 4, 5, 6, 7])), 'andares')
```

O resultado:

```text saída
misturada: 3 andares
em ordem:  7 andares
```

Os mesmos sete números. Em ordem crescente, cada um vai para a direita do anterior, e a árvore vira uma **lista**: buscar volta a ser O(n). E dados em ordem são comuns: datas, códigos, nomes de uma planilha.

## A rotação

```text
  1                      2
   \                    / \
    2        →         1   3
     \
      3       gira para a esquerda
```

O 2 sobe, o 1 desce para a esquerda. Da esquerda para a direita, a leitura continua 1, 2, 3: a regra de busca **não quebrou**.

## Uma AVL

Cada nó guarda a sua altura. Depois de inserir, se um lado ficou **dois** andares mais alto que o outro, gira-se:

```js avl.js
const alt = (n) => n?.altura ?? 0
const medir = (n) => ((n.altura = 1 + Math.max(alt(n.e), alt(n.d))), n)

function girarEsquerda(n) {
  const sobe = n.d
  n.d = sobe.e
  sobe.e = medir(n)
  return medir(sobe)
}
function girarDireita(n) {
  const sobe = n.e
  n.e = sobe.d
  sobe.d = medir(n)
  return medir(sobe)
}

function inserir(n, v) {
  if (!n) return { v, e: null, d: null, altura: 1 }
  if (v < n.v) n.e = inserir(n.e, v)
  else n.d = inserir(n.d, v)
  medir(n)

  const diferenca = alt(n.e) - alt(n.d)
  if (diferenca > 1) {
    if (alt(n.e.e) < alt(n.e.d)) n.e = girarEsquerda(n.e)
    console.log(`  ${n.v} torto: gira para a direita`)
    return girarDireita(n)
  }
  if (diferenca < -1) {
    if (alt(n.d.d) < alt(n.d.e)) n.d = girarDireita(n.d)
    console.log(`  ${n.v} torto: gira para a esquerda`)
    return girarEsquerda(n)
  }
  return n
}

const desenhar = (n) => (n ? (n.e || n.d ? `${n.v}(${desenhar(n.e)} ${desenhar(n.d)})` : `${n.v}`) : '-')

let raiz = null
for (const v of [1, 2, 3, 4, 5, 6, 7]) {
  raiz = inserir(raiz, v)
  console.log(`entrou ${v}:`, desenhar(raiz))
}
console.log('andares:', raiz.altura)
```

O resultado:

```text saída
entrou 1: 1
entrou 2: 1(- 2)
  1 torto: gira para a esquerda
entrou 3: 2(1 3)
entrou 4: 2(1 3(- 4))
  3 torto: gira para a esquerda
entrou 5: 2(1 4(3 5))
  2 torto: gira para a esquerda
entrou 6: 4(2(1 3) 5(- 6))
  5 torto: gira para a esquerda
entrou 7: 4(2(1 3) 6(5 7))
andares: 3
```

Leia `2(1 3)` como "2 no topo, com 1 à esquerda e 3 à direita". Os mesmos números em ordem, e no fim a árvore está **perfeita**, com três andares.

Cada giro muda poucas setas: é O(1). Na inserção, um conserto no caminho de volta já resolve.

## A rubro-negra

Em vez de medir alturas, ela pinta cada nó de **vermelho** ou **preto**, com regras: um vermelho não pode ter filho vermelho, e todo caminho da raiz ao fim passa pelo **mesmo número de pretos**. Disso resulta que o lado mais longo tem no máximo o **dobro** do mais curto.

| | AVL | Rubro-negra |
| --- | --- | --- |
| Regra | Alturas diferem em até 1 | Cores |
| Altura | Menor | Até o dobro do ideal |
| Busca | Um pouco mais rápida | Muito boa |
| Inserir e remover | Mais giros | Menos giros |
| Onde aparece | Consultas frequentes | `TreeMap` do Java, `std::map` do C++ |

O JavaScript não traz nenhuma das duas. O `Map` é uma tabela hash, e não mantém as chaves em ordem de valor.

> [!nao] No banco de dados, outra forma
>
> Índices de bancos usam a **árvore B**, em que cada nó tem centenas de filhos. Cada andar é uma leitura no disco, e com tantos filhos, três ou quatro andares dão conta de milhões de linhas.

> [!atencao] Você raramente vai escrever uma
>
> Para manter dados em ordem em JavaScript, uma lista ordenada e [busca binária](/conceitos/busca-binaria) resolvem até dezenas de milhares de itens. Acima disso, use uma biblioteca testada. O código de **remover** de uma árvore balanceada é mais delicado que o de inserir, e não foi mostrado aqui.
