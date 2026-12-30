> [!definicao]
>
> Uma **recorrência** é uma regra que dá o valor de $a_n$ a partir dos anteriores, mais os **valores iniciais**, de onde tudo começa.

> [!analogia] A escada de casa
>
> Você sobe degraus de 1 em 1 ou de 2 em 2. De quantos jeitos sobe 10 degraus? Não pense no caminho inteiro. Pense no **último passo**: ou você veio do 9º degrau, ou veio do 8º. Então os jeitos de chegar ao 10º são os de chegar ao 9º **mais** os de chegar ao 8º.

```figura
titulo: O último passo vem de dois lugares
plano: 0 7 0 6.4
altura: 280
eixos: nenhum
passo: No degrau 1: um jeito. No degrau 2: dois jeitos (1+1 ou 2).
segmento neutro: 0.5 1 1.5 1
segmento neutro: 1.5 1 1.5 2
segmento neutro: 1.5 2 2.5 2
segmento neutro: 2.5 2 2.5 3
segmento neutro: 2.5 3 3.5 3
segmento neutro: 3.5 3 3.5 4
segmento neutro: 3.5 4 4.5 4
segmento neutro: 4.5 4 4.5 5
segmento neutro: 4.5 5 6 5
texto verde: 1 1.5 | 1
texto verde: 2 2.5 | 2
passo: No degrau 3: vem do 2 ou do 1. São 2 + 1 = 3.
segmento neutro: 0.5 1 1.5 1
segmento neutro: 1.5 1 1.5 2
segmento neutro: 1.5 2 2.5 2
segmento neutro: 2.5 2 2.5 3
segmento neutro: 2.5 3 3.5 3
segmento neutro: 3.5 3 3.5 4
segmento neutro: 3.5 4 4.5 4
segmento neutro: 4.5 4 4.5 5
segmento neutro: 4.5 5 6 5
texto verde: 1 1.5 | 1
texto verde: 2 2.5 | 2
texto lilas: 3 3.6 | 3
seta ambar: 2.2 2.8 2.75 3.4
seta ambar: 1.1 1.9 2.7 3.6
passo: Continue: 2 + 3 = 5, depois 3 + 5 = 8.
segmento neutro: 0.5 1 1.5 1
segmento neutro: 1.5 1 1.5 2
segmento neutro: 1.5 2 2.5 2
segmento neutro: 2.5 2 2.5 3
segmento neutro: 2.5 3 3.5 3
segmento neutro: 3.5 3 3.5 4
segmento neutro: 3.5 4 4.5 4
segmento neutro: 4.5 4 4.5 5
segmento neutro: 4.5 5 6 5
texto verde: 1 1.5 | 1
texto verde: 2 2.5 | 2
texto verde: 3 3.5 | 3
texto verde: 4 4.5 | 5
texto lilas: 5.2 5.5 | 8
```

## Passo a passo

### 1. Qual foi o último passo?

de 1 ou de 2 degraus

### 2. Escreva a regra

$a_n = a_{n-1} + a_{n-2}$

### 3. Os primeiros, na mão

$a_1 = 1$, $a_2 = 2$

### 4. Suba

1, 2, 3, 5, 8, 13, 21, 34, 55, **89**

São 89 jeitos de subir 10 degraus. É a sequência de [Fibonacci](/conceitos/fibonacci-com-matrizes).

## Outro exemplo: sem dois zeros seguidos

**Quantas sequências de $n$ bits não têm dois zeros juntos?** Olhe o final:

- termina em 1: antes, qualquer sequência boa de $n - 1$;
- termina em 0: antes dele tem de haver 1, e antes, uma boa de $n - 2$.

De novo $a_n = a_{n-1} + a_{n-2}$, com $a_1 = 2$ e $a_2 = 3$. Então $a_5 = 13$.

## Torre de Hanói

Mover $n$ discos exige tirar os $n - 1$ de cima, mover o maior e trazer os $n - 1$ de volta:

$$
h_n = 2h_{n-1} + 1 \quad\Rightarrow\quad h_n = 2^n - 1
$$

## Da regra para a fórmula

Para $a_n = pa_{n-1} + qa_{n-2}$, tente $a_n = r^n$. Sobra a **equação característica**:

$$
r^2 = pr + q
$$

**Exemplo:** $a_n = 5a_{n-1} - 6a_{n-2}$, com $a_0 = 1$ e $a_1 = 4$.

### 1. Equação

$r^2 - 5r + 6 = 0$

### 2. Raízes

$2$ e $3$

### 3. Forma geral

$a_n = A \cdot 2^n + B \cdot 3^n$

### 4. Use o começo

$A + B = 1$ e $2A + 3B = 4$

### 5. Resposta

$a_n = 2 \cdot 3^n - 2^n$

> [!atencao] Raiz dupla
>
> Se as duas raízes forem iguais a $r$, a forma é $(A + Bn)r^n$. É o mesmo que acontece nas [equações diferenciais](/conceitos/equacoes-lineares-homogeneas-de-segunda-ordem).

> [!nao] Sem o começo não há resposta
>
> A regra $a_n = a_{n-1} + a_{n-2}$ sozinha não diz nada. Com 1 e 2 dá Fibonacci; com 0 e 0, só zeros.

## Treine

**1.** Escada em que se pode subir 1, 2 ou 3 degraus. Quantos jeitos para 5?

> [!resposta] Ver a resposta
>
> 1, 2, 4, 7, **13**.

**2.** Torre de Hanói com 6 discos.

> [!resposta] Ver a resposta
>
> $2^6 - 1 = 63$ movimentos.

**3.** Ache $a_n$ se $a_n = 3a_{n-1}$ e $a_0 = 5$.

> [!resposta] Ver a resposta
>
> $a_n = 5 \cdot 3^n$.
