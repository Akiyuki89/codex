> [!definicao]
>
> Várias massas ligadas por molas obedecem a $\vec{x}\,'' = -K\vec{x}$. Os **modos de vibração** são os autovetores de $K$, e cada um oscila com frequência

$$
\omega = \sqrt{\lambda}
$$

> [!analogia] Dois amigos em balanços amarrados
>
> Ligue os dois balanços com um elástico. Eles podem ir **juntos**, lado a lado: o elástico nem estica. Ou **ao contrário**, um para cada lado: o elástico puxa, e o vaivém fica mais rápido. Qualquer bagunça que façam é uma mistura dessas duas danças.

```figura
titulo: As duas danças de duas massas
plano: -0.4 9.4 -1.4 2.2
altura: igual
eixos: nenhum
controle: a 0 1 1 0.1
controle: b 0 1 0 0.1
controle: t 0 12 0 0.1
leitura: juntos {a}, ao contrário {b}, tempo {t}
segmento neutro: 0 -0.6 9 -0.6
segmento neutro: 0 -0.6 0 1.4
segmento neutro: 9 -0.6 9 1.4
tracejado lilas: 0 0.2 3+0.8*a*cos(t)+0.8*b*cos(1.732*t) 0.2
tracejado lilas: 3+0.8*a*cos(t)+0.8*b*cos(1.732*t) 0.2 6+0.8*a*cos(t)-0.8*b*cos(1.732*t) 0.2
tracejado lilas: 6+0.8*a*cos(t)-0.8*b*cos(1.732*t) 0.2 9 0.2
disco verde: 3+0.8*a*cos(t)+0.8*b*cos(1.732*t) 0.2 0.5
disco ambar: 6+0.8*a*cos(t)-0.8*b*cos(1.732*t) 0.2 0.5
```

## Passo a passo

**Duas massas iguais entre três molas iguais: $K = \begin{pmatrix} 2 & -1 \\ -1 & 2 \end{pmatrix}$.**

### 1. Autovalores

$\lambda^2 - 4\lambda + 3 = 0$: $1$ e $3$

### 2. Modo lento

$(1, 1)$: juntas, $\omega = 1$

### 3. Modo rápido

$(1, -1)$: ao contrário, $\omega = \sqrt{3} \approx 1,73$

Por que a matriz é essa? A primeira massa é puxada pela mola da parede, $-x_1$, e pela do meio, $x_2 - x_1$. Soma: $-2x_1 + x_2$.

## Qualquer movimento é mistura

Puxe **só** a primeira e solte: $(1, 0) = \frac{1}{2}(1, 1) + \frac{1}{2}(1, -1)$. Cada metade balança no seu ritmo:

$$
x_1 = \tfrac{1}{2}\cos t + \tfrac{1}{2}\cos(\sqrt{3}\,t) \qquad x_2 = \tfrac{1}{2}\cos t - \tfrac{1}{2}\cos(\sqrt{3}\,t)
$$

Parece bagunça. São duas ondas limpas. Como $K$ é [simétrica](/conceitos/teorema-espectral), os modos são perpendiculares, e separar é fácil.

## Mais massas, mais modos

$n$ massas têm $n$ modos. O mais lento é um arco só; o seguinte, dois; e assim por diante. Com infinitas massas, é uma **corda de violão**: os modos são $\operatorname{sen}(kx)$, e as frequências, a nota e os seus harmônicos. É de onde vem [Fourier](/conceitos/series-de-fourier).

## Ressonância

Empurre um balanço no ritmo **dele** e, com pouca força, ele vai longe. Se o vento, os passos ou um motor batem perto de uma frequência natural, o movimento cresce.

- A ponte do Milênio, em Londres, balançou no dia da abertura em 2000, com o passo das pessoas, e teve de ser fechada para reforço.
- Em um terremoto, prédios de certa altura sofrem mais que os vizinhos: o ritmo do chão era o **deles**.
- O rádio e a ressonância magnética usam a ideia a favor: escolhem uma frequência e só ela responde.

> [!nao] Mais forte nem sempre é mais seguro
>
> Reforçar muda $K$, e portanto as frequências. Pode **aproximá-las** do ritmo perigoso. Por isso se calculam os autovalores antes de construir.

> [!sim] Dá para ouvir
>
> Bata em uma taça: a nota é o autovalor. Trincada, ela soa diferente. Mecânicos de trem batiam martelos nas rodas para achar rachaduras. Hoje, sensores em pontes fazem o mesmo: se a frequência cai com os anos, algo afrouxou.

## Com massas diferentes

Vira $K\vec{x} = \lambda M\vec{x}$, com $M$ a matriz das massas: o problema de autovalores **generalizado**. Se $M$ é diagonal, uma troca de escala o traz de volta ao comum.

## Treine

**1.** $\lambda = 25$. Qual é a frequência $\omega$?

> [!resposta] Ver a resposta
>
> $5$.

**2.** $K = \begin{pmatrix} 5 & -4 \\ -4 & 5 \end{pmatrix}$: modos e frequências.

> [!resposta] Ver a resposta
>
> $(1, 1)$ com $\omega = 1$; $(1, -1)$ com $\omega = 3$.

**3.** Um modo tem $\lambda = 0$. O que ele é?

> [!resposta] Ver a resposta
>
> Movimento **sem mola**: o conjunto inteiro desliza.
