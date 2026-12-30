> [!definicao]
>
> Uma **transformação linear** é uma função $T$ entre espaços vetoriais que respeita as duas operações:

$$
T(\vec{u} + \vec{v}) = T(\vec{u}) + T(\vec{v}) \qquad T(k\vec{v}) = k\,T(\vec{v})
$$

> [!analogia] A cama elástica desenhada
>
> Pinte um quadriculado em um pano elástico e prenda o centro com um alfinete. Agora puxe as bordas, por igual. Os quadradinhos viram losangos, esticam, deitam. Mas as linhas **continuam retas**, seguem espaçadas por igual, e o alfinete não saiu. Isso é linear. Se alguém der um soco no meio e o pano afundar, as linhas entortam: não é mais.

```figura
titulo: Mova as duas setas e o plano inteiro vai junto
plano: -5 5 -4 4
altura: igual
eixos: nenhum
controle: a -1.5 1.5 1 0.25
controle: c -1 1 0.25 0.25
controle: b -1 1 -0.5 0.25
controle: d -1.5 1.5 1 0.25
leitura: (1, 0) vai para ({a}, {c})   e   (0, 1) vai para ({b}, {d})
parametrica neutro: a*t-3*b c*t-3*d -3 3
parametrica neutro: a*t-2*b c*t-2*d -3 3
parametrica neutro: a*t-b c*t-d -3 3
parametrica neutro: a*t c*t -3 3
parametrica neutro: a*t+b c*t+d -3 3
parametrica neutro: a*t+2*b c*t+2*d -3 3
parametrica neutro: a*t+3*b c*t+3*d -3 3
parametrica neutro: -3*a+b*t -3*c+d*t -3 3
parametrica neutro: -2*a+b*t -2*c+d*t -3 3
parametrica neutro: -a+b*t -c+d*t -3 3
parametrica neutro: b*t d*t -3 3
parametrica neutro: a+b*t c+d*t -3 3
parametrica neutro: 2*a+b*t 2*c+d*t -3 3
parametrica neutro: 3*a+b*t 3*c+d*t -3 3
poligono verde: 0 0 a c a+b c+d b d
seta ambar: 0 0 a c
seta lilas: 0 0 b d
```

## Testar com letras

**$T(x, y) = (2x + y,\; 3y)$ é linear?**

### 1. Soma

$T(x_1 + x_2,\; y_1 + y_2)$ dá $(2x_1 + 2x_2 + y_1 + y_2,\; 3y_1 + 3y_2)$

### 2. Separe

É $T(\vec{u}) + T(\vec{v})$ ✓

### 3. Múltiplo

$T(kx, ky) = (2kx + ky,\; 3ky) = k\,T(x, y)$ ✓

### 4. Resposta

**Linear**

> [!sim] O olho treinado
>
> Se cada coordenada da saída é uma soma de letras vezes números, **sem constante solta, sem quadrado, sem produto de letras**, é linear. Não precisa fazer a conta.

## Lineares ou não

| Função | Linear? |
| --- | --- |
| $(x, y) \to (y, x)$ | sim |
| $(x, y) \to (x, 0)$ | sim |
| $(x, y) \to (x + 1, y)$ | **não**: zero não fica |
| $(x, y) \to (x^2, y)$ | **não**: quadrado |
| $(x, y) \to (xy, 0)$ | **não**: produto |
| $(x, y) \to (\lvert x \rvert, y)$ | **não**: $-1$ falha |

> [!nao] O teste do zero
>
> $T(\vec{0})$ tem de ser $\vec{0}$. Se não for, acabou. Mas passar nesse teste **não basta**: $(x^2, y)$ leva zero em zero e não é linear.

## O que a figura garante

De $T(\vec{p} + t\vec{v}) = T(\vec{p}) + t\,T(\vec{v})$ sai que uma reta vira uma **reta** (ou um ponto, se $T(\vec{v}) = \vec{0}$). E, como a direção $T(\vec{v})$ não depende de $\vec{p}$, retas paralelas continuam **paralelas**. O meio de um segmento vai para o meio do novo.

Mudam, em geral: tamanhos, ângulos, áreas.

## Entre espaços diferentes

A entrada e a saída podem ter tamanhos diferentes:

- $T(x, y, z) = (x, y)$: do espaço para o plano. É a **sombra**.
- $T(x, y) = (x, y, x + y)$: do plano para o espaço.
- $T(x, y) = 3x - y$: do plano para os números.

E não precisam ser setas. A [derivada](/conceitos/propriedades-das-derivadas) é linear: $(f + g)' = f' + g'$. A integral também. A transposta de uma matriz também.

> [!atencao] Reta com constante
>
> $f(x) = 2x + 3$ costuma ser chamada de “função linear” na escola. Aqui ela **não é** linear: $f(0) = 3$. É uma transformação [afim](/conceitos/transformacoes-afins): linear mais um empurrão.

## Por que tanto interesse?

Porque uma transformação linear se conhece **inteira** por poucas informações. Diga para onde vão $(1, 0)$ e $(0, 1)$, e todos os infinitos pontos do plano estão decididos. É o [tópico seguinte](/conceitos/propriedades-das-transformacoes-lineares), e é daí que nasce a matriz.

## Treine

**1.** $T(x, y) = (x - y,\; 0,\; 5x)$ é linear?

> [!resposta] Ver a resposta
>
> **Sim**, do plano para o espaço.

**2.** $T(x, y) = (\cos x, y)$?

> [!resposta] Ver a resposta
>
> **Não**: $T(0, 0) = (1, 0)$.

**3.** $T$ é linear, $T(\vec{u}) = (1, 2)$ e $T(\vec{v}) = (3, 0)$. Quanto é $T(2\vec{u} - \vec{v})$?

> [!resposta] Ver a resposta
>
> $(2, 4) - (3, 0) = (-1, 4)$.
