> [!definicao]
>
> Uma página de **consulta** com o que se usa toda hora, e o link de cada assunto.

> [!analogia] A cola na porta da geladeira
>
> Quem cozinha todo dia sabe as receitas. O papel na geladeira tem só as medidas, para não errar o tanto de fermento. Leia os tópicos para entender. Volte aqui para lembrar o sinal.

```figura
titulo: A pergunta central: A leva x em b
plano: -0.4 10.4 -0.6 4.2
altura: igual
eixos: nenhum
passo: Tenho A e x: multiplique.
retangulo neutro: 0 1.2 1.8 1.4 | x
seta verde: 2 1.9 7.8 1.9
texto verde: 4.9 2.6 | A
retangulo ambar: 8 1.2 1.8 1.4 | b = ?
passo: Tenho A e b: escalone, ou use a inversa.
retangulo ambar: 0 1.2 1.8 1.4 | x = ?
seta lilas: 7.8 1.9 2 1.9
texto lilas: 4.9 2.6 | desfazer A
retangulo neutro: 8 1.2 1.8 1.4 | b
```

## Quantas soluções

[Escalone](/conceitos/escalonamento) $(A \mid \vec{b})$, com $n$ letras:

| O que aparece | Soluções |
| --- | --- |
| linha $0 \cdots 0 \mid 5$ | nenhuma |
| $n$ pivôs | uma |
| menos que $n$ | infinitas |

- Letras livres: $n$ menos o número de pivôs.
- [Homogêneo](/conceitos/sistemas-homogeneos): sempre tem a nula. Mais letras que equações, infinitas.
- Solução geral: **uma particular + as do homogêneo**.

## Jogadas permitidas

| [Jogada](/conceitos/operacoes-elementares) | Determinante |
| --- | --- |
| trocar linhas | troca o sinal |
| multiplicar por $k \neq 0$ | vezes $k$ |
| somar múltiplo de outra | igual |

## Produto

$$
(m \times \verde{n})(\verde{n} \times p) = m \times p
$$

- [Casa $(i, j)$](/conceitos/multiplicacao-de-matrizes): linha $i$ de $A$ com coluna $j$ de $B$.
- $A\vec{x}$ é a mistura das **colunas** de $A$ com receita $\vec{x}$.
- [Vale](/conceitos/propriedades-das-operacoes-com-matrizes): reagrupar, distribuir. **Não vale:** trocar a ordem, cortar, $AB = 0 \Rightarrow A = 0$.

## Transposta e inversa

| [Transposta](/conceitos/matriz-transposta) | [Inversa](/conceitos/matriz-inversa) |
| --- | --- |
| $(AB)^T = B^TA^T$ | $(AB)^{-1} = B^{-1}A^{-1}$ |
| $(A + B)^T = A^T + B^T$ | soma: sem regra |
| $(kA)^T = kA^T$ | $(kA)^{-1} = \frac{1}{k}A^{-1}$ |

$$
\begin{pmatrix} a & b \\ c & d \end{pmatrix}^{-1} = \frac{1}{ad - bc}\begin{pmatrix} d & -b \\ -c & a \end{pmatrix}
$$

Maior que isso: [$(A \mid I) \to (I \mid A^{-1})$](/conceitos/calcular-a-matriz-inversa).

## Determinante

| Tamanho | Método |
| --- | --- |
| 2 | $ad - bc$ |
| 3 | [Sarrus](/conceitos/calcular-determinantes) |
| com zeros ou letras | [Laplace](/conceitos/cofatores-e-teorema-de-laplace) |
| 4 ou mais | [escada](/conceitos/determinante-por-escalonamento) |

- $\det(AB) = \det A \cdot \det B$
- $\det A^T = \det A$
- $\det A^{-1} = \frac{1}{\det A}$
- $\det(kA) = k^n\det A$
- Significa [quanto a área ou o volume cresce](/conceitos/o-que-o-determinante-mede).

[Cramer](/conceitos/regra-de-cramer): $x_i = \frac{\det A_i}{\det A}$.

## Guardar para reusar

[$A = LU$](/conceitos/decomposicao-lu): escada em $U$, multiplicadores em $L$. Resolva $L\vec{y} = \vec{b}$ descendo e $U\vec{x} = \vec{y}$ subindo.

## Tem inversa quando

[Basta uma](/conceitos/teorema-da-matriz-inversivel): $\det \neq 0$; $n$ pivôs; colunas independentes; $A\vec{x} = \vec{0}$ só com $\vec{x} = \vec{0}$.

## Os erros mais caros

> [!nao] Confira estes cinco antes de entregar
>
> São os que mais tiram ponto.

- Esquecer o lado direito na hora da jogada de linha.
- Escrever $(A + B)^2 = A^2 + 2AB + B^2$.
- Usar $\det(kA) = k\det A$.
- Usar Sarrus em $4 \times 4$.
- Inverter o produto sem inverter a ordem.

## Treine

**1.** 4 equações, 6 letras, 3 pivôs, sem contradição. Quantas livres?

> [!resposta] Ver a resposta
>
> $6 - 3 = 3$.

**2.** $\det A = 2$, tamanho 3. Quanto é $\det(2A^T)$?

> [!resposta] Ver a resposta
>
> $8 \cdot 2 = 16$.

**3.** Isole $X$: $BXA = I$.

> [!resposta] Ver a resposta
>
> $X = B^{-1}A^{-1}$.
