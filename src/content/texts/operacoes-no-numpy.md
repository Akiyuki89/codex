> [!definicao]
>
> No NumPy, uma **operação vetorizada** faz a mesma conta em **todos** os números de uma vez. `preco * 1.1` reajusta a tabela inteira. O **broadcasting** é a regra que permite misturar arrays de tamanhos diferentes.

> [!analogia] O carimbo
>
> Você tem uma pilha de folhas e **um** carimbo com quatro campos. Não precisa fabricar um carimbo por folha: o mesmo passa em **todas**. Só não dá se a folha tiver três campos e o carimbo, quatro. Aí ele não encaixa.

```animacao
carimbo-em-todas-ml
```

## Broadcasting e reduções

O caso mais comum em ML: tirar a média de cada coluna.

```py
import numpy as np

X = np.array([[8.0, 100.0],
              [6.0, 300.0],
              [10.0, 200.0]])      # 3 amostras, 2 atributos

media = X.mean(axis=0)              # redução: 3 linhas viram 1
print("media:", media, media.shape)
print(X - media)                    # (3, 2) menos (2,)
```

```text
media: [  8. 200.] (2,)
[[   0. -100.]
 [  -2.  100.]
 [   2.    0.]]
```

Uma **redução** diminui o array: soma, média, máximo, desvio. E o `X - media` “carimbou” a média em cada linha.

A regra do encaixe: alinhe os shapes **pela direita**. Cada par de tamanhos precisa ser **igual** ou ter **1**.

```text
X      (3, 2)          X      (3, 2)
media     (2,)  serve  total  (3,)    não serve: 2 com 3
```

```py
total = X.sum(axis=1)               # um número por linha: shape (3,)
print(X / total)
```

```text
ValueError: operands could not be broadcast together with shapes (3,2) (3,)
```

Para dividir cada **linha** pelo seu total, o total precisa ser uma coluna, `(3, 1)`. O `keepdims=True` mantém a dimensão com tamanho 1:

```py
total = X.sum(axis=1, keepdims=True)
print(total.shape)
print((X / total).round(3))
```

```text
(3, 1)
[[0.074 0.926]
 [0.02  0.98 ]
 [0.048 0.952]]
```

> [!nao] Confiar só porque não deu erro
>
> Se a tabela fosse 3 por 3, a divisão errada **passaria**, dividindo pela pessoa errada. Broadcasting não sabe a sua intenção. Confira o shape e refaça uma linha à mão.

## Produto matricial e einsum

O `*` multiplica posição por posição. O `@` faz o **produto matricial**: multiplica **e soma**. É a conta de um modelo linear, atributo vezes peso, tudo somado:

```py
pesos = np.array([2.0, 0.01])
print("com *:", (X * pesos).tolist())
print("com @:", X @ pesos)
print("à mão, 1ª linha:", 8.0 * 2.0 + 100.0 * 0.01)
```

```text
com *: [[16.0, 1.0], [12.0, 3.0], [20.0, 2.0]]
com @: [17. 15. 22.]
à mão, 1ª linha: 17.0
```

Para o `@`, os tamanhos **do meio** precisam bater: `(3, 2) @ (2,)` dá `(3,)`, e `(3, 2) @ (2, 5)` dá `(3, 5)`.

O **`einsum`** faz qualquer combinação dessas, escrita com letras. Cada letra é um eixo. **Letra que não aparece depois da seta é somada**:

```py
print(np.einsum("la,a->l", X, pesos))       # igual a X @ pesos
print(np.einsum("la->a", X))                # soma por coluna
print(np.einsum("la,la->l", X, X))          # linha com ela mesma: soma dos quadrados
```

```text
[17. 15. 22.]
[ 24. 600.]
[10064. 90036. 40100.]
```

Leia o primeiro assim: “X tem linha e atributo, os pesos têm atributo, quero um número por linha”. O `einsum` parece estranho no começo e fica valioso com três ou mais dimensões, como na [atenção dos Transformers](/conceitos/atencao-em-transformers).

## Geradores pseudoaleatórios

**Pseudoaleatório** quer dizer “parece sorteio, mas sai de uma conta”. Crie um gerador com semente e use os métodos dele:

```py
rng = np.random.default_rng(42)
print("uniforme:   ", rng.uniform(0, 1, 3).round(2))
print("normal:     ", rng.normal(loc=100, scale=15, size=3).round(1))
print("inteiros:   ", rng.integers(1, 7, 5))
print("sem repetir:", rng.choice(10, size=4, replace=False))
print("embaralhar: ", rng.permutation(5))
```

```text
uniforme:    [0.77 0.44 0.86]
normal:      [114.1  70.7  80.5]
inteiros:    [5 5 5 5 4]
sem repetir: [4 5 0 6]
embaralhar:  [0 3 4 2 1]
```

- **`uniform`**: qualquer valor da faixa, todos com a mesma chance.
- **`normal`**: em volta de 100, quase sempre a menos de 30 de distância.
- **`integers(1, 7)`**: de 1 a **6**. O fim não entra. Quatro números 5 em cinco dados parecem trapaça, e são só acaso: poucos sorteios enganam.
- **`permutation`**: posições embaralhadas, boas para separar treino e teste.

Rode de novo com a mesma semente, e sai tudo igual. Você verá muito código com `np.random.seed(42)` e `np.random.rand()`. É a forma antiga, com um gerador só para o programa inteiro. Ela ainda funciona, e a nova evita que um sorteio atrapalhe o outro.

Para trabalhos independentes, crie “filhos” do gerador:

```py
filhos = np.random.default_rng(42).spawn(2)
print([f.integers(0, 100, 3).tolist() for f in filhos])
```

```text
[[49, 91, 58], [7, 46, 18]]
```

> [!atencao] Embaralhe os dois juntos
>
> Embaralhar `X` e depois embaralhar `y` separa cada exemplo da sua resposta, e nenhum erro aparece. O modelo só fica ruim. Sorteie uma `ordem = rng.permutation(len(X))` e aplique a mesma nos dois: `X[ordem]` e `y[ordem]`.
