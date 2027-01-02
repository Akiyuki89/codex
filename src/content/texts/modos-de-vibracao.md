> [!definicao]
>
> Várias massas ligadas por molas obedecem a $\vec{x}\,'' = -K\vec{x}$. Os **modos de vibração** são os autovetores de $K$, e cada um oscila com frequência

$$
\omega = \sqrt{\lambda}
$$

```conta
De onde vem a raiz
\vec{x}(t) = \cos(\omega t)\,\vec{v} | tente um movimento em que todas oscilam juntas, na direção $\vec{v}$
\vec{x}\,'' = -\omega^2\cos(\omega t)\,\vec{v} | derive duas vezes em $t$
-\omega^2\cos(\omega t)\,\vec{v} = -\cos(\omega t)\,K\vec{v} | ponha na equação $\vec{x}\,'' = -K\vec{x}$
K\vec{v} = \omega^2\vec{v} | corte o $-\cos(\omega t)$: $\vec{v}$ é autovetor
\lambda = \omega^2 \;\Rightarrow\; \omega = \sqrt{\lambda} | e o autovalor é a frequência ao **quadrado**
```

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

---

Por que a matriz é essa? A primeira massa é puxada pela mola da parede, $-x_1$, e pela do meio, $x_2 - x_1$. Soma: $-2x_1 + x_2$.

```conta
Da força à matriz, e da matriz aos modos
x_1'' = -2x_1 + x_2 \quad x_2'' = x_1 - 2x_2 | as duas massas: a segunda é igual, pelo outro lado
K = \begin{pmatrix} 2 & -1 \\ -1 & 2 \end{pmatrix} | os mesmos números com o sinal trocado, porque $\vec{x}\,'' = -K\vec{x}$
\lambda^2 - 4\lambda + 3 = (\lambda - 1)(\lambda - 3) | traço 4 e determinante $4 - 1 = 3$
K(1, 1) = (2 - 1, \; -1 + 2) = (1, 1) | $\lambda = 1$: a mola do meio não estica
K(1, -1) = (2 + 1, \; -1 - 2) = (3, -3) | $\lambda = 3$: a do meio trabalha em dobro
```

## Qualquer movimento é mistura

Puxe **só** a primeira e solte: $(1, 0) = \frac{1}{2}(1, 1) + \frac{1}{2}(1, -1)$. Cada metade balança no seu ritmo:

$$
x_1 = \tfrac{1}{2}\cos t + \tfrac{1}{2}\cos(\sqrt{3}\,t) \qquad x_2 = \tfrac{1}{2}\cos t - \tfrac{1}{2}\cos(\sqrt{3}\,t)
$$

```conta
Conferir a solução
x_1(0) = \frac{1}{2} + \frac{1}{2} = 1 \quad x_2(0) = \frac{1}{2} - \frac{1}{2} = 0 | começa com só a primeira puxada
x_1'' = -\frac{1}{2}\cos t - \frac{3}{2}\cos(\sqrt{3}\,t) | derive duas vezes: sai um $(\sqrt{3})^2 = 3$
-1 + \frac{1}{2} = -\frac{1}{2} \quad -1 - \frac{1}{2} = -\frac{3}{2} | em $-2x_1 + x_2$: o que multiplica cada cosseno
-2x_1 + x_2 = x_1'' | os mesmos números: a equação se cumpre, **confere**
```

Parece bagunça. São duas ondas limpas. Como $K$ é [simétrica](/conceitos/teorema-espectral), os modos são perpendiculares, e separar é fácil.

## Mais massas, mais modos

$n$ massas têm $n$ modos. O mais lento é um arco só; o seguinte, dois; e assim por diante. Com infinitas massas, é uma **corda de violão**: os modos são $\operatorname{sen}(kx)$, e as frequências, a nota e os seus harmônicos. É de onde vem [Fourier](/conceitos/series-de-fourier).

## Ressonância

Empurre um balanço no ritmo **dele** e, com pouca força, ele vai longe. Se o vento, os passos ou um motor batem perto de uma frequência natural, o movimento cresce.

```conta
O quanto cresce
x'' = -\lambda x + \cos(st) | um modo, empurrado no ritmo $s$
x = C\cos(st) | tente responder no mesmo ritmo
-s^2C = -\lambda C + 1 | derive duas vezes e corte o $\cos(st)$
C = \frac{1}{\lambda - s^2} | isole: o tamanho da resposta
\lambda = 1, \; s = 0,5: \; C = \frac{1}{0,75} \approx 1,3 | longe do ritmo natural
\lambda = 1, \; s = 0,99: \; C = \frac{1}{0,0199} \approx 50 | perto dele, a **mesma** força
```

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

```conta
A segunda massa 4 vezes maior
\begin{vmatrix} 2-\lambda & -1 \\ -1 & 2-4\lambda \end{vmatrix} = 0 | $\det(K - \lambda M)$, com $M$ de diagonal 1 e 4
(2 - \lambda)(2 - 4\lambda) - 1 = 0 | diagonal menos a outra
4\lambda^2 - 10\lambda + 3 = 0 | abra
\lambda = \frac{10 \pm \sqrt{100 - 48}}{8} \approx 0,35 \;\text{ e }\; 2,15 | Bhaskara
\omega \approx 0,59 \;\text{ e }\; 1,47 | raiz: as duas caíram, com mais massa o balanço é mais **lento**
```

## Treine

**1.** $\lambda = 25$. Qual é a frequência $\omega$?

> [!resposta] Ver a resposta
>
> $\omega = \sqrt{\lambda} = \sqrt{25} = 5$.

**2.** $K = \begin{pmatrix} 5 & -4 \\ -4 & 5 \end{pmatrix}$: modos e frequências.

> [!resposta] Ver a resposta
>
> $K(1, 1) = (5 - 4, \; -4 + 5) = (1, 1)$: $\lambda = 1$, $\omega = 1$.
>
> $K(1, -1) = (5 + 4, \; -4 - 5) = (9, -9)$: $\lambda = 9$, $\omega = 3$.
>
> $(1, 1)$ com $\omega = 1$; $(1, -1)$ com $\omega = 3$.

**3.** Um modo tem $\lambda = 0$. O que ele é?

> [!resposta] Ver a resposta
>
> $\vec{x}\,'' = -0 \cdot \vec{x} = \vec{0}$: sem aceleração, e portanto sem força nenhuma.
>
> $\omega = \sqrt{0} = 0$: não oscila.
>
> Movimento **sem mola**: o conjunto inteiro desliza.
