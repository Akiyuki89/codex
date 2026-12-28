> [!definicao]
>
> Um **array** do **NumPy** é uma grade de números **todos do mesmo tipo**. Quase toda biblioteca de ML em Python recebe e devolve arrays, ou algo que se comporta como um.

> [!analogia] A cartela de ovos
>
> Uma cartela tem um **formato**: 5 fileiras de 6. Todos os lugares são **iguais** e só aceitam ovo. Você diz “fileira 2, lugar 4” e acha na hora, sem procurar. Uma lista de Python é uma sacola: cabe de tudo, e achar algo dá mais trabalho.

```animacao
cartela-de-ovos-ml
```

## Shape, dtype e eixos

```py
import numpy as np

# 3 clientes (linhas) x 4 dias (colunas): chamados abertos
chamados = np.array([[2, 0, 1, 3],
                     [5, 4, 6, 5],
                     [0, 0, 1, 0]])
print("shape:", chamados.shape)
print("dtype:", chamados.dtype)
print("dimensões:", chamados.ndim, "| números:", chamados.size)
```

```text
shape: (3, 4)
dtype: int64
dimensões: 2 | números: 12
```

- **`shape`**: o tamanho de cada dimensão. Aqui, 3 linhas por 4 colunas.
- **`dtype`**: o tipo de cada número. `int64` é um inteiro de 64 bits. `float32` e `float64` guardam casas decimais.

Um **eixo** (*axis*) é uma dimensão. O eixo 0 desce pelas linhas, e o eixo 1 anda pelas colunas. Quem começa sempre tropeça aqui. A regra que ajuda: **o eixo que você passa é o que some**.

```py
print("sem eixo:", chamados.sum())
print("axis=0:  ", chamados.sum(axis=0), "somem as linhas, sobra 1 por dia")
print("axis=1:  ", chamados.sum(axis=1), "somem as colunas, sobra 1 por cliente")
```

```text
sem eixo: 27
axis=0:   [7 4 8 8] somem as linhas, sobra 1 por dia
axis=1:   [ 6 20  1] somem as colunas, sobra 1 por cliente
```

Em ML, a convenção é uma **linha por amostra** e uma **coluna por atributo**. Um lote de 32 fotos coloridas de 28 por 28 costuma ter shape `(32, 3, 28, 28)` no PyTorch: lote, cor, altura, largura.

## Slicing, máscaras e indexação avançada

**Fatiar** (*slicing*) usa `início:fim`, sem incluir o fim, um para cada eixo:

```py
print(chamados[1, 2])       # linha 1, coluna 2
print(chamados[:, 0])       # todas as linhas, primeira coluna
print(chamados[0:2, -2:])   # 2 primeiros clientes, 2 últimos dias
```

```text
6
[2 5 0]
[[1 3]
 [6 5]]
```

Uma **máscara** é um array de verdadeiro e falso. Ela diz quem fica:

```py
total = chamados.sum(axis=1)
muitos = total > 5
print(muitos)
print(chamados[muitos])
print("dias com zero:", (chamados == 0).sum())
```

```text
[ True  True False]
[[2 0 1 3]
 [5 4 6 5]]
dias com zero: 4
```

Para juntar condições, use `&` (e), `|` (ou), com cada parte entre parênteses: `(total > 5) & (total < 30)`. As palavras `and` e `or` não funcionam com arrays.

Na **indexação avançada**, você passa uma lista de posições, na ordem que quiser, com repetição se quiser:

```py
ordem = np.argsort(-total)          # posições, do maior total para o menor
print("ordem:", ordem)
print(chamados[ordem])
print(chamados[[0, 1, 2], [3, 0, 2]])   # pares: (0,3), (1,0), (2,2)
```

```text
ordem: [1 0 2]
[[5 4 6 5]
 [2 0 1 3]
 [0 0 1 0]]
[3 5 1]
```

O `argsort` devolve as **posições** que ordenariam o array. É com ele que se escolhem “os 20 mais urgentes”.

## Views, cópias e layout em memória

Uma fatia não copia os números. Ela é uma ***view***, uma **janela** para o mesmo pedaço de memória. É rápido e perigoso:

```py
janela = chamados[0]            # fatia: view
copia = chamados[0].copy()      # cópia de verdade
filtro = chamados[total > 5]    # máscara: sempre cópia

janela[0] = 99
filtro[0, 0] = -1
print(chamados)
print("copia:", copia, "| janela divide memória?", np.shares_memory(janela, chamados))
```

```text
[[99  0  1  3]
 [ 5  4  6  5]
 [ 0  0  1  0]]
copia: [2 0 1 3] | janela divide memória? True
```

O 99 entrou na tabela original. O -1 não, porque a máscara tinha feito uma cópia.

Por que a fatia é de graça? Porque a memória do computador é uma **fila única** de números. O array guarda essa fila e a receita de como andar nela:

```py
m = np.arange(12).reshape(3, 4)
print(m.ravel())
print("bytes para descer uma linha e andar uma coluna:", m.strides)
print("transposta:", m.T.shape, m.T.strides)
```

```text
[ 0  1  2  3  4  5  6  7  8  9 10 11]
bytes para descer uma linha e andar uma coluna: (32, 8)
transposta: (4, 3) (8, 32)
```

Cada número ocupa 8 bytes. Para andar uma coluna, pula 8. Para descer uma linha, pula 32, que são quatro números. **Transpor** só troca a receita, sem mover nenhum número. Por isso, é instantâneo.

O padrão do NumPy guarda **linha após linha** (ordem C). Percorrer na ordem em que os números estão guardados é mais rápido, porque o processador traz os vizinhos junto.

> [!sim] Confira o shape o tempo todo
>
> Um `print(x.shape)` antes e depois de cada passo acha a maioria dos erros. Muitos defeitos em ML são um array de `(100,)` onde se esperava `(100, 1)`.

> [!nao] Alterar um array que veio de fora
>
> Se a sua função vai mudar os valores, comece com `x = x.copy()`. Quem chamou agradece.

> [!atencao] Um array inteiro não vira decimal sozinho
>
> Num array `int64`, escrever `a[0] = 2.9` guarda **2**, sem aviso. O dtype manda. Se vai haver casas decimais, crie com `dtype=float` ou converta com `.astype(float)`.
