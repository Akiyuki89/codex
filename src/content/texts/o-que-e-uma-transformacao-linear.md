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

---

```conta
O passo da soma, aberto
T(x_1 + x_2, \; y_1 + y_2) | some as entradas antes de aplicar $T$
2(x_1 + x_2) + (y_1 + y_2) | a primeira saída: $2x + y$, com as somas no lugar das letras
= (2x_1 + y_1) + (2x_2 + y_2) | abra e junte o que é de cada vetor
3(y_1 + y_2) = 3y_1 + 3y_2 | a segunda saída também se separa
T(\vec{u} + \vec{v}) = T(\vec{u}) + T(\vec{v}) | cada parte é a saída de um dos vetores
```

```conta
O mesmo teste, com números
\vec{u} = (1, 2) \quad \vec{v} = (3, -1) | dois vetores quaisquer
T(1, 2) = (2 + 2, \; 6) = (4, 6) | $2x + y$ e $3y$
T(3, -1) = (6 - 1, \; -3) = (5, -3) | o outro
(4, 6) + (5, -3) = (9, 3) | transforme e **depois** some
T(4, 1) = (8 + 1, \; 3) = (9, 3) | some e **depois** transforme: deu igual
```

Números assim ilustram, e são as letras que provam: elas valem por todos os vetores de uma vez.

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

Para **reprovar**, um exemplo que falhe é suficiente. Veja os dois que enganam:

```conta
$(x^2, y)$ falha no múltiplo
T(1, 0) = (1, 0) | $1^2 = 1$
2 \cdot T(1, 0) = (2, 0) | o dobro da saída
T(2, 0) = (4, 0) | a saída do dobro: $2^2 = 4$
(4, 0) \neq (2, 0) | não é linear, embora leve zero em zero
```

```conta
O módulo falha no $-1$
T(1, 0) = (1, 0) | o módulo de 1 é 1
-1 \cdot T(1, 0) = (-1, 0) | troque o sinal da saída
T(-1, 0) = (1, 0) | troque o sinal da entrada: o módulo apaga a troca
(1, 0) \neq (-1, 0) | não é linear
```

## O que a figura garante

De $T(\vec{p} + t\vec{v}) = T(\vec{p}) + t\,T(\vec{v})$ sai que uma reta vira uma **reta** (ou um ponto, se $T(\vec{v}) = \vec{0}$). E, como a direção $T(\vec{v})$ não depende de $\vec{p}$, retas paralelas continuam **paralelas**. O meio de um segmento vai para o meio do novo.

```conta
Uma reta passando por $T(x, y) = (2x + y, \; 3y)$
(1, 0) + t(1, 1) = (1 + t, \; t) | a reta que sai de $(1, 0)$ na direção $(1, 1)$
T(1 + t, \; t) = (2 + 2t + t, \; 3t) | troque $x$ por $1 + t$ e $y$ por $t$
= (2 + 3t, \; 3t) | junte
= (2, 0) + t(3, 3) | ponto mais $t$ vezes direção: é uma **reta** de novo
T(1, 0) = (2, 0) \quad T(1, 1) = (3, 3) | e o ponto e a direção são as imagens do ponto e da direção
```

O meio também vai para o meio: $T\!\left(\frac{1}{2}\vec{p} + \frac{1}{2}\vec{q}\right) = \frac{1}{2}T(\vec{p}) + \frac{1}{2}T(\vec{q})$.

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

```conta
Onde o 3 estraga a soma
f(1) + f(2) = 5 + 7 = 12 | transforme e some: o $+3$ entrou **duas** vezes
f(1 + 2) = f(3) = 9 | some e transforme: o $+3$ entrou uma vez só
12 - 9 = 3 | a diferença é justamente a constante
```

## Por que tanto interesse?

Porque uma transformação linear se conhece **inteira** por poucas informações. Diga para onde vão $(1, 0)$ e $(0, 1)$, e todos os infinitos pontos do plano estão decididos. É o [tópico seguinte](/conceitos/propriedades-das-transformacoes-lineares), e é daí que nasce a matriz.

## Treine

**1.** $T(x, y) = (x - y,\; 0,\; 5x)$ é linear?

> [!resposta] Ver a resposta
>
> Cada saída é letra vezes número: $1x - 1y$, $0x + 0y$ e $5x + 0y$.
>
> No múltiplo: $(kx - ky, \; 0, \; 5kx) = k(x - y, \; 0, \; 5x)$ ✓. Na soma: $5(x_1 + x_2) = 5x_1 + 5x_2$, e o mesmo para $x - y$ ✓.
>
> **Sim**, do plano para o espaço.

**2.** $T(x, y) = (\cos x, y)$?

> [!resposta] Ver a resposta
>
> Teste o zero: $\cos 0 = 1$, então $T(0, 0) = (1, 0)$.
>
> O zero saiu do lugar. **Não** é linear.

**3.** $T$ é linear, $T(\vec{u}) = (1, 2)$ e $T(\vec{v}) = (3, 0)$. Quanto é $T(2\vec{u} - \vec{v})$?

> [!resposta] Ver a resposta
>
> A mistura passa por dentro: $T(2\vec{u} - \vec{v}) = 2\,T(\vec{u}) - T(\vec{v})$.
>
> $2(1, 2) - (3, 0) = (2, 4) - (3, 0) = (-1, 4)$.
