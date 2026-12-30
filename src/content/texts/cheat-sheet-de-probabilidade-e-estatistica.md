> [!definicao]
>
> Este é o **mapa do módulo**: cada bloco tem as fórmulas mais usadas e o caminho para o resumo completo.

> [!analogia] A cozinha inteira
>
> Primeiro você aprendeu a **contar** ingredientes. Depois, a chance de o bolo crescer. Depois, a provar e descrever o gosto. Por fim, a dizer se a receita nova é mesmo melhor, com uma colherada só e honestidade sobre a dúvida. Tudo na mesma cozinha.

```figura
titulo: O caminho
plano: 0 10 0 10.4
altura: 340
eixos: nenhum
retangulo verde: 2.4 8.9 5.2 1.1 | contar @ 5 9.45
seta neutro: 5 8.8 5 8.2
retangulo verde: 2.4 7 5.2 1.1 | probabilidade @ 5 7.55
seta neutro: 5 6.9 5 6.3
retangulo lilas: 2.4 5.1 5.2 1.1 | distribuições @ 5 5.65
seta neutro: 5 5 5 4.4
retangulo ambar: 2.4 3.2 5.2 1.1 | dados e resumos @ 5 3.75
seta neutro: 5 3.1 5 2.5
retangulo ambar: 2.4 1.3 5.2 1.1 | estimar e decidir @ 5 1.85
```

## 1. Contar

$$
n! \qquad \frac{n!}{(n-k)!} \qquad \binom{n}{k} = \frac{n!}{k!\,(n-k)!}
$$

Todos em ordem, alguns em ordem, alguns sem ordem. [Resumo completo](/conceitos/cheat-sheet-de-analise-combinatoria).

## 2. Chance

$$
P(A \cup B) = P(A) + P(B) - P(A \cap B)
$$

$$
P(A \mid B) = \frac{P(A \cap B)}{P(B)} = \frac{P(B \mid A)\,P(A)}{P(B)}
$$

[Resumo completo](/conceitos/cheat-sheet-de-probabilidade).

## 3. Variáveis e distribuições

$$
E(aX + b) = aE(X) + b \qquad \text{Var}(aX + b) = a^2\text{Var}(X)
$$

| Modelo | Média | Variância |
| --- | --- | --- |
| binomial | $np$ | $np(1-p)$ |
| Poisson | $\lambda$ | $\lambda$ |
| normal | $\mu$ | $\sigma^2$ |

A exponencial tem média $\frac{1}{\lambda}$ e variância $\frac{1}{\lambda^2}$.

Resumos: [variáveis](/conceitos/cheat-sheet-de-variaveis-aleatorias), [distribuições](/conceitos/cheat-sheet-de-distribuicoes) e [processos](/conceitos/cheat-sheet-de-processos-aleatorios).

## 4. Descrever e relacionar

$$
\bar{x} = \frac{\sum x}{n} \qquad s = \sqrt{\frac{\sum(x - \bar{x})^2}{n-1}} \qquad z = \frac{x - \bar{x}}{s}
$$

$$
r = \frac{S_{xy}}{\sqrt{S_{xx}S_{yy}}} \qquad b = \frac{S_{xy}}{S_{xx}}
$$

Resumos: [descritiva](/conceitos/cheat-sheet-de-estatistica-descritiva) e [relações](/conceitos/cheat-sheet-de-relacoes-e-previsao).

## 5. Estimar e decidir

$$
\bar{x} \pm 1{,}96\frac{s}{\sqrt{n}} \qquad z = \frac{\text{achado} - \text{esperado}}{\text{erro padrão}}
$$

[Resumo completo](/conceitos/cheat-sheet-de-estatistica-inferencial).

## 6. Atualizar a opinião

$$
\text{odds}_{\text{depois}} = \text{fator} \cdot \text{odds}_{\text{antes}} \qquad \text{Beta}(a + s,\; b + f)
$$

## Os três números para decorar

| | No meio do sino |
| --- | --- |
| 1 desvio | 68% |
| 2 desvios | 95% |
| 3 desvios | 99,7% |

## As perguntas antes da conta

### 1. De onde vieram os dados, e quem ficou de fora?

[vieses](/conceitos/vieses-nos-dados)

### 2. Que terceira coisa explicaria isso?

[confusão](/conceitos/variavel-de-confusao)

### 3. Quantas tentativas foram feitas?

[comparações múltiplas](/conceitos/comparacoes-multiplas)

### 4. Qual o tamanho, com que margem?

[tamanho do efeito](/conceitos/tamanho-do-efeito)

### 5. O que me faria mudar de ideia?

> [!atencao] Se for esquecer tudo, guarde isto
>
> O acaso é mais agitado do que parece. Amostra pequena engana. Andar junto não é causar. E um número sem margem de erro é uma opinião.

> [!sim] Para onde ir agora
>
> [Aprendizado de máquina](/conceitos/naive-bayes) usa todo este módulo. A [Álgebra Linear](/conceitos/minimos-quadrados) mostra o que há por trás das retas, e o [Cálculo](/conceitos/integral-definida), o que há por trás das áreas.

## Treine

**1.** De quantas maneiras escolher 3 de 8, e a chance de um trio específico?

> [!resposta] Ver a resposta
>
> 56 e $\frac{1}{56}$.

**2.** Média 20, desvio 4, $n = 64$. Intervalo de 95%?

> [!resposta] Ver a resposta
>
> $20 \pm 0{,}98$.

**3.** Odds de 1 para 4 e fator 12. Chance?

> [!resposta] Ver a resposta
>
> Odds 3: 75%.
