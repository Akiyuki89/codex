> [!definicao]
>
> Os segmentos $AB$ e $CD$ se **cruzam** quando

- $C$ e $D$ estão em lados opostos de $AB$, **e**
- $A$ e $B$ estão em lados opostos de $CD$.

> [!analogia] O rio e a ponte
>
> Para a ponte atravessar o rio, uma ponta tem de estar em cada margem. Mas isso não basta: se o rio **acaba** antes, ela não atravessa nada, só passa por cima de terra. Também o rio precisa ter um pedaço de cada lado da ponte. As duas exigências, juntas, garantem o encontro.

```figura
titulo: Mova a ponta D
plano: -1 9 -1 6
altura: igual
controle: x 0 8 7 0.5
controle: y 0 5 1.5 0.5
leitura: lados de C e D em relação a AB: 10,5 e {6*(y-1)-3*(x-1)}. Lados de A e B em relação a CD: {(x-3)*(1-3.75)-(y-3.75)*(1-3)} e {(x-3)*(4-3.75)-(y-3.75)*(7-3)}
segmento verde: 1 1 7 4
segmento lilas: 3 3.75 x y
ponto verde: 1 1 | A @ 0.7 0.6
ponto verde: 7 4 | B @ 7.4 4.3
ponto lilas: 3 3.75 | C @ 2.7 4.2
ponto ambar: x y
```

## Passo a passo

**$A(0, 0)$, $B(6, 4)$, $C(1, 4)$, $D(5, 0)$.**

### 1. C e D em relação a AB

$\operatorname{ori} = 6 \cdot 4 - 4 \cdot 1 = 20$ e $6 \cdot 0 - 4 \cdot 5 = -20$: opostos ✓

### 2. A e B em relação a CD

de $C$ a $D$: $(4, -4)$. Para $A$: $4 \cdot (-4) - (-4)(-1) = -20$. Para $B$: $4 \cdot 0 + 4 \cdot 5 = 20$: opostos ✓

### 3. Conclusão

**cruzam**

Só multiplicações. Nada de inclinação, que daria problema com reta vertical, e nada de dividir.

## Onde se cruzam?

Escreva $A + t\,\overrightarrow{AB} = C + s\,\overrightarrow{CD}$. Com as orientações já calculadas:

$$
t = \frac{\operatorname{ori}(C, D, A)}{\operatorname{ori}(C, D, A) - \operatorname{ori}(C, D, B)}
$$

```conta
De onde vem essa fração
f(P) = \operatorname{ori}(C, D, P) | vale zero em cima da reta $CD$
f(A + t\,\overrightarrow{AB}) = f(A) + t\left[f(B) - f(A)\right] | é de primeiro grau: muda por igual ao longo de $AB$
f(A) + t\left[f(B) - f(A)\right] = 0 | no cruzamento, zero
t = \frac{f(A)}{f(A) - f(B)} | isole o $t$
```

Se $f(A)$ e $f(B)$ têm sinais contrários, a fração cai **entre** 0 e 1. É o teste das pontas em lados opostos, visto por dentro.

Aqui, $t = \frac{-20}{-40} = \frac{1}{2}$: o ponto $(3, 2)$. Se $t$ e $s$ estão entre 0 e 1, o encontro está **dentro** dos dois.

```conta
O ponto, e a conferência no outro segmento
t = \frac{-20}{-20 - 20} = \frac{1}{2} | com os números do passo 2
(0, 0) + \tfrac{1}{2}(6, 4) = (3, 2) | meio caminho de $A$ a $B$
s = \frac{20}{20 - (-20)} = \frac{1}{2} | a mesma fórmula, com os números do passo 1
(1, 4) + \tfrac{1}{2}(4, -4) = (3, 2) | meio caminho de $C$ a $D$: **o mesmo ponto**
```

> [!nao] Retas se cruzam mais que segmentos
>
> Duas retas não paralelas **sempre** se cruzam. Achar esse ponto e esquecer de testar se está dentro dos segmentos é o erro mais comum.

## Os casos de borda

| Situação | Sinal |
| --- | --- |
| uma ponta encosta no outro | uma orientação é **zero** |
| os dois na mesma reta | as quatro são zero |

Se $\operatorname{ori}(A, B, C) = 0$, $C$ está na **reta** $AB$. Confira se está no **segmento**: $x$ entre os dois $x$, e $y$ entre os dois $y$. Decida, e escreva, se “encostar” conta como cruzar. Em um mapa de ruas, conta. Em um jogo, depende.

```conta
$C(6, 3)$ e o segmento de $(0, 0)$ a $(4, 2)$
4 \cdot 3 - 2 \cdot 6 = 0 | orientação zero: está na **reta**
0 \leq 6 \leq 4 | falso: passou da ponta. Não está no segmento
C(2, 1): \quad 4 \cdot 1 - 2 \cdot 2 = 0 | outro ponto, também na reta
0 \leq 2 \leq 4, \quad 0 \leq 1 \leq 2 | as duas valem: **está** no segmento
```

## Muitos segmentos

Mil segmentos têm quase 500 mil pares. Em vez de testar todos, varra o plano com uma **linha vertical**, da esquerda para a direita: só podem se cruzar segmentos que, em algum momento, são **vizinhos** nela. Com milhões de ruas, a diferença é de horas para segundos.

```conta
A conta dos pares
1000 \cdot 999 = 999000 | cada um com os outros 999
\frac{999000}{2} = 499500 | o par $(A, B)$ é o mesmo que $(B, A)$
```

> [!sim] Onde isso roda
>
> “Esta rota passa pela fronteira?” “O laço do mouse pegou este desenho?” “Estas duas trilhas de cobre encostam na placa?” Tudo se resume a isto.

## Treine

**1.** $(0, 0)$-$(4, 4)$ e $(0, 4)$-$(4, 0)$?

> [!resposta] Ver a resposta
>
> $C(0, 4)$ e $D(4, 0)$ em relação a $AB$: $4 \cdot 4 - 4 \cdot 0 = 16$ e $4 \cdot 0 - 4 \cdot 4 = -16$. Opostos.
>
> $A$ e $B$ em relação a $CD$, seta $(4, -4)$: $-16$ e $16$. Opostos.
>
> **Sim**, com $t = \frac{-16}{-32} = \frac{1}{2}$: em $(2, 2)$.

**2.** $(0, 0)$-$(1, 1)$ e $(3, 0)$-$(0, 3)$?

> [!resposta] Ver a resposta
>
> De $(3, 0)$ a $(0, 3)$ a seta é $(-3, 3)$. Para $(0, 0)$ sai $9$; para $(1, 1)$ sai $3$.
>
> Mesmo sinal: as duas pontas estão do mesmo lado.
>
> **Não**: $t = \frac{9}{9 - 3} = 1,5$, e a reta corta em $(1,5;\; 1,5)$, fora do primeiro.

**3.** $(0, 0)$-$(5, 0)$ e $(2, 0)$-$(2, 3)$?

> [!resposta] Ver a resposta
>
> $C(2, 0)$: $5 \cdot 0 - 0 \cdot 2 = 0$. Está na reta.
>
> $0 \leq 2 \leq 5$: está no segmento.
>
> **Encostam** em $(2, 0)$.
