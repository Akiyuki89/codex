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

$\nabla f$ é perpendicular à curva de nível de $f$. $\nabla g$ é perpendicular à trilha. Se as duas curvas se **tangenciam**, têm a mesma perpendicular: os gradientes apontam para o mesmo lado, ou para lados opostos. Um é múltiplo do outro, e o múltiplo é $\lambda$.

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

São **três** equações e três incógnitas: $x$, $y$ e $\lambda$.

> [!sim] Elimine o λ dividindo
>
> $\frac{y}{x} = \frac{2}{3}$. Divida uma equação pela outra, e o $\lambda$ some. Só confira antes se não está dividindo por zero.

## Com uma curva

**Pontos de $x^2 + y^2 = 25$ em que $3x + 4y$ é máximo e mínimo.**

$3 = 2\lambda x$ e $4 = 2\lambda y$. Dividindo: $\frac{y}{x} = \frac{4}{3}$. Na restrição: $x^2 + \frac{16x^2}{9} = 25$, então $x = \pm 3$.

| Ponto | $3x + 4y$ |
| --- | --- |
| $(3, 4)$ | $25$, máximo |
| $(-3, -4)$ | $-25$, mínimo |

O método dá **candidatos**. Compare os valores no fim.

## Três variáveis

**A maior caixa retangular com $x + y + z = 30$.** $\nabla(xyz) = (yz, xz, xy) = \lambda(1, 1, 1)$. Então $yz = xz = xy$, e $x = y = z = 10$. Volume **1000**. Um cubo.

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

Ele diz quanto o resultado melhoraria se a restrição afrouxasse **uma unidade**. No primeiro exemplo, $\lambda = 1$. Com 13 no lugar de 12, o máximo passa de 6 para $\frac{169}{24} \approx 7,04$: subiu cerca de **1**.

Uma fábrica maximiza o lucro com 40 horas de máquina, e a conta dá $\lambda = 300$ reais. Isso quer dizer: **uma hora extra vale 300 reais**. Se alugar uma máquina custa 200, alugue. Se custa 400, não. Economistas chamam $\lambda$ de **preço-sombra**: o valor de um recurso que não tem etiqueta. O mesmo número precifica cotas de poluição, minutos de voo e memória em um computador.

## Treine

**1.** Mínimo de $x^2 + y^2$, com $x + y = 4$.

> [!resposta] Ver a resposta
>
> $2x = \lambda = 2y$: $(2, 2)$, mínimo **8**.

**2.** Máximo de $x + y$, com $x^2 + y^2 = 8$.

> [!resposta] Ver a resposta
>
> $x = y = 2$: **4**.

**3.** Se $\lambda = 5$ e o orçamento sobe de 100 para 102, quanto melhora o resultado, mais ou menos?

> [!resposta] Ver a resposta
>
> Cerca de 10.
