> [!definicao]
>
> Um **sistema** tem várias incógnitas que influenciam umas às outras:

$$
\begin{cases} x' = ax + by \\ y' = cx + dy \end{cases}
$$

> [!analogia] Raposas e coelhos
>
> Muitos coelhos: as raposas comem bem e se multiplicam. Muitas raposas: os coelhos somem. Sem coelhos, as raposas passam fome e diminuem. Com poucas raposas, os coelhos voltam. Não dá para prever um **sem** o outro. As duas histórias precisam ser resolvidas juntas.

```figura
titulo: O ciclo das raposas e dos coelhos
plano: -0.3 4 -0.3 3.4
altura: igual
nivel lilas: x-ln(abs(x)+0.00001)+y-ln(abs(y)+0.00001)+50*(abs(x)-x)+50*(abs(y)-y) 2.1 2.5 3.1
ponto ambar: 1 1
passo: Horizontal: coelhos. Vertical: raposas.
texto neutro: 3.2 0.25 | coelhos →
texto neutro: 0.75 3.1 | raposas ↑
passo: Muitos coelhos: as raposas aumentam.
seta verde: 2.36 0.8 2.36 1.35
passo: Muitas raposas: os coelhos diminuem.
seta erro: 1.3 2.36 0.75 2.36
passo: E a história se repete.
seta verde: 0.3 1.2 0.3 0.75
seta verde: 0.75 0.3 1.3 0.3
```

## O plano de fase

Esqueça o tempo por um momento. Desenhe $x$ em um eixo e $y$ no outro. Em cada ponto, a seta $(x', y')$ diz para onde ir: é um [campo vetorial](/conceitos/campos-vetoriais). A solução é o caminho que segue as setas.

## Resolver um sistema linear

**$x' = x + 2y$, $\; y' = 2x + y$.** O chute é $e^{rt}$ vezes uma **direção** fixa $(p, q)$.

### 1. Monte a tabela

$\begin{pmatrix} 1 & 2 \\ 2 & 1 \end{pmatrix}$

### 2. Equação característica

$(1 - r)(1 - r) - 4 = 0$

### 3. Raízes

$r = 3$ e $r = -1$

### 4. Direções

$r = 3$: $(1, 1)$. $r = -1$: $(1, -1)$

### 5. Some

$x = C_1 e^{3t} + C_2 e^{-t}$ e $y = C_1 e^{3t} - C_2 e^{-t}$

Os números $r$ se chamam **autovalores**, e as direções, **autovetores**. Eles são a estrela da Álgebra Linear.

Para uma tabela $2 \times 2$ qualquer, a equação é

$$
r^2 - (a + d)\,r + (ad - bc) = 0
$$

## Os quatro retratos

```figura
titulo: O autovalor decide o desenho
plano: -2.6 2.6 -2.1 2.1
altura: igual
passo: Nó: dois negativos. Tudo cai no centro.
campo verde: -x -2*y 0.65
parametrica ambar: 2.4*exp(-t) 1.9*exp(-2*t) 0 5
parametrica ambar: -2.4*exp(-t) 1.9*exp(-2*t) 0 5
passo: Sela: um positivo, um negativo. Chega perto e foge.
campo erro: x+2*y 2*x+y 0.65
parametrica ambar: 0.02*exp(3*t)+1.8*exp(-t) 0.02*exp(3*t)-1.8*exp(-t) 0 1.6
parametrica ambar: -0.02*exp(3*t)-1.8*exp(-t) -0.02*exp(3*t)+1.8*exp(-t) 0 1.6
passo: Espiral: complexos com parte real negativa.
campo lilas: -0.3*x-y x-0.3*y 0.65
parametrica ambar: 2*exp(-0.3*t)*cos(t) 2*exp(-0.3*t)*sen(t) 0 14
passo: Centro: imaginários puros. Gira para sempre.
campo lilas: -y x 0.65
circulo ambar: 0 0 1
circulo ambar: 0 0 1.7
```

| Autovalores | Retrato | Estável? |
| --- | --- | --- |
| dois negativos | nó | sim |
| dois positivos | nó | não |
| sinais opostos | sela | não |
| $-\alpha \pm \beta i$ | espiral | sim |
| $+\alpha \pm \beta i$ | espiral | não |
| $\pm\beta i$ | centro | gira |

Na tabela, $\alpha$ é positivo: o que conta é o **sinal** na frente dele.

> [!sim] Só os sinais
>
> Para saber se é estável, não resolva nada. Olhe a **parte real** dos autovalores. Todas negativas: tudo se acalma.

## Segunda ordem é um sistema disfarçado

Chame a velocidade de $v = x'$. A [mola](/conceitos/massa-mola-e-amortecimento) $x'' + cx' + kx = 0$ vira

$$
x' = v \qquad\qquad v' = -kx - cv
$$

Posição e velocidade, no plano de fase: a mola sem freio é um **centro**, e com freio, uma **espiral**. Todo programa de simulação faz essa troca antes de começar.

## Presa e predador

$$
x' = \alpha x - \beta xy \qquad\qquad y' = \delta xy - \gamma y
$$

É o modelo de **Lotka-Volterra**, não linear. O equilíbrio está em $\left(\frac{\gamma}{\delta}, \frac{\alpha}{\beta}\right)$, e em volta dele tudo gira. O pico das raposas vem **depois** do pico dos coelhos, um quarto de ciclo atrás.

> [!nao] Resolver uma equação de cada vez
>
> $x' = x + 2y$ não se resolve sozinha: $y$ também muda. A não ser que a tabela tenha um **zero** fora da diagonal. Aí comece pela equação que só tem uma letra.

> [!nao] Confundir caminho com gráfico
>
> No plano de fase não há eixo do tempo. Um círculo ali quer dizer “repete para sempre”.

## Indo mais fundo: a borboleta de Lorenz

Em 1961, o meteorologista **Edward Lorenz** rodava uma simulação do clima e quis rever um trecho. Para economizar tempo, digitou um número da folha impressa: 0,506, em vez dos 0,506127 da memória. Foi tomar café. Na volta, a previsão era **completamente outra**. Um erro de uma parte em quatro mil virou um clima diferente em dois meses simulados.

Ele simplificou tudo até três equações com três incógnitas, e o efeito continuava lá. O caminho no espaço de fase dá voltas em duas asas, parecidas com as de uma borboleta, sem nunca se repetir. É **caos**: regras exatas, sem sorteio nenhum, e impossíveis de prever a longo prazo, porque ninguém mede o começo com infinitas casas. Com **duas** equações autônomas, isso não pode acontecer: no plano, os caminhos não se cruzam e ficam presos. É preciso a terceira dimensão para dar o nó. Por isso a previsão do tempo é boa para amanhã e inútil para daqui a um mês.

## Treine

**1.** Autovalores de $x' = 2x$, $y' = -3y$. Que retrato é?

> [!resposta] Ver a resposta
>
> 2 e $-3$: sela.

**2.** Escreva $x'' + 5x' + 6x = 0$ como sistema.

> [!resposta] Ver a resposta
>
> $x' = v$, $v' = -6x - 5v$.

**3.** Um sistema tem autovalores $-1 \pm 4i$. O que acontece com o tempo?

> [!resposta] Ver a resposta
>
> Gira e se aproxima do centro: espiral estável.
