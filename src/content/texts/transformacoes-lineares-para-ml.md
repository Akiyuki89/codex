> [!definicao]
>
> Uma **transformação linear** é uma regra que move pontos e pode ser escrita como uma **matriz**. Ela pode girar, esticar, espelhar ou **achatar**. Cada camada de uma rede neural começa com uma dessas.

> [!analogia] A sombra na parede
>
> Segure um boneco diante de uma lanterna. Na parede, aparece a **sombra**: o boneco de 3 dimensões vira um desenho de 2. Girando o boneco, a sombra muda. Em alguns ângulos, você reconhece tudo. Em outros, sobra um risco. A sombra é uma projeção, e **alguma coisa sempre se perde**.

```animacao
sombra-na-parede-ml
```

## Multiplicação e transposição

Pense na matriz como uma máquina com uma regra por saída. Esta estica 2 vezes para o lado e mantém a altura:

```text
| 2  0 |   | 3 |   | 2×3 + 0×4 |   | 6 |
| 0  1 | × | 4 | = | 0×3 + 1×4 | = | 4 |
```

Cada número de saída é um [produto interno](/conceitos/vetores-e-distancias) entre uma **linha** da matriz e o vetor.

```py
import numpy as np

estica = np.array([[2, 0], [0, 1]])
gira = np.array([[0, -1], [1, 0]])        # um quarto de volta
p = np.array([3, 4])

print("estica:           ", estica @ p)
print("gira:             ", gira @ p)
print("estica, depois gira:", gira @ (estica @ p))
print("gira, depois estica:", estica @ (gira @ p))
print("duas máquinas em uma:", (gira @ estica) @ p)
```

```text
estica:            [6 4]
gira:              [-4  3]
estica, depois gira: [-4  6]
gira, depois estica: [-8  3]
duas máquinas em uma: [-4  6]
```

Duas lições:

- **A ordem importa.** Vestir a meia e depois o sapato não é o mesmo que o contrário.
- **Duas máquinas viram uma.** Multiplicar as matrizes junta os passos. Por isso, empilhar camadas só lineares não dá mais poder a uma rede: elas equivalem a uma camada só.

A **transposta**, escrita `Aᵀ` ou `A.T`, troca linhas por colunas. Se `X` tem uma linha por cliente, `X.T` tem uma linha por atributo. Você a verá em `X.T @ X`, que cruza cada atributo com cada outro.

## Base, posto e independência linear

Uma **base** é um conjunto mínimo de direções com que se chega a qualquer ponto. No mapa da cidade, bastam duas: “leste” e “norte”. Se eu acrescentar “nordeste”, não chego a nenhum lugar novo, porque ela já é um pouco de leste e um pouco de norte.

Vetores são **linearmente independentes** quando nenhum pode ser montado com os outros. O **posto** (*rank*) de uma matriz conta quantas direções independentes ela tem.

```py
chat = np.array([2, 0, 5, 1])
email = np.array([1, 3, 0, 2])
X = np.column_stack([chat, email, chat + email])   # a 3ª é a soma das outras
print("colunas:", X.shape[1], "| posto:", np.linalg.matrix_rank(X))
```

```text
colunas: 3 | posto: 2
```

Três colunas e duas informações. Num modelo linear, isso cria um problema: há **infinitas** combinações de pesos com o mesmo resultado, e o peso de cada coluna deixa de ter significado.

Acontece mais do que parece: total ao lado das partes, a mesma medida em metros e em pés, uma coluna para “sim” e outra para “não”.

## Projeção e ortogonalidade

Dois vetores são **ortogonais** quando formam ângulo reto: o produto interno é zero. Andar num deles não muda nada no outro.

**Projetar** é achar, dentro de um espaço menor, o ponto **mais próximo** do original. É a sombra com a lanterna bem de frente. Exemplo: projetar `(3, 4)` na direção `(1, 0)`, que é o chão, dá `(3, 0)`. Sobrou `(0, 4)`, que o chão não consegue representar.

```text
projeção de v na direção u = ((v · u) ÷ (u · u)) × u
```

```py
v, u = np.array([3.0, 4.0]), np.array([2.0, 1.0])
sombra = (v @ u) / (u @ u) * u
resto = v - sombra
print("sombra:", sombra, "| resto:", resto)
print("ângulo reto entre resto e direção?", np.isclose(resto @ u, 0))

for t in (1.5, 2.0, 2.5):        # outros pontos na mesma direção
    print(f"distância até {t} × u: {np.linalg.norm(v - t * u):.3f}")
```

```text
sombra: [4. 2.] | resto: [-1.  2.]
ângulo reto entre resto e direção? True
distância até 1.5 × u: 2.500
distância até 2.0 × u: 2.236
distância até 2.5 × u: 2.500
```

O resto fica em **ângulo reto** com a direção, e nenhum outro ponto da reta fica mais perto. Guarde esta imagem: a [regressão linear](/conceitos/regressao-linear) é exatamente isso. Ela projeta as respostas no espaço que os atributos alcançam, e o que sobra é o **erro**.

> [!sim] Pergunte o que a matriz perde
>
> Se a saída tem menos dimensões que a entrada, pontos diferentes podem cair no mesmo lugar, e não há como voltar. Isso é bom quando o que se perde é ruído, e ruim quando é o sinal.

> [!atencao] O shape conta a história
>
> Uma matriz de shape (saída, entrada) recebe vetores com o tamanho de entrada. Diante de um código com cinco matrizes, escreva os shapes em cima de cada uma antes de tentar entender. Metade das dúvidas some.
