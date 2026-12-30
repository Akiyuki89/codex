> [!definicao]
>
> A **esperança condicional** $E(X \mid Y = y)$ é a média de $X$ usando só os casos em que $Y = y$:

$$
E(X \mid Y = y) = \sum_x x \cdot P(X = x \mid Y = y)
$$

> [!analogia] Quanto tempo até o trabalho?
>
> “Em média, 40 minutos.” E se estiver chovendo? “Ah, aí uns 60.” Você acabou de dar uma esperança condicional: a média **dentro dos dias de chuva**. É outra pergunta e uma resposta mais útil para quem está olhando pela janela.

```figura
titulo: Uma média para cada grupo
plano: -0.5 10 -6 78
altura: 270
eixos: nenhum
controle: c 0 1 0.25 0.05
leitura: chove em {100*c}% dos dias: média geral {60*c+32*(1-c)} min
segmento neutro: 0.3 0 9.7 0
retangulo verde: 1 0 2 32 | 32 @ 2 16
texto verde: 2 -4 | sol
retangulo lilas: 4 0 2 60 | 60 @ 5 26
texto lilas: 5 -4 | chuva
segmento ambar: 0.5 60*c+32*(1-c) 9.5 60*c+32*(1-c)
texto ambar: 8.3 60*c+32*(1-c)+5 | geral
```

## Passo a passo

**Você lança um dado. Depois, lança tantas moedas quanto saiu no dado. Quantas caras, em média?**

### 1. Fixe o dado

se saiu $n$, a média é $\frac{n}{2}$ caras

### 2. Então

$E(X \mid N) = \frac{N}{2}$

### 3. Média das médias

$E(X) = E\left(\frac{N}{2}\right) = \frac{3{,}5}{2} = 1{,}75$

Sem isso, seria preciso montar a tabela inteira do número de caras.

## A lei da esperança total

$$
E(X) = E\big(E(X \mid Y)\big)
$$

É a [probabilidade total](/conceitos/probabilidade-total) das médias: a média geral é a média dos grupos, com o **peso** de cada um. Também se chama **lei da torre**.

## Resolver andando um passo

**Quantos lançamentos até a primeira cara?** Chame a média de $m$. Lance uma vez:

- deu cara (metade): acabou, 1 lançamento;
- deu coroa (metade): gastou 1 e voltou ao começo, $1 + m$.

$$
m = \frac{1}{2} \cdot 1 + \frac{1}{2}(1 + m) \quad\Rightarrow\quad m = 2
$$

**E até sair duas caras seguidas?** O mesmo truque dá 6.

## A melhor previsão

Se você precisa chutar $X$ sabendo $Y$, e paga o **quadrado** do erro, nenhum chute ganha de $E(X \mid Y)$. É isso que os modelos de previsão tentam aproximar. A [reta de regressão](/conceitos/reta-de-regressao) supõe que essa média anda em linha reta.

## A variância também se divide

$$
\text{Var}(X) = E\big(\text{Var}(X \mid Y)\big) + \text{Var}\big(E(X \mid Y)\big)
$$

**Total = dentro dos grupos + entre os grupos.** Se os grupos têm médias muito diferentes, saber o grupo explica quase tudo. É a conta por trás da [ANOVA](/conceitos/anova) e do [R²](/conceitos/coeficiente-de-determinacao).

> [!atencao] E(X
>
> Y) é um número ou uma variável? | Com $Y = 3$ fixado, é um número. Sem fixar, $E(X \mid Y)$ **depende** do valor de $Y$, e portanto também é sorteado. Por isso faz sentido tirar a média dele.

> [!nao] O problema dos dois envelopes de turma
>
> Uma faculdade tem uma turma de 90 alunos e uma de 10. A média por turma é 50. Pergunte aos **alunos** o tamanho da turma deles: a média é $0{,}9 \cdot 90 + 0{,}1 \cdot 10 = 82$. As duas respostas estão certas. São médias com pesos diferentes.

## Treine

**1.** 70% dos clientes gastam R\$ 50 em média, e 30%, R\$ 200. Média geral?

> [!resposta] Ver a resposta
>
> $35 + 60 = 95$ reais.

**2.** Dado comum: $E(X \mid X \text{ é par})$.

> [!resposta] Ver a resposta
>
> $\frac{2 + 4 + 6}{3} = 4$.

**3.** Quantos lançamentos de dado, em média, até o primeiro 6?

> [!resposta] Ver a resposta
>
> $m = 1 + \frac{5}{6}m$: $m = 6$.
