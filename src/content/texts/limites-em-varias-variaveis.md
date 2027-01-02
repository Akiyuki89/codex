> [!definicao]
>
> $\lim_{(x, y) \to (a, b)} f(x, y) = L$ quer dizer: a função se aproxima de $L$ **por qualquer caminho** que leve a $(a, b)$.

> [!analogia] Chegar à praça
>
> Em uma rua reta, você chega a um ponto pela esquerda ou pela direita. Dois jeitos. A uma **praça**, chega-se de qualquer direção, em linha reta, em curva, em espiral. O limite existe quando **todos** os que chegam contam a mesma história sobre a praça. Se dois visitantes discordam, não há acordo.

```figura
titulo: A altura na chegada depende da direção
plano: -3.2 3.2 -2.2 2.6
altura: igual
eixos: nenhum
vista: 40 35
controle: angulo 0 180 45 5
leitura: chegando pelo ângulo {angulo}°, o limite é {sen(2*angulo*pi/180)/2}
superficie3 neutro: u*cos(v) u*sen(v) 1.5*sen(v)*cos(v) 0.05 2 0 2*pi
segmento3 ambar: 2*cos(angulo*pi/180) 2*sen(angulo*pi/180) 0.75*sen(2*angulo*pi/180) 0 0 0.75*sen(2*angulo*pi/180)
ponto3 ambar: 0 0 0.75*sen(2*angulo*pi/180)
```

O desenho é $f(x, y) = \frac{xy}{x^2 + y^2}$, com a altura ampliada. Perto da origem, ela é uma escada em caracol.

## Primeiro, substitua

Se a função é contínua no ponto, acabou:

$$
\lim_{(x, y) \to (1, 2)} (x^2 y + 3) = 1^2 \cdot 2 + 3 = 5
$$

Confira chegando perto: em $(1,01;\ 2,01)$, dá $1,0201 \cdot 2,01 + 3 = 5,0504$. Em $(1,001;\ 2,001)$, dá $5,005$. Está indo para 5.

O trabalho começa quando dá $\frac{0}{0}$.

## Provar que não existe: dois caminhos

**$\lim_{(x, y) \to (0, 0)} \frac{xy}{x^2 + y^2}$.**

### 1. Pelo eixo x

$y = 0$: $\frac{0}{x^2} = 0$

### 2. Pela diagonal

$y = x$: $\frac{x^2}{2x^2} = \frac{1}{2}$

### 3. Compare

$0 \neq \frac{1}{2}$

### 4. Conclua

**Não existe**

Dá para tratar **todas** as retas de uma vez, com uma inclinação $m$ qualquer:

```conta
Chegar pela reta $y = mx$
\frac{x \cdot \verde{y}}{x^2 + \verde{y}^2} = \frac{x \cdot \verde{mx}}{x^2 + \verde{(mx)^2}} | troque cada $y$ por $mx$
= \frac{m x^2}{x^2 + m^2 x^2} | em cima, $x \cdot x = x^2$; embaixo, o quadrado pega o $m$ e o $x$
= \frac{m x^2}{x^2(1 + m^2)} | ponha $x^2$ em evidência embaixo
= \frac{m}{1 + m^2} | cancele $x^2$ com $x^2$, que não é zero no caminho
m = 0 \to 0 \qquad m = 1 \to \frac{1}{2} \qquad m = 2 \to \frac{2}{5} | cada direção conta uma história: o limite **não existe**
```

> [!sim] Caminhos para tentar
>
> $y = 0$, $x = 0$, $y = x$, $y = mx$. Se a resposta depende de $m$, acabou. Se todas as retas concordam, tente $y = x^2$.

## Concordar nas retas não basta

**$\frac{x^2 y}{x^4 + y^2}$.** Comece pelas retas:

```conta
Por qualquer reta $y = mx$, com $m \neq 0$
\frac{x^2 \cdot mx}{x^4 + (mx)^2} = \frac{m x^3}{x^4 + m^2 x^2} | troque $y$ por $mx$ e junte as potências
= \frac{m x^3}{x^2(x^2 + m^2)} = \frac{m x}{x^2 + m^2} | tire $x^2$ em evidência embaixo e cancele com o $x^3$ de cima
x \to 0 \Rightarrow \frac{m \cdot 0}{0 + m^2} = 0 | embaixo sobrou $m^2$, que não é zero: o limite é 0
```

Com $m = 0$ a fração já começa em $\frac{0}{x^4} = 0$. Na reta em pé, $x = 0$, também: $\frac{0}{y^2} = 0$. Todas as retas dizem **0**. Parece decidido. Agora venha pela parábola:

```conta
Pela parábola $y = x^2$
\frac{x^2 \cdot \verde{x^2}}{x^4 + (\verde{x^2})^2} | troque $y$ por $x^2$
= \frac{x^4}{x^4 + x^4} = \frac{x^4}{2x^4} | $(x^2)^2 = x^4$, e embaixo são dois iguais
= \frac{1}{2} | cancele $x^4$: a altura é $\frac{1}{2}$ no caminho inteiro
```

Um caminho diz 0 e outro diz $\frac{1}{2}$: não existe. Há uma crista fina, em forma de parábola, que nenhuma reta acompanha.

> [!nao] “Testei cinco caminhos e deu sempre 3”
>
> Isso é uma **suspeita**, e não uma prova. Caminhos só servem para **derrubar**.

## Provar que existe

**Coordenadas polares.** Troque $x = r\cos\theta$ e $y = r\operatorname{sen}\theta$. Chegar à origem é $r \to 0$, com $\theta$ **qualquer**.

```conta
O limite de $\frac{x^2 y}{x^2 + y^2}$ na origem
x^2 + y^2 = r^2\cos^2\theta + r^2\operatorname{sen}^2\theta = r^2 | embaixo: $\cos^2\theta + \operatorname{sen}^2\theta = 1$
x^2 y = r^2\cos^2\theta \cdot r\operatorname{sen}\theta = r^3\cos^2\theta\operatorname{sen}\theta | em cima: junte os três $r$
\frac{r^3\cos^2\theta\operatorname{sen}\theta}{r^2} = r\cos^2\theta\operatorname{sen}\theta | divida: $r^3$ por $r^2$ deixa um $r$
-1 \le \cos^2\theta\operatorname{sen}\theta \le 1 | cada fator fica entre $-1$ e 1, em qualquer direção
-r \le r\cos^2\theta\operatorname{sen}\theta \le r | multiplique tudo por $r$, que é positivo
r \to 0 \Rightarrow \text{limite } 0 | as duas pontas vão a 0 e prendem o meio, por **todos** os caminhos
```

Com números, em $(0,01;\ 0,01)$: $\frac{0,0001 \cdot 0,01}{0,0002} = 0,005$. Mais perto, menor ainda.

> [!atencao] O θ precisa sumir ou ficar preso
>
> Se sobrar uma expressão que depende de $\theta$ sem um $r$ na frente, o limite **não existe**.

**Confronto.** O mesmo limite, sem polares:

```conta
Prender a função entre duas que vão a 0
\frac{x^2}{x^2 + y^2} \le 1 | embaixo há o mesmo $x^2$ e mais alguma coisa: a fração não passa de 1
\left\lvert \frac{x^2 y}{x^2 + y^2} \right\rvert = \frac{x^2}{x^2 + y^2} \cdot \lvert y \rvert | separe o $y$ do resto
0 \le \left\lvert \frac{x^2 y}{x^2 + y^2} \right\rvert \le \lvert y \rvert | troque a fração por 1, que é maior ou igual
y \to 0 \Rightarrow \text{limite } 0 | quem está preso entre 0 e $\lvert y \rvert$ vai junto
```

**Trocar por uma variável.** Se tudo aparece como $x^2 + y^2$, chame de $u$:

$$
\lim \frac{\operatorname{sen}(x^2 + y^2)}{x^2 + y^2} = \lim_{u \to 0} \frac{\operatorname{sen} u}{u} = 1
$$

## Continuidade

$f$ é contínua em $(a, b)$ se o limite existe e é igual a $f(a, b)$. Polinômios, seno, exponencial e suas combinações são contínuos onde existem. Só desconfie das divisões por zero e das funções definidas por partes.

## Indo mais fundo: um redemoinho no alto da cabeça

Penteie o cabelo de uma bola peluda, sem deixar nenhum fio em pé e sem descontinuidade. É **impossível**: sempre sobra pelo menos um redemoinho, um ponto em que a direção não tem limite. É o **teorema da bola cabeluda**, de Poincaré, que Brouwer levou a mais dimensões em 1912.

A direção do vento na superfície da Terra é um penteado desses. Então, a cada instante, existe ao menos um ponto do planeta em que o vento horizontal é **zero**. Ninguém precisou medir nada: é a forma da esfera que obriga. Uma rosquinha, por outro lado, dá para pentear sem problema. A pergunta sobre limites em um ponto acaba revelando se o objeto tem um buraco.

## Treine

**1.** $\lim_{(x, y) \to (0, 0)} \frac{x^2 - y^2}{x^2 + y^2}$

> [!resposta] Ver a resposta
>
> Pelo eixo $x$, com $y = 0$: $\frac{x^2 - 0}{x^2 + 0} = 1$.
>
> Pelo eixo $y$, com $x = 0$: $\frac{0 - y^2}{0 + y^2} = -1$.
>
> $1 \neq -1$: o limite **não existe**.

**2.** $\lim_{(x, y) \to (0, 0)} \frac{x^3 + y^3}{x^2 + y^2}$

> [!resposta] Ver a resposta
>
> Em polares, em cima: $r^3\cos^3\theta + r^3\operatorname{sen}^3\theta$. Embaixo: $r^2$.
>
> $$
> \frac{r^3(\cos^3\theta + \operatorname{sen}^3\theta)}{r^2} = r(\cos^3\theta + \operatorname{sen}^3\theta)
> $$
>
> O parêntese fica entre $-2$ e 2, e o $r$ vai a 0. Limite **0**.

**3.** $\lim_{(x, y) \to (2, 1)} \frac{x + y}{x - y}$

> [!resposta] Ver a resposta
>
> Embaixo, $2 - 1 = 1$, que não é zero. Então pode substituir direto.
>
> $\frac{2 + 1}{2 - 1} = \frac{3}{1}$ = **3**.
