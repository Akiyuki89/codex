> [!definicao]
>
> Uma **curva de Lissajous** junta duas oscilações, uma em cada eixo:

$$
x = A\operatorname{sen}(mt + \delta) \qquad y = B\operatorname{sen}(nt)
$$

> [!analogia] O balde com furo
>
> Pendure um balde de areia com um furo embaixo e empurre-o na diagonal. Se ele balança no mesmo ritmo nas duas direções, risca uma reta ou uma oval. Amarre a corda em Y, para que um lado balance mais depressa, e a areia desenha laços trançados.

```figura
titulo: Escolha os dois ritmos e a fase
plano: -4.4 4.4 -3.4 3.4
altura: igual
eixos: nenhum
controle: m 1 5 3 1
controle: n 1 5 2 1
controle: d 0 180 90 15
leitura: ritmos {m} e {n}, fase {d}°
parametrica verde: 3.4*sen(m*t+d*pi/180) 2.6*sen(n*t) 0 6.2832
```

## Ritmos iguais: só a fase manda

| $\delta$ | Desenho |
| --- | --- |
| 0° | reta |
| 45° | elipse inclinada |
| 90° | **círculo** (se $A = B$) |
| 180° | reta, para o outro lado |

```conta
Três linhas da tabela, com $A = B = 1$ e $m = n = 1$
\delta = 0°: \quad x = \operatorname{sen}t,\; y = \operatorname{sen}t | os dois iguais
y = x | uma reta
\delta = 90°: \quad x = \operatorname{sen}(t + 90°) = \cos t | o seno adiantado um quarto é o cosseno
x^2 + y^2 = \cos^2 t + \operatorname{sen}^2 t = 1 | um círculo
\delta = 180°: \quad x = -\operatorname{sen}t | o seno adiantado meia volta troca de sinal
y = -x | a reta para o outro lado
```

```conta
E a de 45°
x = \tfrac{\sqrt{2}}{2}(\operatorname{sen}t + \cos t) | o seno da soma, com $\delta = 45°$
\cos t = \sqrt{2}\,x - y | troque $\operatorname{sen}t$ por $y$ e isole
(\sqrt{2}\,x - y)^2 + y^2 = 1 | use $\cos^2 t + \operatorname{sen}^2 t = 1$
2x^2 - 2\sqrt{2}\,xy + 2y^2 = 1 | abra: o termo $xy$ diz que a **elipse** está inclinada
```

## Ler a razão no desenho

### 1. Conte os toques no lado direito

digamos, 3

### 2. Conte os toques em cima

digamos, 2

### 3. A razão

$m : n = 3 : 2$: $x$ oscila 3 vezes enquanto $y$ oscila 2

> [!nao] Trocar os dois
>
> Encostar em **cima** é o $y$ chegando ao máximo: conta o ritmo do $y$. Encostar no **lado** conta o ritmo do $x$. E escolha uma fase em que a curva não volte por cima dela mesma, senão dois toques viram um.

## Quando fecha

Fecha se $\frac{m}{n}$ é uma **fração**. Com $m = 3$ e $n = 2$, depois de $2\pi$ os dois estão de novo no começo. Com $\frac{m}{n} = \sqrt{2}$, nunca se repete, e com o tempo o traço cobre o retângulo todo.

```conta
Depois de quanto tempo fecha, com 3 e 2
\text{período de } \operatorname{sen}3t = \frac{2\pi}{3} | o $x$ repete a cada terço
\text{período de } \operatorname{sen}2t = \pi | o $y$ repete a cada meia volta
3 \cdot \frac{2\pi}{3} = 2\pi = 2 \cdot \pi | o primeiro momento em que os dois repetem juntos
```

## Afinar pelo olho

Ligue uma nota em cada eixo de um osciloscópio. Duas notas **iguais** dão uma elipse parada. Se uma está levemente desafinada, a elipse **rola** devagar, porque a fase vai mudando. Uma volta a cada segundo quer dizer 1 Hz de diferença. O ouvido não perceberia.

E a música aparece: a oitava é $2 : 1$; a quinta, $3 : 2$; a quarta, $4 : 3$. Os acordes que soam bem têm desenhos **simples**. Lissajous fazia isso em 1857 com espelhinhos colados em diapasões e um raio de luz.

## Alguns são velhos conhecidos

- $m = 1$, $n = 2$, $\delta = 90°$: $x = \cos t$, $y = \operatorname{sen}2t$. Um oito, e não é a [lemniscata](/conceitos/lemniscata).
- $m = 1$, $n = 2$, $\delta = 45°$: com $x = \operatorname{sen}(t + 45°)$, $y = \operatorname{sen}2t = 2x^2 - 1$. Um pedaço de **parábola**, percorrido na ida e na volta.

```conta
De onde vem a parábola
\cos 2u = 1 - 2\operatorname{sen}^2 u | o cosseno do dobro
u = t + 45°: \quad \cos(2t + 90°) = 1 - 2x^2 | o seno de $u$ é o $x$
\cos(2t + 90°) = -\operatorname{sen}2t = -y | adiantar 90° troca cosseno por menos seno
-y = 1 - 2x^2 \;\Rightarrow\; y = 2x^2 - 1 | troque os sinais
```

> [!sim] Limpar o para-brisa do satélite
>
> Alguns telescópios varrem o céu em Lissajous: a curva cobre tudo, é suave, e o motor nunca precisa frear de repente. Impressoras de laser e projetores com espelho vibrante fazem o mesmo.

## Treine

**1.** Que figura é $x = \operatorname{sen}t$, $y = \operatorname{sen}t$?

> [!resposta] Ver a resposta
>
> Os dois são iguais: $y = x$.
>
> O seno vai de $-1$ a $1$.
>
> O **segmento** da reta $y = x$ nesse intervalo.

**2.** E $x = \cos t$, $y = 2\operatorname{sen}t$?

> [!resposta] Ver a resposta
>
> $\cos t = x$ e $\operatorname{sen}t = \frac{y}{2}$.
>
> $x^2 + \frac{y^2}{4} = 1$.
>
> Uma **elipse**, de semieixos 1 e 2.

**3.** Ritmos 440 e 660. Razão?

> [!resposta] Ver a resposta
>
> $\frac{440}{660} = \frac{44}{66} = \frac{2}{3}$.
>
> $2 : 3$: uma **quinta**.
