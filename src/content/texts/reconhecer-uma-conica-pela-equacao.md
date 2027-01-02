> [!definicao]
>
> Em $Ax^2 + Bxy + Cy^2 + Dx + Ey + F = 0$, o sinal de $B^2 - 4AC$ diz a cônica:

| $B^2 - 4AC$ | Curva |
| --- | --- |
| negativo | elipse |
| zero | parábola |
| positivo | hipérbole |

> [!analogia] O médico e a pressão
>
> O paciente chega com vinte sintomas. O médico mede **uma** coisa primeiro, e ela já separa três caminhos. Aqui a equação tem seis números, e três deles, $D$, $E$ e $F$, só dizem **onde** a curva está e que tamanho tem. A forma está nos outros três.

```figura
titulo: Mude o termo xy e veja a curva trocar de tipo
plano: -5 5 -4 4
altura: igual
controle: b -4 4 1 0.5
leitura: x² + ({b})xy + y² = 4   B² − 4AC = {b^2-4}
nivel verde: x^2+b*x*y+y^2 4
```

Entre $-2$ e $2$ é uma elipse. Passando disso, hipérbole. Bem em $\pm 2$ há duas retas paralelas: um caso degenerado da parábola.

## Sem termo xy: só olhar

É o caso mais comum, e dispensa conta:

| Os quadrados | Curva |
| --- | --- |
| $x^2$ e $y^2$ iguais | circunferência |
| mesmo sinal, diferentes | elipse |
| sinais contrários | hipérbole |
| um deles não existe | parábola |

- $3x^2 + 3y^2 - 6x = 7$: circunferência.
- $x^2 + 5y^2 + 2y = 9$: elipse.
- $2x^2 - y^2 + 4x = 1$: hipérbole.
- $x^2 + 4x - 3y = 0$: parábola.

> [!nao] Junte tudo do mesmo lado antes
>
> Em $x^2 = 4 - y^2$ parece haver sinais contrários. Passe para cá: $x^2 + y^2 = 4$, uma circunferência.

## Com termo xy

**$3x^2 - 4xy + y^2 + 2x - 7 = 0$.**

### 1. Pegue os três

$A = 3$, $B = -4$, $C = 1$

### 2. B ao quadrado

$16$

### 3. Menos 4AC

$16 - 12 = 4$

### 4. Leia

Positivo: **hipérbole**

> [!sim] O nome ajuda a lembrar
>
> É a mesma cara do [delta](/conceitos/equacoes-do-segundo-grau). Delta positivo dava **duas** raízes; aqui, a curva de **dois** ramos. Delta zero, uma raiz; aqui, a do meio. Negativo, nenhuma; aqui, a que não foge para o infinito.

E essa semelhança não é coincidência. Longe da origem, só os termos de grau 2 pesam. Veja:

```conta
As direções que fogem para o infinito
Ax^2 + Bxy + Cy^2 = 0 | longe da origem, o resto da equação não pesa
A + B\,\frac{y}{x} + C\,\frac{y^2}{x^2} = 0 | divida tudo por $x^2$
Cm^2 + Bm + A = 0 | chame $\frac{y}{x}$ de $m$: é a inclinação da direção
\Delta = B^2 - 4CA | o delta desta equação é o nosso teste
```

As soluções $m$ são as direções em que a curva **vai para o infinito**. A hipérbole tem duas, as [assíntotas](/conceitos/assintotas-da-hiperbole). A parábola, uma. A elipse, nenhuma: ela fecha.

```conta
Três curvas, três deltas
x^2 - 4y^2 = 4: \quad -4m^2 + 1 = 0 | $A = 1$, $B = 0$, $C = -4$
m = \pm\frac{1}{2} | duas direções: hipérbole, e são as assíntotas dela
x^2 - 2y = 0: \quad 0 \cdot m^2 + 0 \cdot m + 1 = 0 | $C = 0$: nenhum $m$ serve; a única direção é a **vertical**, em que $x = 0$
x^2 + 4y^2 = 4: \quad 4m^2 + 1 = 0 | um quadrado negativo: nenhuma direção, e a curva fecha
```

## Por que confiar com a curva torta

Ao [girar os eixos](/conceitos/rotacao-de-eixos), $A$, $B$ e $C$ mudam, mas $B^2 - 4AC$ não. Gire até o $xy$ sumir, e chame os coeficientes novos de $A'$ e $C'$.

```conta
O teste depois do giro
B^2 - 4AC = 0^2 - 4A'C' | o valor não muda com o giro, e agora não há termo $XY$
A'C' > 0 \;\Rightarrow\; -4A'C' < 0 | mesmo sinal: **elipse**
A'C' = 0 \;\Rightarrow\; -4A'C' = 0 | um quadrado sumiu: **parábola**
A'C' < 0 \;\Rightarrow\; -4A'C' > 0 | sinais contrários: **hipérbole**
```

É a tabela “só olhar”, por outro caminho.

## Os degenerados

O teste diz a **família**, e não garante que a curva exista:

| Equação | Família | O que é de verdade |
| --- | --- | --- |
| $x^2 + y^2 = 0$ | elipse | um ponto |
| $x^2 + y^2 = -1$ | elipse | nada |
| $x^2 - y^2 = 0$ | hipérbole | duas retas cruzadas |
| $x^2 = 4$ | parábola | duas retas paralelas |

Para ter certeza, [complete os quadrados](/conceitos/conicas-fora-da-origem).

```conta
Uma elipse que não existe
x^2 + y^2 - 2x + 4y + 9 = 0 | sem $xy$ e com quadrados iguais: parece circunferência
(x - 1)^2 + (y + 2)^2 = -9 + 1 + 4 | complete: metade de $-2$ e metade de 4, ao quadrado
(x - 1)^2 + (y + 2)^2 = -4 | soma de quadrados igual a número negativo
\text{nenhum ponto} | a família é a da elipse, mas não há curva
```

## O roteiro

1. Tem $xy$? Calcule $B^2 - 4AC$. Não tem? Olhe os sinais.
2. Tem $xy$ e quer desenhar? Gire os eixos.
3. Complete os quadrados: aparecem o centro e os tamanhos.
4. O outro lado ficou zero ou negativo? É degenerada.

## Treine

**1.** $4x^2 + 4xy + y^2 - x + 2 = 0$.

> [!resposta] Ver a resposta
>
> $A = 4$, $B = 4$, $C = 1$.
>
> $$
> B^2 - 4AC = 16 - 4 \cdot 4 \cdot 1 = 0
> $$
>
> Zero: **parábola**.

**2.** $y^2 = 3x^2 + 12$.

> [!resposta] Ver a resposta
>
> Junte tudo: $y^2 - 3x^2 = 12$. Sinais contrários: **hipérbole**.
>
> Divida por 12: $\frac{y^2}{12} - \frac{x^2}{4} = 1$. O positivo é o $y$: abre para cima e para baixo.

**3.** $x^2 + xy + 2y^2 = 5$.

> [!resposta] Ver a resposta
>
> $A = 1$, $B = 1$, $C = 2$.
>
> $$
> B^2 - 4AC = 1 - 4 \cdot 1 \cdot 2 = -7
> $$
>
> Negativo: **elipse**, inclinada, por causa do $xy$.
