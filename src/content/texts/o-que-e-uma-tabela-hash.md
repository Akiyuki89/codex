> [!definicao]
>
> Uma **tabela hash** guarda pares de **chave e valor** em uma lista de gavetas. Quem decide a gaveta é uma **função de hash**: uma conta que recebe a chave e devolve sempre o mesmo número. Para encontrar algo, faz-se a conta de novo e abre-se **direto** a gaveta.

> [!analogia] O guarda-volumes por sobrenome
>
> No guarda-volumes há 26 prateleiras, uma por letra. A bolsa do **Silva** vai para a prateleira S. Na volta, ninguém revira o depósito: "Silva? Prateleira S". A regra "primeira letra do sobrenome" é a função de hash. E quando chegam Silva, Souza e Santos? Ficam **na mesma prateleira**, e ali é preciso olhar etiqueta por etiqueta. São poucas.

```animacao
prateleiras-por-letra-js
```

## A conta que escolhe a gaveta

```js hash.js
function gaveta(chave, total) {
  let h = 0
  for (const letra of chave) h = (h * 31 + letra.codePointAt(0)) % 1_000_003
  return h % total
}

for (const sabor of ['uva', 'coco', 'menta', 'figo', 'uva']) {
  console.log(sabor.padEnd(6), '→ gaveta', gaveta(sabor, 8))
}
```

O resultado:

```text saída
uva    → gaveta 0
coco   → gaveta 7
menta  → gaveta 6
figo   → gaveta 2
uva    → gaveta 0
```

A conta mistura o código de cada letra. Três coisas importam:

1. **A mesma chave dá sempre a mesma gaveta.** Veja o `uva` nas duas pontas.
2. **Espalha bem.** Sabores parecidos devem cair longe um do outro.
3. **É rápida.** Ela roda a cada leitura e a cada escrita.

Não dá para fazer o caminho de volta: pela gaveta, não se sabe a chave. Por isso a chave é guardada **junto** com o valor.

## O que muda na busca

```js comparar.js
const pares = Array.from({ length: 100_000 }, (_, i) => [`pedido-${i}`, i])
const mapa = new Map(pares)

let olhados = 0
pares.find(([chave]) => (olhados++, chave === 'pedido-99999'))
console.log('na lista, olhou', olhados, 'pares')
console.log('no Map:', mapa.get('pedido-99999'))

const medir = (f) => {
  const t = performance.now()
  for (let i = 0; i < 200; i++) f()
  return performance.now() - t
}
const lista = medir(() => pares.find(([c]) => c === 'pedido-99999'))
const hash = medir(() => mapa.get('pedido-99999'))
console.log('Map mais de 50 vezes mais rápido?', lista > hash * 50)
```

O resultado:

```text saída
na lista, olhou 100000 pares
no Map: 99999
Map mais de 50 vezes mais rápido? true
```

| | Lista de pares | Tabela hash |
| --- | --- | --- |
| Buscar por chave | O(n) | O(1) em média |
| Inserir | O(1) no fim | O(1) em média |
| Remover por chave | O(n) | O(1) em média |
| Pior caso da busca | O(n) | O(n), se tudo cair na mesma gaveta |
| Buscar "entre 10 e 20" | O(n) | Não ajuda |

A última linha é o preço: o hash **embaralha**. Vizinhos de valor moram em gavetas distantes. Para faixas e ordem, use uma lista ordenada ou uma árvore.

## No JavaScript

- **`Map` e `Set`** são tabelas hash que também lembram a ordem de chegada.
- **Objetos** comuns usam outras técnicas enquanto são pequenos e estáveis, e viram tabela quando você acrescenta e apaga muitas chaves.
- O padrão da linguagem não cita "hash": exige apenas que o acesso, em média, não cresça na mesma proporção que a coleção.

```ramos
Preciso de uma tabela hash?
Vou buscar muitas vezes por uma chave -> Map
Só quero saber se existe -> Set
Preciso do menor, do maior ou de uma faixa -> lista ordenada ou árvore
São cinco itens -> qualquer coisa serve
```

> [!atencao] Hash de tabela não protege senha
>
> O mesmo nome aparece em segurança, e o objetivo é outro. Ali, a conta precisa ser difícil de forjar e, para senhas, **lenta** de propósito. Uma função como a desta página se quebra em segundos. Nunca a use para proteger nada.
