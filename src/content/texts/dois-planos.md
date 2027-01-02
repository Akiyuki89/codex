> [!definicao]
>
> Dois planos são **iguais**, **paralelos**, ou se cortam em uma **reta**. A direção dessa reta é

$$
\vec{v} = \vec{n}_1 \times \vec{n}_2
$$

> [!analogia] O livro aberto
>
> As duas páginas são dois planos. Elas se encontram na **lombada**, que é uma linha. Dois planos nunca se tocam em um ponto só: ou têm uma linha inteira em comum, ou nada, ou tudo. Já as prateleiras da estante são paralelas, e livro nenhum está em duas ao mesmo tempo.

```figura
titulo: A quina entre dois planos
plano: -4.4 4.6 -3.6 4
altura: igual
eixos: nenhum
controle: g 10 90 60 5
leitura: ângulo entre os planos = {g}°
superficie3 verde: u v 0 -2.6 2.6 -2.4 2.4
superficie3 lilas: u v*cos(g*pi/180) v*sen(g*pi/180) -2.6 2.6 -2.4 2.4
segmento3 ambar: -2.6 0 0 2.6 0 0
```

## Achar a reta comum

**$x + y + z = 6$ e $x - y + 2z = 3$.**

### 1. Direção

$(1, 1, 1) \times (1, -1, 2) = (3, -1, -2)$

### 2. Um ponto: escolha z = 0

$x + y = 6$ e $x - y = 3$

### 3. Resolva

$x = 4,5$ e $y = 1,5$

### 4. A reta

$(4,5 + 3t,\; 1,5 - t,\; -2t)$

Teste em $t = 1$: $(7,5;\; 0,5;\; -2)$ dá $6$ no primeiro e $7,5 - 0,5 - 4 = 3$ no segundo. Certo.

As contas, passo a passo:

```conta
A direção e um ponto
(1, 1, 1) \times (1, -1, 2) | as duas normais
= (2 + 1,\; -(2 - 1),\; -1 - 1) | tampe cada coluna
= (3, -1, -2) | a direção da quina
x + y = 6 \quad\text{e}\quad x - y = 3 | os dois planos com $z = 0$
2x = 9 \;\Rightarrow\; x = 4,5 | some as duas: o $y$ some
y = 6 - 4,5 = 1,5 | volte na primeira
```

> [!sim] Escolha o zero que ajuda
>
> Zerar o $z$ quase sempre funciona. Se não houver solução, a reta é paralela ao chão: zere outra letra. E, se quiser números inteiros, experimente $z = 1$: aqui dá $(3, 2, 1)$.

## Por que o produto vetorial

A quina está **nos dois** planos. Então é perpendicular às duas normais. E quem é perpendicular a dois vetores ao mesmo tempo é o [produto vetorial](/conceitos/produto-vetorial) deles.

## Paralelos ou iguais

Compare as normais, depois o número da direita:

- $x + 2y - z = 4$ e $2x + 4y - 2z = 1$: normais proporcionais, mas $4 \cdot 2 \neq 1$. **Paralelos.**
- $x + 2y - z = 4$ e $3x + 6y - 3z = 12$: tudo vezes 3. **O mesmo.**

A distância entre dois paralelos usa a mesma normal nas duas equações:

$$
d = \frac{|d_1 - d_2|}{\lVert \vec{n} \rVert}
$$

```conta
De onde vem
\vec{n} \cdot P = d_1 | $P$ é um ponto do primeiro plano
P + t\,\vec{n} | ande na direção da normal, que é reto para o outro
\vec{n} \cdot P + t\,\vec{n} \cdot \vec{n} = d_2 | quando chega ao segundo plano
d_1 + t\lVert \vec{n} \rVert^2 = d_2 | troque pelos valores
t = \frac{d_2 - d_1}{\lVert \vec{n} \rVert^2} | isole o $t$
d = |t| \cdot \lVert \vec{n} \rVert = \frac{|d_1 - d_2|}{\lVert \vec{n} \rVert} | o caminho andado mede $t$ vezes o tamanho de $\vec{n}$
```

Entre $x + 2y + 2z = 3$ e $x + 2y + 2z = 15$:

```conta
Com números, pelos dois caminhos
\lVert (1, 2, 2) \rVert = \sqrt{1 + 4 + 4} = 3 | o tamanho da normal
d = \frac{|3 - 15|}{3} = \frac{12}{3} = 4 | a fórmula
(3, 0, 0) + t(1, 2, 2) | agora andando: $(3, 0, 0)$ é do primeiro plano
3 + 9t = 15 \;\Rightarrow\; t = \frac{4}{3} | o momento de chegar ao segundo
\frac{4}{3} \cdot 3 = 4 | $t$ vezes o tamanho da normal: **igual**
```

## Perpendiculares

Quando as **normais** são perpendiculares: $\vec{n}_1 \cdot \vec{n}_2 = 0$. Parede e chão. O ângulo entre planos é o ângulo entre as normais, e o assunto continua em [ângulos no espaço](/conceitos/angulos-no-espaco).

```conta
Dois planos em 90°
x + 2y - z = 1 \quad\text{e}\quad 3x - y + z = 4 | dois planos
(1, 2, -1) \cdot (3, -1, 1) = 3 - 2 - 1 | o escalar das normais
= 0 | **perpendiculares**
```

## Três planos

Junte mais um, e aparecem todos os finais possíveis de um [sistema](/conceitos/quantas-solucoes-tem-um-sistema) de três equações:

| Os três planos | Soluções |
| --- | --- |
| canto de uma sala | um ponto |
| páginas de um livro | uma reta |
| um prisma, como uma barraca | nenhuma |
| dois paralelos e um torto | nenhuma |
| o mesmo três vezes | o plano todo |

Veja o canto da sala, com a quina que já temos e um terceiro plano, $x + y = 3$:

```conta
Três planos, um ponto
(4,5 + 3t) + (1,5 - t) = 3 | ponha a quina no terceiro plano
6 + 2t = 3 \;\Rightarrow\; t = -1,5 | junte e isole
x = 4,5 - 4,5 = 0 | volte na quina
y = 1,5 + 1,5 = 3 | o mesmo com o $y$
z = -2 \cdot (-1,5) = 3 | e com o $z$
(0, 3, 3) | confira: $0+3+3 = 6$; $0-3+6 = 3$; $0+3 = 3$
```

No caso da barraca, cada par se cruza, mas as três quinas são paralelas e nunca se juntam. É assim que um sistema fica sem solução sem ter planos paralelos.

> [!nao] Um ponto pede três planos
>
> Duas equações com três letras **nunca** dão uma resposta única. Sobra ao menos uma reta inteira. Se você achou um ponto só com dois planos, escolheu um sem perceber.

## Treine

**1.** Direção da interseção de $x = 2$ e $y = 5$.

> [!resposta] Ver a resposta
>
> As normais são $(1, 0, 0)$ e $(0, 1, 0)$.
>
> O produto vetorial é $(0, 0, 1)$.
>
> A quina é a reta em pé $(2, 5, t)$.

**2.** $2x - y + z = 1$ e $x + 3y + z = 4$ são perpendiculares?

> [!resposta] Ver a resposta
>
> Normais $(2, -1, 1)$ e $(1, 3, 1)$.
>
> $2 \cdot 1 + (-1) \cdot 3 + 1 \cdot 1 = 2 - 3 + 1 = 0$.
>
> **Sim.**

**3.** Reta comum a $x + y = 4$ e $z = 1$.

> [!resposta] Ver a resposta
>
> O $z$ já está preso: $z = 1$.
>
> Chame $y = t$: então $x = 4 - t$.
>
> $(4 - t, t, 1)$, por exemplo.
