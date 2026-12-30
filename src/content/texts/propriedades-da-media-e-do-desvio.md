> [!definicao]
>
> Se cada dado $x$ vira $y = ax + b$, então

$$
\bar{y} = a\bar{x} + b \qquad s_y = |a|\,s_x \qquad s_y^2 = a^2 s_x^2
$$

> [!analogia] A foto e o zoom
>
> Andar com a câmera para o lado muda **onde** as pessoas aparecem na foto, mas não a distância entre elas. Dar zoom muda as duas coisas. Somar é andar. Multiplicar é dar zoom.

```figura
titulo: Somar empurra, multiplicar estica
plano: -2.8 14.8 -1.6 3.4
altura: 230
eixos: x
marcas: 2 0
controle: a 0.5 2 1 0.25
controle: b -2 6 0 1
leitura: média {3*a+b}, desvio {a*raiz(2)}
ponto neutro: 1 2
ponto neutro: 2 2
ponto neutro: 3 2
ponto neutro: 4 2
ponto neutro: 5 2
texto neutro: 8.4 2 | originais
ponto verde: a+b 0.9
ponto verde: 2*a+b 0.9
ponto verde: 3*a+b 0.9
ponto verde: 4*a+b 0.9
ponto verde: 5*a+b 0.9
seta ambar: 3*a+b 0.1 3*a+b 0.6
```

## A tabela

| Faça com tudo | Média | Desvio |
| --- | --- | --- |
| $+5$ | $+5$ | igual |
| $\cdot 3$ | $\cdot 3$ | $\cdot 3$ |
| $\cdot (-1)$ | troca o sinal | igual |
| $\cdot 1{,}8 + 32$ | $\cdot 1{,}8 + 32$ | $\cdot 1{,}8$ |

A mediana e os quartis seguem a mesma regra da média.

## Passo a passo

**Uma semana teve média de 20 °C e desvio de 5 °C. E em Fahrenheit?**

### 1. A fórmula

$F = 1{,}8C + 32$

### 2. Média

$1{,}8 \cdot 20 + 32 = 68$

### 3. Desvio

$1{,}8 \cdot 5 = 9$, **sem** o 32

### 4. Variância

de 25 para 81

## Padronizar

Subtraia a média e divida pelo desvio:

$$
z = \frac{x - \bar{x}}{s}
$$

O resultado tem média 0 e desvio 1, em qualquer unidade. É o que permite comparar uma nota em português com uma em matemática (veja o [escore z](/conceitos/escore-z)) e é passo obrigatório em vários métodos que misturam reais com quilos.

> [!atencao] Padronizar não faz virar sino
>
> O **formato** continua igual. Dados tortos padronizados são tortos, com média 0 e desvio 1.

## Juntar dois grupos

**A média geral** é [ponderada](/conceitos/media-ponderada) pelos tamanhos. **A variância geral** tem duas partes:

$$
\sigma^2 = \text{média das variâncias} + \text{variância das médias}
$$

**Exemplo:** duas turmas do mesmo tamanho, médias 4 e 8, as duas com variância 1.

- Média das variâncias: 1.
- Variância das médias: $\frac{(4-6)^2 + (8-6)^2}{2} = 4$.
- Total: $\sigma^2 = 5$, desvio $2{,}24$.

Cada turma é bem homogênea. Juntas, parecem espalhadas. Essa divisão entre “dentro” e “entre” é a semente da [ANOVA](/conceitos/anova).

> [!nao] O que não passa
>
> A média de $x^2$ **não é** o quadrado da média, e a média de $\frac{1}{x}$ não é o inverso da média. A regra só vale para $ax + b$.

## Treine

**1.** Salários com média 3000 e desvio 800. Todos ganham 10% mais 200 reais. Novas medidas?

> [!resposta] Ver a resposta
>
> Média 3500, desvio 880.

**2.** Um dado vale 26, com média 20 e desvio 4. O $z$?

> [!resposta] Ver a resposta
>
> $1{,}5$.

**3.** Os dados estão em metros, com variância 4. E em centímetros?

> [!resposta] Ver a resposta
>
> $4 \cdot 100^2 = 40\,000$.
