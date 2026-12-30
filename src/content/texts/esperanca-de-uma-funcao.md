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

## Na contínua

**$X$ uniforme entre 0 e 1. Média de $X^2$:**

$$
\int_0^1 x^2 \cdot 1\,dx = \frac{1}{3}
$$

A média de $X$ é $\frac{1}{2}$, e o quadrado dela é $\frac{1}{4}$. De novo, $\frac{1}{3} > \frac{1}{4}$.

## A desigualdade de Jensen

O padrão tem nome. Se $g$ é uma curva que **abre para cima** (convexa):

$$
E[g(X)] \ge g(E[X])
$$

Se abre para baixo (côncava), o sinal vira. Só dá igual quando $g$ é uma reta ou quando $X$ não varia.

**Exemplos:**

| Função | Abre | Resultado |
| --- | --- | --- |
| $x^2$ | para cima | média maior |
| $\frac{1}{x}$, $x > 0$ | para cima | média maior |
| $\ln x$ | para baixo | média menor |

## A viagem de ida e volta

**Ida a 60 km/h, volta a 120 km/h. Qual a velocidade média?** Não é 90. O tempo é $\frac{1}{v}$, uma curva que abre para cima. Em 120 km: 2 h na ida e 1 h na volta, 240 km em 3 h: **80 km/h**. É a [média harmônica](/conceitos/medias-geometrica-e-harmonica).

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
> $50$ contra $25$.

**2.** $X$ uniforme entre 0 e 1. Quanto é $E(X^3)$?

> [!resposta] Ver a resposta
>
> $\frac{1}{4}$.

**3.** Se $g(x) = 3x + 1$ e $E(X) = 2$, quanto é $E[g(X)]$?

> [!resposta] Ver a resposta
>
> $7$: em reta, dá igual a $g(2)$.
