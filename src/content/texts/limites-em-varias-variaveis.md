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
\lim_{(x, y) \to (1, 2)} (x^2 y + 3) = 1 \cdot 2 + 3 = 5
$$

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

> [!sim] Caminhos para tentar
>
> $y = 0$, $x = 0$, $y = x$, $y = mx$. Se a resposta depende de $m$, acabou. Se todas as retas concordam, tente $y = x^2$.

## Concordar nas retas não basta

**$\frac{x^2 y}{x^4 + y^2}$.** Por qualquer reta $y = mx$, o limite é **0**. Parece decidido. Agora venha pela parábola $y = x^2$:

$$
\frac{x^2 \cdot x^2}{x^4 + x^4} = \frac{1}{2}
$$

Não existe. Há uma crista fina, em forma de parábola, que nenhuma reta acompanha.

> [!nao] “Testei cinco caminhos e deu sempre 3”
>
> Isso é uma **suspeita**, e não uma prova. Caminhos só servem para **derrubar**.

## Provar que existe

**Coordenadas polares.** Troque $x = r\cos\theta$ e $y = r\operatorname{sen}\theta$. Chegar à origem é $r \to 0$, com $\theta$ **qualquer**.

**$\lim \frac{x^2 y}{x^2 + y^2}$:**

$$
\frac{r^3\cos^2\theta\operatorname{sen}\theta}{r^2} = r\cos^2\theta\operatorname{sen}\theta
$$

$\cos^2\theta\operatorname{sen}\theta$ nunca passa de 1. O $r$ vai a zero e leva tudo. Limite **0**, por todos os caminhos.

> [!atencao] O θ precisa sumir ou ficar preso
>
> Se sobrar uma expressão que depende de $\theta$ sem um $r$ na frente, o limite **não existe**.

**Confronto.** $0 \le \left\lvert \frac{x^2 y}{x^2 + y^2} \right\rvert \le \lvert y \rvert \to 0$, porque $\frac{x^2}{x^2 + y^2} \le 1$. O mesmo resultado.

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
> Pelo eixo $x$, 1; pelo eixo $y$, $-1$. Não existe.

**2.** $\lim_{(x, y) \to (0, 0)} \frac{x^3 + y^3}{x^2 + y^2}$

> [!resposta] Ver a resposta
>
> $r(\cos^3\theta + \operatorname{sen}^3\theta) \to 0$.

**3.** $\lim_{(x, y) \to (2, 1)} \frac{x + y}{x - y}$

> [!resposta] Ver a resposta
>
> Direto: $\frac{3}{1} = 3$.
