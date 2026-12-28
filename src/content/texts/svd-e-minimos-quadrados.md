> [!definicao]
>
> **Decompor** uma matriz é escrevê-la como produto de matrizes mais simples, que mostram o que ela faz. A mais usada em ML é a **SVD**, a *decomposição em valores singulares*, que separa a tabela em **camadas por ordem de importância**.

> [!analogia] Assobiar a música
>
> Uma orquestra tem sessenta instrumentos. Você **assobia** a melodia, e todo mundo reconhece. Acrescente o baixo, e melhora. A cada camada, fica mais fiel, e as últimas quase não fazem diferença. A SVD acha, sozinha, qual é a **melodia** da tabela.

```animacao
assobiar-a-musica-ml
```

## Autovalores e autovetores

Uma matriz quadrada move quase todo ponto para outra direção. Algumas direções são especiais: a matriz só as **estica**. São os **autovetores** (*eigenvectors*), e o quanto estica é o **autovalor**.

```text
A × v = λ × v        λ (lambda) é o autovalor de v
```

```py
import numpy as np

A = np.array([[2.0, 1.0],
              [1.0, 2.0]])
for v in ([1, 1], [1, -1], [1, 0]):
    print(v, "→", A @ np.array(v))

valores, vetores = np.linalg.eigh(A)      # eigh: para matriz simétrica
print("autovalores:", valores)
```

```text
[1, 1] → [3. 3.]
[1, -1] → [ 1. -1.]
[1, 0] → [2. 1.]
autovalores: [1. 3.]
```

`(1, 1)` virou `(3, 3)`: mesma direção, três vezes maior. `(1, -1)` ficou igual. Já `(1, 0)` mudou de direção, então não é autovetor.

Para que serve? Aplique a máquina muitas vezes, e o autovetor de maior autovalor **domina** tudo. Isso explica desde o crescimento de populações até por que certas redes neurais explodem no treino.

## SVD e aproximação de baixo posto

Autovetores pedem matriz quadrada. A **SVD** serve para **qualquer** tabela:

```text
X = U × S × Vᵀ
```

- **`U`**: quanto cada **linha** participa de cada camada.
- **`S`**: a **força** de cada camada, da maior para a menor. São os *valores singulares*.
- **`Vᵀ`**: quais **colunas** formam cada camada.

Veja uma tabela em que os clientes compram seguindo dois gostos:

```py
# colunas: cartas de fogo, dragão, água, sereia
X = np.array([[5, 4, 0, 1],
              [4, 5, 1, 0],
              [0, 1, 5, 4],
              [1, 0, 4, 5],
              [3, 3, 3, 3]], dtype=float)

U, s, Vt = np.linalg.svd(X, full_matrices=False)
print("forças:", s.round(2))

for k in (1, 2, 3):
    aprox = U[:, :k] * s[:k] @ Vt[:k]
    print(f"{k} camada(s): erro {np.linalg.norm(X - aprox):.2f}")
print((U[:, :2] * s[:2] @ Vt[:2]).round(1))
```

```text
forças: [11.66  8.    2.    0.  ]
1 camada(s): erro 8.25
2 camada(s): erro 2.00
3 camada(s): erro 0.00
[[4.5 4.5 0.5 0.5]
 [4.5 4.5 0.5 0.5]
 [0.5 0.5 4.5 4.5]
 [0.5 0.5 4.5 4.5]
 [3.  3.  3.  3. ]]
```

Com 2 camadas das 4, a tabela já fica muito parecida com a original. A primeira camada é “compra muito ou pouco”. A segunda é “fogo contra água”. Ninguém deu esses nomes: a SVD achou as direções, e o sentido é interpretação nossa.

Ficar com as `k` primeiras camadas se chama **aproximação de baixo posto**. Ela é a **melhor possível** com `k` camadas, na medida do erro ao quadrado. É a ideia por trás do [PCA](/conceitos/pca), de recomendações e do [LoRA](/conceitos/lora).

## Condicionamento e mínimos quadrados

Você tem mais equações do que incógnitas: 100 clientes e 2 pesos. Nenhuma reta passa por todos os pontos. **Mínimos quadrados** acha os pesos em que a **soma dos erros ao quadrado** é a menor. É a projeção do [artigo anterior](/conceitos/transformacoes-lineares-para-ml).

```py
rng = np.random.default_rng(0)
tamanho = rng.uniform(1, 10, 100)
horas = 2 + 0.7 * tamanho + rng.normal(0, 0.5, 100)

M = np.column_stack([np.ones(100), tamanho])       # a coluna de 1 é o ponto de partida
pesos, *_ = np.linalg.lstsq(M, horas)
print("pesos:", pesos.round(2), "(verdade: 2 e 0.7)")
```

```text
pesos: [2.   0.69] (verdade: 2 e 0.7)
```

Agora o perigo. O **número de condição** mede o quanto a resposta treme quando os dados tremem. É a maior força dividida pela menor. Pense numa **mesa bamba**: um toque leve, e o copo cai.

```py
quase_igual = tamanho + rng.normal(0, 0.001, 100)  # mesma medida, outro aparelho
B = np.column_stack([M, quase_igual])
print(f"condição: {np.linalg.cond(M):.0f} contra {np.linalg.cond(B):.0f}")

for tentativa in range(3):
    tremida = horas + rng.normal(0, 0.05, 100)      # muda quase nada
    print(np.linalg.lstsq(B, tremida)[0].round(1))
```

```text
condição: 16 contra 11869
[ 2.  -5.8  6.5]
[ 2.  -6.4  7.1]
[  2.  -10.5  11.2]
```

Mexemos nas respostas em centésimos, e os dois últimos pesos deram saltos. Some os dois: dá sempre perto de 0,7. O modelo sabe o **total** e não sabe **dividir** entre duas colunas que são quase a mesma.

> [!sim] Diante de colunas quase iguais
>
> Tire uma delas, junte as duas ou use [regularização](/conceitos/regularizacao-ridge-e-lasso), que calça a mesa.

> [!nao] Calcular a inversa à mão
>
> A fórmula dos livros, `inv(X.T @ X) @ X.T @ y`, eleva o número de condição ao **quadrado**. Use `lstsq` ou a biblioteca.

> [!atencao] O sinal não significa nada
>
> Rode a SVD em outro computador, e uma camada pode vir com todos os sinais trocados, em `U` e em `V` ao mesmo tempo. As duas respostas estão certas, porque menos com menos dá mais. Não construa uma regra em cima de “a camada 2 é positiva”.
