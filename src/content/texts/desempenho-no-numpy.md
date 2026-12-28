> [!definicao]
>
> Desempenho no NumPy tem três perguntas: **quem faz o laço**, **quanto espaço ocupa** e **quantos algarismos eu preciso**. As três se resolvem antes de comprar um computador maior.

> [!analogia] A bandeja do garçom
>
> Vinte copos para a mesa 8. Um garçom leva **um por vez** e faz vinte viagens. Outro põe os vinte na **bandeja** e vai uma vez. O café é o mesmo. O tempo gasto era quase todo de **andar**. Num laço em Python, o computador passa o tempo andando.

```animacao
bandeja-do-garcom-ml
```

## Vetorização e loops

Num `for`, a cada volta, Python pergunta “que tipo de coisa é esta?”, faz uma conta e guarda o resultado. O NumPy pergunta **uma vez** e faz a conta inteira em código compilado.

```py
import numpy as np
from timeit import timeit

x = np.random.default_rng(0).normal(size=500_000)

def com_laco():
    total = 0.0
    for v in x:
        total += v * v
    return total

def vetorizado():
    return x @ x

print("mesmo resultado?", np.isclose(com_laco(), vetorizado()))
t_laco = timeit(com_laco, number=3) / 3
t_vet = timeit(vetorizado, number=100) / 100
print("vetorizado foi mais de 20 vezes mais rápido?", t_laco / t_vet > 20)
```

```text
mesmo resultado? True
vetorizado foi mais de 20 vezes mais rápido? True
```

O tempo exato muda de máquina para máquina. Meça na sua. O `timeit` repete a função e soma, porque uma medida só engana.

Um `if` dentro do laço também tem versão vetorizada:

```py
esperas = np.array([80, 950, 70, 1200])
print(np.where(esperas > 500, "lenta", "ok"))
print(np.clip(esperas, 100, 1000))        # segura dentro de um mínimo e um máximo
```

```text
['ok' 'lenta' 'ok' 'lenta']
[ 100  950  100 1000]
```

> [!sim] Vetorize quando a conta é a mesma para todos
>
> Somar, multiplicar, comparar, filtrar.

> [!nao] Vetorizar a qualquer preço
>
> Se cada passo depende do anterior, ou se a lista tem dez itens, o `for` é mais claro, e ninguém nota a diferença. O `np.vectorize` não ajuda: por dentro, ele é um laço.

## Tempo, memória e precisão numérica

A conta da memória é direta: **quantidade de números × bytes de cada um**.

```py
linhas, colunas = 1_000_000, 200
for tipo in ("float64", "float32", "float16"):
    b = np.dtype(tipo).itemsize
    print(f"{tipo}: {b} bytes por número, {linhas * colunas * b / 1e9:.1f} GB")
```

```text
float64: 8 bytes por número, 1.6 GB
float32: 4 bytes por número, 0.8 GB
float16: 2 bytes por número, 0.4 GB
```

O broadcasting pode criar um array gigante no caminho. A distância entre todos os pares de 50 mil pontos tem 2,5 bilhões de números: 20 GB em `float64`. A saída é fazer **em blocos**, mil linhas por vez.

E o que se perde com menos bytes? Algarismos:

```py
print("float64:", np.float64(1) / 3)
print("float32:", np.float32(1) / 3)
print("16777216 + 1 em float32:", np.float32(16_777_216) + np.float32(1))
print("0.1 + 0.2 == 0.3?", 0.1 + 0.2 == 0.3, "| isclose?", np.isclose(0.1 + 0.2, 0.3))
```

```text
float64: 0.3333333333333333
float32: 0.33333334
16777216 + 1 em float32: 1.6777216e+07
0.1 + 0.2 == 0.3? False | isclose? True
```

O `float32` tem cerca de **7** algarismos confiáveis. Depois de 16.777.216, somar 1 não muda nada. O `float64` tem cerca de **16**.

| Use | Quando |
| --- | --- |
| `float64` | Estatística, somas longas, dúvida |
| `float32` | Redes neurais, embeddings, tabelas enormes |
| `float16` e menores | Placas de vídeo, com cuidado |

Nunca compare decimais com `==`. Use `np.isclose`, que aceita uma folguinha.

## Matrizes esparsas com SciPy

Pense numa tabela com um texto por linha e uma palavra do dicionário por coluna. Cada texto usa 50 palavras das 100 mil. O resto é **zero**. Guardar os zeros é gastar memória para dizer “nada aqui”.

Uma **matriz esparsa** guarda só o que não é zero:

```py
from scipy import sparse

rng = np.random.default_rng(1)
S = sparse.random_array((10_000, 5_000), density=0.002, format="csr", rng=rng)
densa_mb = 10_000 * 5_000 * 8 / 1e6
esparsa_mb = (S.data.nbytes + S.indices.nbytes + S.indptr.nbytes) / 1e6
print("valores guardados:", S.nnz, "de", 10_000 * 5_000)
print(f"densa: {densa_mb:.0f} MB | esparsa: {esparsa_mb:.1f} MB")
print("conta com vetor:", (S @ np.ones(5_000)).shape)
```

```text
valores guardados: 100000 de 50000000
densa: 400 MB | esparsa: 1.2 MB
conta com vetor: (10000,)
```

O formato **CSR** guarda três listas: os valores, a coluna de cada um e onde começa cada linha. Por isso, pegar uma **linha** é rápido. O **CSC** faz o mesmo por coluna.

Ela só compensa quando há **muito** zero, porque cada valor carrega o peso da sua posição. E algumas contas acabam com ela: subtrair a média transforma quase todos os zeros em outro número, e a matriz esparsa deixa de ser esparsa.

> [!atencao] Meça antes de mexer
>
> O trecho lento raramente é o que você imagina. No notebook, `%timeit` mede uma linha. No terminal, `python -m cProfile -s cumtime script.py` lista as funções que mais gastaram. Otimize a primeira da lista e meça de novo.
