> [!definicao]
>
> Se $A$ e $B$ são [qui-quadrado](/conceitos/distribuicao-qui-quadrado) independentes, com $\nu_1$ e $\nu_2$ graus de liberdade, a razão

$$
F = \frac{A/\nu_1}{B/\nu_2}
$$

tem distribuição **F** com $(\nu_1, \nu_2)$ graus de liberdade.

> [!analogia] Barulho contra barulho
>
> A festa do vizinho está alta ou sou eu que estou sensível? Compare: o barulho da festa **dividido** pelo barulho normal da rua. Deu 1,2? É rua. Deu 8? É festa. A F faz isso com espalhamentos: divide um pelo outro e diz quando o resultado é grande demais para ser acaso.

```figura
titulo: O 1 é o ponto neutro
plano: -0.2 6.2 -0.04 1.02
altura: 260
eixos: x
marcas: 1 0
controle: a 2 20 4 1
controle: b 4 40 20 2
leitura: F com ({a}, {b}) graus de liberdade
curva verde: gama((a+b)/2)/(gama(a/2)*gama(b/2))*(a/b)^(a/2)*x^(a/2-1)*(1+a*x/b)^(0-(a+b)/2) 0.02 6.2
segmento ambar: 1 0 1 0.08
```

## Passo a passo

**Duas máquinas. A: 11 peças, variância 24. B: 16 peças, variância 8. A varia mais mesmo?**

### 1. Divida a maior pela menor

$F = \frac{24}{8} = 3$

### 2. Graus de liberdade

$(10, 15)$

### 3. Na tabela, para 5%

$2{,}54$

### 4. Compare

$3 > 2{,}54$: sim, varia mais

## Por que dividir variâncias dá uma F

```conta
Da razão de variâncias à definição
\frac{(n-1)s^2}{\sigma^2} = A \sim \chi^2_{\nu}, \quad \nu = n - 1 | o resultado da qui-quadrado
\frac{s^2}{\sigma^2} = \frac{A}{\nu} | divida por $n - 1$
\frac{s_1^2/\sigma^2}{s_2^2/\sigma^2} = \frac{A/\nu_1}{B/\nu_2} | faça isso nas duas amostras e divida
\frac{s_1^2}{s_2^2} = F | se as variâncias verdadeiras são iguais, $\sigma^2$ cancela
```

```conta
Com as máquinas
\nu_1 = 11 - 1 = 10 \qquad \nu_2 = 16 - 1 = 15 | um grau a menos que o número de peças
F = \frac{24}{8} = 3 | a maior variância em cima
3 > 2,54 | máquinas iguais passariam de 2,54 em 5% das vezes
```

## Alguns limites de 5%

| $\nu_1$ | $\nu_2 = 10$ | $20$ | $60$ |
| --- | --- | --- | --- |
| 1 | 4,96 | 4,35 | 4,00 |
| 2 | 4,10 | 3,49 | 3,15 |
| 3 | 3,71 | 3,10 | 2,76 |
| 4 | 3,48 | 2,87 | 2,53 |

Com mais dados embaixo, o limite cai: fica mais fácil perceber uma diferença.

## Propriedades

- Só tem valores positivos, porque variância não é negativa.
- Trocar em cima e embaixo inverte: se $F \sim F(\nu_1, \nu_2)$, então $\frac{1}{F} \sim F(\nu_2, \nu_1)$.
- $t^2$ com $\nu$ graus é uma $F(1, \nu)$. Confira: $2{,}09^2 \approx 4{,}35$ ✓

```conta
Por que $t^2$ é uma F
t = \frac{Z}{\sqrt{\chi^2_\nu/\nu}} | a t, escrita como razão
t^2 = \frac{Z^2}{\chi^2_\nu/\nu} | eleve ao quadrado: a raiz some
= \frac{\chi^2_1/1}{\chi^2_\nu/\nu} | um $Z^2$ sozinho é qui-quadrado com 1 grau
t^2 \sim F(1, \nu) | é a definição da F, com $\nu_1 = 1$
```

## Para que serve de verdade

Comparar duas máquinas é o uso menos comum. O principal está na [ANOVA](/conceitos/anova): dividir o espalhamento **entre** grupos pelo espalhamento **dentro** deles. Se as médias forem iguais, as duas medidas estimam a mesma coisa e o F fica perto de 1.

Na [regressão](/conceitos/regressao-com-varias-variaveis), o F compara o que o modelo **explica** com o que **sobra**.

> [!atencao] A ordem dos graus importa
>
> $F(4, 20)$ e $F(20, 4)$ são curvas bem diferentes: os limites de 5% são 2,87 e 5,80. O primeiro número é sempre o do **numerador**.

> [!nao] Sensível à normalidade
>
> Para comparar duas variâncias, o teste F falha com dados não normais. Existe um substituto mais resistente, o teste de Levene. Na ANOVA o problema é bem menor.

## Treine

**1.** Variâncias 30 (21 dados) e 12 (11 dados). F e graus?

> [!resposta] Ver a resposta
>
> $$
> F = \frac{30}{12} = 2{,}5
> $$
>
> Graus: $21 - 1 = 20$ em cima e $11 - 1 = 10$ embaixo.
>
> **$F = 2{,}5$, com $(20, 10)$**.

**2.** Se as duas variâncias verdadeiras são iguais, F fica perto de quanto?

> [!resposta] Ver a resposta
>
> As duas estimativas ficam perto do mesmo $\sigma^2$:
>
> $$
> \frac{s_1^2}{s_2^2} \approx \frac{\sigma^2}{\sigma^2} = 1
> $$

**3.** Com $t = 3$ e 20 graus, que F corresponde?

> [!resposta] Ver a resposta
>
> $t^2$ com 20 graus é uma $F(1, 20)$:
>
> $$
> F = 3^2 = 9
> $$
