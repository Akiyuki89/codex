> [!definicao]
>
> Para achar a média de uma conta $g(X)$, não é preciso descobrir a distribuição nova. Basta aplicar $g$ em cada valor:

$$
E[g(X)] = \sum_x g(x)\,p(x) \qquad E[g(X)] = \int g(x)\,f(x)\,dx
$$

> [!analogia] O quadrado de azulejo
>
> Você corta placas quadradas. Metade sai com lado 1 m, metade com 3 m. O lado médio é 2 m. A área média é 4 m²? Não: as áreas são 1 e 9, e a média é **5**. A placa grande cresce mais do que a pequena diminui. Primeiro transforme, **depois** tire a média.

```figura
titulo: A média das alturas fica acima da curva
plano: -0.3 4.3 -1.2 13
altura: 270
controle: d 0 2 1 0.25
leitura: lados {2-d} e {2+d}: área média {4+d^2}, área do médio 4
curva verde: x^2 0 3.6
segmento lilas: 2-d (2-d)^2 2+d (2+d)^2
ponto lilas: 2-d (2-d)^2
ponto lilas: 2+d (2+d)^2
ponto ambar: 2 4+d^2
ponto verde: 2 4
tracejado ambar: 2 0 2 4+d^2
```

## Passo a passo

**Dado comum. Quanto é $E(X^2)$?**

### 1. Transforme os valores

1, 4, 9, 16, 25, 36

### 2. As chances são as mesmas

$\frac{1}{6}$ cada

### 3. Média

$\frac{91}{6} \approx 15{,}17$

E não $3{,}5^2 = 12{,}25$.

```conta
A média dos quadrados, aberta
E(X^2) = 1 \cdot \frac{1}{6} + 4 \cdot \frac{1}{6} + \cdots + 36 \cdot \frac{1}{6} | valores transformados, chances iguais às do dado
= \frac{1 + 4 + 9 + 16 + 25 + 36}{6} | um sexto em evidência
= \frac{91}{6} \approx 15,17 | some e divida
```

Por que se podem usar as chances antigas? Porque $X^2$ vale 9 **exatamente quando** $X$ vale 3: a chance é a mesma. Se dois valores caírem no mesmo resultado, as chances deles se juntam, e a soma não muda:

```conta
Quando dois valores se juntam: $X = -1, 0$ ou $1$
Y = X^2 \text{ vale } 1 \text{ com } \frac{1}{3} + \frac{1}{3} = \frac{2}{3} | tanto $-1$ quanto $1$ viram 1
E(Y) = 0 \cdot \frac{1}{3} + 1 \cdot \frac{2}{3} = \frac{2}{3} | pelo caminho longo: a tabela de $Y$
(-1)^2 \cdot \frac{1}{3} + 0^2 \cdot \frac{1}{3} + 1^2 \cdot \frac{1}{3} = \frac{2}{3} | pelo atalho: a tabela de $X$
```

## Na contínua

**$X$ uniforme entre 0 e 1. Média de $X^2$:**

```conta
A média de $X^2$ na uniforme
\int_0^1 x^2 \cdot 1\,dx | a densidade vale 1 entre 0 e 1
= \left[\frac{x^3}{3}\right]_0^1 | sobe o expoente e divide por ele
= \frac{1}{3} - 0 = \frac{1}{3} | em 1 e em 0
```

A média de $X$ é $\frac{1}{2}$, e o quadrado dela é $\frac{1}{4}$. De novo, $\frac{1}{3} > \frac{1}{4}$.

## A desigualdade de Jensen

O padrão tem nome. Se $g$ é uma curva que **abre para cima** (convexa):

$$
E[g(X)] \ge g(E[X])
$$

Se abre para baixo (côncava), o sinal vira. Só dá igual quando $g$ é uma reta ou quando $X$ não varia.

```conta
De onde vem, usando a reta que encosta na curva
g(x) \ge g(\mu) + m(x - \mu) | a curva que abre para cima fica acima da reta tangente em $\mu$
E[g(X)] \ge E[g(\mu) + m(X - \mu)] | vale para todo valor, então vale para a média
= g(\mu) + m\,(E(X) - \mu) | $g(\mu)$ e $m$ são constantes: saem da média
= g(\mu) + m \cdot 0 = g(\mu) | a média de $X$ é o próprio $\mu$: o parêntese zera
E[g(X)] \ge g(E[X]) | a média das alturas não fica abaixo da altura da média
```

```conta
Com as placas de lado 1 e 3
g(x) = x^2 \qquad E(X) = \frac{1 + 3}{2} = 2 | o lado médio
g(E[X]) = 2^2 = 4 | a área do lado médio
E[g(X)] = \frac{1 + 9}{2} = 5 | a área média
5 \ge 4 | como Jensen garante
```

**Exemplos:**

| Função | Abre | Resultado |
| --- | --- | --- |
| $x^2$ | para cima | média maior |
| $\frac{1}{x}$, $x > 0$ | para cima | média maior |
| $\ln x$ | para baixo | média menor |

## A viagem de ida e volta

**Ida a 60 km/h, volta a 120 km/h. Qual a velocidade média?** Não é 90. O tempo é $\frac{1}{v}$, uma curva que abre para cima. Em 120 km: 2 h na ida e 1 h na volta, 240 km em 3 h: **80 km/h**.

```conta
A conta da viagem, com 120 km de cada lado
\frac{120}{60} = 2 \text{ h} \qquad \frac{120}{120} = 1 \text{ h} | distância sobre velocidade dá tempo
\frac{120 + 120}{2 + 1} = \frac{240}{3} = 80 | velocidade média: distância total sobre tempo total
```

 É a [média harmônica](/conceitos/medias-geometrica-e-harmonica).

> [!atencao] O plano que atrasa “na média”
>
> “As tarefas levam 5 dias em média, então o projeto termina em 5 dias.” Se são 4 tarefas **em paralelo**, o fim é o **máximo** delas, e a média do máximo é maior que o máximo das médias. Projeto atrasa mesmo quando cada tarefa cumpre a média.

> [!sim] Risco e dinheiro
>
> Para quem tem pouco, perder R\$ 1000 dói mais do que ganhar R\$ 1000 agrada: a satisfação é côncava. Por Jensen, a satisfação média de uma aposta justa é **menor** que a de ficar parado. É a razão matemática para fazer seguro.

## Treine

**1.** $X$ vale 0 ou 10, meio a meio. Compare $E(X^2)$ e $E(X)^2$.

> [!resposta] Ver a resposta
>
> $E(X^2) = 0^2 \cdot \frac{1}{2} + 10^2 \cdot \frac{1}{2} = 50$.
>
> $E(X) = 0 \cdot \frac{1}{2} + 10 \cdot \frac{1}{2} = 5$, e $5^2 = 25$.
>
> **50 contra 25**: a média dos quadrados é maior.

**2.** $X$ uniforme entre 0 e 1. Quanto é $E(X^3)$?

> [!resposta] Ver a resposta
>
> Aplique a função e integre com a densidade 1:
>
> $$
> \int_0^1 x^3\,dx = \left[\frac{x^4}{4}\right]_0^1 = \frac{1}{4}
> $$

**3.** Se $g(x) = 3x + 1$ e $E(X) = 2$, quanto é $E[g(X)]$?

> [!resposta] Ver a resposta
>
> Na reta, vale a linearidade:
>
> $$
> E[3X + 1] = 3E(X) + 1 = 3 \cdot 2 + 1 = 7
> $$
>
> É igual a $g(2)$: a reta não abre para nenhum lado.
