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

Aqui, $t = \frac{-20}{-40} = \frac{1}{2}$: o ponto $(3, 2)$. Se $t$ e $s$ estão entre 0 e 1, o encontro está **dentro** dos dois.

> [!nao] Retas se cruzam mais que segmentos
>
> Duas retas não paralelas **sempre** se cruzam. Achar esse ponto e esquecer de testar se está dentro dos segmentos é o erro mais comum.

## Os casos de borda

| Situação | Sinal |
| --- | --- |
| uma ponta encosta no outro | uma orientação é **zero** |
| os dois na mesma reta | as quatro são zero |

Se $\operatorname{ori}(A, B, C) = 0$, $C$ está na **reta** $AB$. Confira se está no **segmento**: $x$ entre os dois $x$, e $y$ entre os dois $y$. Decida, e escreva, se “encostar” conta como cruzar. Em um mapa de ruas, conta. Em um jogo, depende.

## Muitos segmentos

Mil segmentos têm quase 500 mil pares. Em vez de testar todos, varra o plano com uma **linha vertical**, da esquerda para a direita: só podem se cruzar segmentos que, em algum momento, são **vizinhos** nela. Com milhões de ruas, a diferença é de horas para segundos.

> [!sim] Onde isso roda
>
> “Esta rota passa pela fronteira?” “O laço do mouse pegou este desenho?” “Estas duas trilhas de cobre encostam na placa?” Tudo se resume a isto.

## Treine

**1.** $(0, 0)$-$(4, 4)$ e $(0, 4)$-$(4, 0)$?

> [!resposta] Ver a resposta
>
> **Sim**, em $(2, 2)$.

**2.** $(0, 0)$-$(1, 1)$ e $(3, 0)$-$(0, 3)$?

> [!resposta] Ver a resposta
>
> **Não**: a reta corta em $(1,5;\; 1,5)$, fora do primeiro.

**3.** $(0, 0)$-$(5, 0)$ e $(2, 0)$-$(2, 3)$?

> [!resposta] Ver a resposta
>
> **Encostam** em $(2, 0)$.
