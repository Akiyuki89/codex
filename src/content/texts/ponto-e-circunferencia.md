> [!definicao]
>
> Um ponto $P$ está **dentro**, **em cima** ou **fora** de uma circunferência conforme a sua distância $d$ ao centro seja menor, igual ou maior que o raio.

> [!analogia] O alcance do Wi-Fi
>
> O roteador alcança 10 metros. A 4 metros, sinal. A 15, nada. A 10 em ponto, fica naquela borda em que cai e volta. Você não precisa saber em que cômodo está: basta a **distância até o roteador**.

```figura
titulo: Arraste o ponto e compare
plano: -5 6 -4 4.4
altura: igual
controle: x -4.5 5.5 3 0.5
controle: y -3.5 4 3 0.5
leitura: d² = {(x-1)^2+y^2}   r² = 9   potência = {(x-1)^2+y^2-9}
circulo verde: 1 0 3
ponto neutro: 1 0
tracejado neutro: 1 0 x y
ponto ambar: x y
```

## Passo a passo

**$P = (4, 6)$ e $(x - 1)^2 + (y - 2)^2 = 16$.**

### 1. Troque

$(4 - 1)^2 + (6 - 2)^2$

### 2. Calcule

$9 + 16 = 25$

### 3. Compare com r²

$25 > 16$

### 4. Leia

**Fora**

Nem precisou da raiz: se $25 > 16$, então $5 > 4$.

| Conta | Onde está |
| --- | --- |
| menor que $r^2$ | dentro |
| igual a $r^2$ | em cima |
| maior que $r^2$ | fora |

> [!nao] Compare com o quadrado
>
> $25$ contra $16$, e não $25$ contra $4$. Com $P = (3, 4)$ a conta dá $8$. Comparado com 4, “fora”; comparado com 16, que é o certo, **dentro**.

## Com a equação geral

Ponha o ponto em $x^2 + y^2 + Dx + Ey + F$ e olhe só o **sinal**: negativo, dentro; zero, em cima; positivo, fora. Não é preciso achar o centro.

## A distância até a borda

O caminho mais curto até a circunferência vai na linha do centro:

$$
|d - r|
$$

Fora, a 5 do centro com raio 4: falta 1. Dentro, a 3 do centro: também falta 1, para o outro lado. O ponto mais distante da borda, passando pelo centro, está a $d + r$.

## A potência do ponto

O número $d^2 - r^2$ se chama **potência** do ponto. Ele esconde um resultado bonito.

```figura
titulo: Qualquer reta por P dá o mesmo produto
plano: -4.4 6.4 -3.6 3.6
altura: igual
controle: g -30 30 18 2
leitura: perto × longe = {(5*cos(g*pi/180)-raiz(9-25*sen(g*pi/180)^2))*(5*cos(g*pi/180)+raiz(9-25*sen(g*pi/180)^2))}
circulo verde: 0 0 3
segmento lilas: 5 0 5-(5*cos(g*pi/180)+raiz(9-25*sen(g*pi/180)^2))*cos(g*pi/180) (5*cos(g*pi/180)+raiz(9-25*sen(g*pi/180)^2))*sen(g*pi/180)
ponto neutro: 5-(5*cos(g*pi/180)-raiz(9-25*sen(g*pi/180)^2))*cos(g*pi/180) (5*cos(g*pi/180)-raiz(9-25*sen(g*pi/180)^2))*sen(g*pi/180)
ponto neutro: 5-(5*cos(g*pi/180)+raiz(9-25*sen(g*pi/180)^2))*cos(g*pi/180) (5*cos(g*pi/180)+raiz(9-25*sen(g*pi/180)^2))*sen(g*pi/180)
ponto ambar: 5 0 | P
```

Trace uma reta por $P$ que corte a curva em dois lugares. Multiplique as distâncias de $P$ aos dois. O resultado é **sempre** $d^2 - r^2$: aqui, $25 - 9 = 16$, seja qual for a reta.

E quando a reta só encosta, os dois cortes se juntam: o comprimento da tangente é $\sqrt{d^2 - r^2} = 4$. É Pitágoras, com o raio como o outro cateto.

## Colisão em jogos

Dois discos batem quando a distância entre os centros é menor que a **soma** dos raios. É esta mesma conta: aumente um disco, encolha o outro até virar ponto, e pergunte se está dentro. É a colisão mais barata que existe, e por isso personagens complicados levam um círculo invisível em volta.

## Treine

**1.** $(0, 0)$ e $(x - 3)^2 + (y - 4)^2 = 25$.

> [!resposta] Ver a resposta
>
> $9 + 16 = 25$: **em cima**.

**2.** $(2, 2)$ e $x^2 + y^2 - 6x - 1 = 0$.

> [!resposta] Ver a resposta
>
> $4 + 4 - 12 - 1 = -5$: **dentro**.

**3.** De $(13, 0)$, quanto mede a tangente ao círculo $x^2 + y^2 = 25$?

> [!resposta] Ver a resposta
>
> $\sqrt{169 - 25} = 12$.
