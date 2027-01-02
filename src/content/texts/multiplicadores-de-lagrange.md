> [!definicao]
>
> Para achar o máximo ou o mínimo de $f(x, y)$ **obedecendo** à restrição $g(x, y) = c$, procure os pontos em que os gradientes são **paralelos**:

$$
\nabla f = \ambar{\lambda}\, \nabla g \qquad\text{e}\qquad g(x, y) = c
$$

O número $\ambar{\lambda}$ é o **multiplicador de Lagrange**.

> [!analogia] O ponto mais alto da trilha
>
> Você quer o ponto mais alto, mas não pode sair da **trilha**. Ela sobe cruzando as curvas de nível, uma por uma. Enquanto cruza, ainda dá para subir. No instante em que a trilha só **encosta** em uma curva de nível, sem cruzar, acabou: dali para a frente, desce. O ponto mais alto é onde a trilha e a curva de nível se **tangenciam**.

```figura
titulo: Ande na trilha até só encostar na curva de nível
plano: -0.4 6.4 -0.4 4.4
altura: igual
marcas: 1 1
controle: x 0.4 5.6 1.6 0.1
leitura: no ponto ({x}; {(6-x)/1.5}): x·y = {x*(6-x)/1.5}
nivel neutro: x*y 2 4 8
nivel ambar: x*y 6
segmento verde: 0 4 6 0
ponto verde: x (6-x)/1.5
texto ambar: 4.9 1.75 | nível 6
```

O máximo é **6**, em $x = 3$. Ali, a reta verde só encosta na curva âmbar.

## Por que paralelos

$\nabla f$ é perpendicular à curva de nível de $f$. $\nabla g$ é perpendicular à trilha. Se as duas curvas se **tangenciam**, têm a mesma perpendicular: os gradientes apontam para o mesmo lado, ou para lados opostos.

```conta
A mesma coisa, com a regra da cadeia
h(t) = f(x(t),\, y(t)) | a altura de quem anda na trilha $\vec{r}(t)$
h'(t) = \nabla f \cdot \vec{r}\,'(t) | a inclinação que essa pessoa sente
h'(t) = 0 \Rightarrow \nabla f \perp \vec{r}\,' | no ponto mais alto da trilha ela é zero
g(\vec{r}(t)) = c \Rightarrow \nabla g \perp \vec{r}\,' | na trilha $g$ não muda: derive, e dá zero também
\nabla f = \ambar{\lambda}\, \nabla g | no plano, dois vetores perpendiculares à mesma direção estão na mesma reta
```

## O roteiro

**Máximo de $xy$, com $2x + 3y = 12$.**

### 1. Gradientes

$(y, x)$ e $(2, 3)$

### 2. Paralelos

$y = 2\lambda$ e $x = 3\lambda$

### 3. Use a restrição

$6\lambda + 6\lambda = 12$: $\lambda = 1$

### 4. Resposta

$x = 3$, $y = 2$, máximo **6**

```conta
O sistema, resolvido linha a linha
f = xy \Rightarrow \nabla f = (y,\; x) | em $x$ sobra $y$; em $y$ sobra $x$
g = 2x + 3y \Rightarrow \nabla g = (2,\; 3) | as parciais da restrição
y = \ambar{\lambda} \cdot 2 \qquad x = \ambar{\lambda} \cdot 3 | iguale casa por casa: $\nabla f = \lambda\nabla g$
2(3\ambar{\lambda}) + 3(2\ambar{\lambda}) = 12 | ponha $x$ e $y$ na restrição $2x + 3y = 12$
12\ambar{\lambda} = 12 \Rightarrow \ambar{\lambda} = 1 | $6\lambda + 6\lambda$; divida por 12
x = 3 \cdot 1 = 3 \qquad y = 2 \cdot 1 = 2 | volte com o $\lambda$
f(3, 2) = 3 \cdot 2 = 6 | o valor máximo
```

Confira por outro caminho, sem Lagrange:

```conta
Isolar e usar Cálculo 1
y = \frac{12 - 2x}{3} = 4 - \frac{2x}{3} | isole o $y$ na restrição
xy = 4x - \frac{2x^2}{3} | ponha na função: só sobrou o $x$
4 - \frac{4x}{3} = 0 \Rightarrow x = 3 | derivada igual a zero: $4x = 12$
y = 4 - 2 = 2 \Rightarrow xy = 6 | o mesmo ponto e o mesmo máximo
```

Vizinhos na trilha perdem: em $x = 2,7$, $y = 2,2$ e o produto é $5,94$. Em $x = 3,3$, $y = 1,8$ e dá $5,94$.

São **três** equações e três incógnitas: $x$, $y$ e $\lambda$.

> [!sim] Elimine o λ dividindo
>
> $\frac{y}{x} = \frac{2}{3}$. Divida uma equação pela outra, e o $\lambda$ some. Só confira antes se não está dividindo por zero.

## Com uma curva

**Pontos de $x^2 + y^2 = 25$ em que $3x + 4y$ é máximo e mínimo.**

```conta
O sistema da reta com o círculo
3 = \lambda \cdot 2x \qquad 4 = \lambda \cdot 2y | $\nabla f = (3, 4)$ e $\nabla g = (2x, 2y)$
\frac{4}{3} = \frac{2\lambda y}{2\lambda x} = \frac{y}{x} | divida a segunda pela primeira: $2\lambda$ cancela
y = \frac{4x}{3} | multiplique os dois lados por $x$
x^2 + \frac{16x^2}{9} = 25 | ponha na restrição; $\left(\frac{4}{3}\right)^2 = \frac{16}{9}$
\frac{25x^2}{9} = 25 \Rightarrow x^2 = 9 | $\frac{9}{9} + \frac{16}{9} = \frac{25}{9}$; divida por 25 e multiplique por 9
x = 3,\; y = 4 \quad \text{ou} \quad x = -3,\; y = -4 | dois candidatos; o $y$ vem de $\frac{4x}{3}$
```

Pode dividir porque nem $x$ nem $\lambda$ são zero: se fossem, a primeira equação diria $3 = 0$.

| Ponto | $3x + 4y$ |
| --- | --- |
| $(3, 4)$ | $25$, máximo |
| $(-3, -4)$ | $-25$, mínimo |

O método dá **candidatos**. Compare os valores no fim.

## Três variáveis

```conta
A maior caixa retangular com $x + y + z = 30$
\nabla(xyz) = (yz,\; xz,\; xy) | cada parcial deixa as outras duas letras
yz = \lambda \qquad xz = \lambda \qquad xy = \lambda | a restrição tem gradiente $(1, 1, 1)$
yz = xz \Rightarrow y = x | os dois valem $\lambda$; divida por $z$, que é uma medida e não é zero
xz = xy \Rightarrow z = y | o mesmo, dividindo por $x$
3x = 30 \Rightarrow x = 10 | as três medidas são iguais: ponha na restrição
V = 10 \cdot 10 \cdot 10 = 1000 | a maior caixa é um **cubo**
```

Compare com outra caixa que soma 30: $9 \cdot 10 \cdot 11 = 990$. Menor.

Com duas restrições, usam-se dois multiplicadores: $\nabla f = \lambda\nabla g + \mu\nabla h$.

> [!nao] Esquecer a restrição no sistema
>
> $\nabla f = \lambda\nabla g$ sozinho tem infinitas soluções. A equação $g = c$ faz parte.

> [!nao] Achar que λ é a resposta
>
> $\lambda$ é um ajudante. A pergunta é sobre $x$, $y$ e o valor de $f$.

> [!atencao] Região inteira
>
> Se a restrição é $g \le c$, use os críticos comuns no interior e Lagrange na borda. Depois, [compare](/conceitos/maximos-e-minimos-em-uma-regiao).

## Indo mais fundo: λ é um preço

O $\lambda$ parece um truque, e é a informação mais valiosa do problema:

$$
\lambda = \frac{d(\text{melhor valor})}{dc}
$$

Ele diz quanto o resultado melhoraria se a restrição afrouxasse **uma unidade**. No primeiro exemplo, $\lambda = 1$. Vamos conferir com 13 no lugar de 12:

```conta
Afrouxar a restrição em uma unidade
2x + 3y = c \Rightarrow 12\lambda = c \Rightarrow \lambda = \frac{c}{12} | o mesmo sistema, com $c$ no lugar do 12
x = 3\lambda = \frac{c}{4} \qquad y = 2\lambda = \frac{c}{6} | as respostas, para qualquer $c$
M(c) = xy = \frac{c}{4} \cdot \frac{c}{6} = \frac{c^2}{24} | o melhor valor que se consegue com $c$
M(12) = \frac{144}{24} = 6 \qquad M(13) = \frac{169}{24} \approx 7,04 | subiu 1,04: cerca de **1**
M'(c) = \frac{2c}{24} = \frac{c}{12} = \lambda | a derivada do melhor valor é o multiplicador
```

Uma fábrica maximiza o lucro com 40 horas de máquina, e a conta dá $\lambda = 300$ reais. Isso quer dizer: **uma hora extra vale 300 reais**. Se alugar uma máquina custa 200, alugue. Se custa 400, não. Economistas chamam $\lambda$ de **preço-sombra**: o valor de um recurso que não tem etiqueta. O mesmo número precifica cotas de poluição, minutos de voo e memória em um computador.

## Treine

**1.** Mínimo de $x^2 + y^2$, com $x + y = 4$.

> [!resposta] Ver a resposta
>
> $(2x, 2y) = \lambda(1, 1)$: $2x = \lambda$ e $2y = \lambda$.
>
> Então $2x = 2y$, e $x = y$.
>
> Na restrição: $x + x = 4$, $x = 2$ e $y = 2$.
>
> $f(2, 2) = 4 + 4$ = **8**. Compare: $f(1, 3) = 1 + 9 = 10$, maior.

**2.** Máximo de $x + y$, com $x^2 + y^2 = 8$.

> [!resposta] Ver a resposta
>
> $(1, 1) = \lambda(2x, 2y)$: $1 = 2\lambda x$ e $1 = 2\lambda y$, então $x = y$.
>
> Na restrição: $2x^2 = 8$, $x^2 = 4$ e $x = \pm 2$.
>
> Em $(2, 2)$ a soma é 4. Em $(-2, -2)$ é $-4$, o mínimo.
>
> Máximo: **4**.

**3.** Se $\lambda = 5$ e o orçamento sobe de 100 para 102, quanto melhora o resultado, mais ou menos?

> [!resposta] Ver a resposta
>
> O orçamento subiu 2. Cada unidade rende cerca de 5.
>
> $5 \cdot 2$ = **cerca de 10**.
