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

```conta
Os seis grupos, um por um
E(X \mid N = 1) = \frac{1}{2},\quad E(X \mid N = 2) = \frac{2}{2},\ \ldots,\ E(X \mid N = 6) = \frac{6}{2} | metade das moedas dá cara, em média
E(X) = \frac{1}{6}\left(\frac{1}{2} + \frac{2}{2} + \frac{3}{2} + \frac{4}{2} + \frac{5}{2} + \frac{6}{2}\right) | cada grupo pesa $\frac{1}{6}$, a chance do dado
= \frac{1}{6} \cdot \frac{21}{2} = \frac{21}{12} | a soma de cima é $\frac{1 + 2 + \cdots + 6}{2}$
= 1,75 | o mesmo que $3,5 \div 2$
```

Sem isso, seria preciso montar a tabela inteira do número de caras.

## A lei da esperança total

$$
E(X) = E\big(E(X \mid Y)\big)
$$

```conta
Por que a média das médias dá a média
E\big(E(X \mid Y)\big) = \sum_y E(X \mid Y = y)\,P(Y = y) | a média de cada grupo, com o peso do grupo
= \sum_y \sum_x x\,P(X = x \mid Y = y)\,P(Y = y) | abra a média de dentro
= \sum_x x \sum_y P(X = x \text{ e } Y = y) | condicional vezes chance do grupo é a conjunta; troque a ordem
= \sum_x x\,P(X = x) | somar em $y$ dá a marginal de $X$
= E(X) | é a definição da média
```

É a [probabilidade total](/conceitos/probabilidade-total) das médias: a média geral é a média dos grupos, com o **peso** de cada um. Também se chama **lei da torre**.

## Resolver andando um passo

**Quantos lançamentos até a primeira cara?** Chame a média de $m$. Lance uma vez:

- deu cara (metade): acabou, 1 lançamento;
- deu coroa (metade): gastou 1 e voltou ao começo, $1 + m$.

```conta
Até a primeira cara
m = \frac{1}{2} \cdot 1 + \frac{1}{2}(1 + m) | metade das vezes acabou; na outra metade, gastou 1 e recomeçou
m = \frac{1}{2} + \frac{1}{2} + \frac{m}{2} | distribua o $\frac{1}{2}$
m - \frac{m}{2} = 1 | passe $\frac{m}{2}$ para a esquerda
\frac{m}{2} = 1 \Rightarrow m = 2 | multiplique por 2
```

**E até sair duas caras seguidas?** O mesmo truque, com três começos possíveis:

```conta
Até duas caras seguidas
\text{K: } \tfrac{1}{2} \to 1 + m | coroa de saída: gastou 1 e recomeça
\text{CK: } \tfrac{1}{4} \to 2 + m | uma cara e uma coroa: gastou 2 e recomeça
\text{CC: } \tfrac{1}{4} \to 2 | acabou em 2
m = \frac{1 + m}{2} + \frac{2 + m}{4} + \frac{2}{4} | some cada caminho com o seu peso
4m = 2 + 2m + 2 + m + 2 | multiplique tudo por 4
4m = 3m + 6 | junte os iguais
m = 6 | tire $3m$ dos dois lados
```

## A melhor previsão

Se você precisa chutar $X$ sabendo $Y$, e paga o **quadrado** do erro, nenhum chute ganha de $E(X \mid Y)$. É isso que os modelos de previsão tentam aproximar. A [reta de regressão](/conceitos/reta-de-regressao) supõe que essa média anda em linha reta.

## A variância também se divide

$$
\text{Var}(X) = E\big(\text{Var}(X \mid Y)\big) + \text{Var}\big(E(X \mid Y)\big)
$$

**Total = dentro dos grupos + entre os grupos.**

```conta
Ver a divisão com dois grupos de mesmo tamanho
\text{A: } 2, 4 \qquad \text{B: } 8, 10 | as quatro medidas; médias 3 e 9, média geral 6
\text{dentro: } \frac{1 + 1}{2} = 1 | em cada grupo, as distâncias até a média são 1 e 1: variância 1
\text{entre: } \frac{(3 - 6)^2 + (9 - 6)^2}{2} = 9 | a variância das duas médias
\text{total: } \frac{16 + 4 + 4 + 16}{4} = 10 | direto: distâncias até 6 são 4, 2, 2, 4, ao quadrado
10 = 1 + 9 | saber o grupo explica 90% da variação
```

 Se os grupos têm médias muito diferentes, saber o grupo explica quase tudo. É a conta por trás da [ANOVA](/conceitos/anova) e do [R²](/conceitos/coeficiente-de-determinacao).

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
> Cada média vezes o peso do grupo:
>
> $$
> 0{,}7 \cdot 50 + 0{,}3 \cdot 200 = 35 + 60 = 95
> $$
>
> **R\$ 95**.

**2.** Dado comum: $E(X \mid X \text{ é par})$.

> [!resposta] Ver a resposta
>
> Sabendo que é par, sobram 2, 4 e 6, cada um com chance $\frac{1}{3}$.
>
> $$
> \frac{2 + 4 + 6}{3} = \frac{12}{3} = 4
> $$

**3.** Quantos lançamentos de dado, em média, até o primeiro 6?

> [!resposta] Ver a resposta
>
> Um lançamento sempre se gasta. Com chance $\frac{5}{6}$ não deu 6, e recomeça:
>
> $$
> m = 1 + \frac{5}{6}m
> $$
>
> $$
> \frac{1}{6}m = 1 \quad\Rightarrow\quad m = 6
> $$
