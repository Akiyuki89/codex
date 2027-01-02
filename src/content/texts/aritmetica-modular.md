> [!definicao]
>
> Na **aritmética modular**, dois números são equivalentes quando deixam o **mesmo resto** na divisão por um número fixo, o **módulo**. As contas dão a volta, como em um relógio.

> [!analogia] O relógio de ponteiro
>
> São 10 horas. Daqui a 5 horas, o relógio marca **3**, e não 15. Ninguém estranha: ao passar do 12, começa de novo. O relógio só guarda o **resto** da divisão por 12 e joga fora quantas voltas já deu.

```figura
titulo: 10 + 5 no relógio de 12 horas
plano: -2.2 2.2 -1.45 1.45
altura: igual
eixos: nenhum
circulo neutro: 0 0 1
texto neutro: 0 1.22 | 0
texto neutro: 0.62 1.05 | 1
texto neutro: 1.08 0.6 | 2
texto neutro: 1.25 0 | 3
texto neutro: 1.08 -0.6 | 4
texto neutro: 0.62 -1.05 | 5
texto neutro: 0 -1.22 | 6
texto neutro: -0.62 -1.05 | 7
texto neutro: -1.08 -0.6 | 8
texto neutro: -1.25 0 | 9
texto neutro: -1.08 0.6 | 10
texto neutro: -0.62 1.05 | 11
passo: Comece no 10.
seta verde: 0 0 -0.75 0.433
passo: Ande 5 horas no sentido do relógio.
seta neutro: 0 0 -0.75 0.433
arco ambar: 0 0 0.6 0 150
passo: Você passou pelo zero e parou no 3: 15 e 3 são o mesmo lugar.
seta lilas: 0 0 0.86 0
```

## A escrita

$$
15 \equiv 3 \pmod{12}
$$

Lê-se “15 é **congruente** a 3, módulo 12”. Há três jeitos de dizer a mesma coisa:

- os dois deixam o **mesmo resto** na divisão por 12;
- a **diferença** entre eles é múltipla de 12;
- $15 = 3 + 12k$, para algum inteiro $k$.

O segundo é o mais prático. $47 \equiv 12 \pmod{7}$? A diferença é 35, múltipla de 7. Sim.

> [!nao] Este módulo não é o das barras
>
> $\lvert x \rvert$ é o [valor absoluto](/conceitos/modulo-valor-absoluto). Aqui, módulo é o número em que se dá a volta. Só o nome é igual.

## O que vale

Se $a \equiv b$ e $c \equiv d$, módulo $m$, então:

$$
a + c \equiv b + d \qquad a - c \equiv b - d \qquad a \cdot c \equiv b \cdot d \qquad a^n \equiv b^n
$$

Traduzindo: **troque qualquer número pelo resto dele, na hora que quiser**.

```conta
Por que a soma e o produto funcionam
a = b + mk \qquad c = d + mj | congruentes: diferem por múltiplos de $m$
a + c = b + d + m(k + j) | some: a diferença continua múltipla de $m$
a \cdot c = bd + bmj + dmk + m^2kj | multiplique os dois
a \cdot c = bd + m(bj + dk + mkj) | tudo que sobra tem o fator $m$
```

**Qual é o resto de $1234 \cdot 5678 + 99$ na divisão por 9?** Reduza cada um antes:

```conta
Só com os restos
1234 = 9 \cdot 137 + 1 \Rightarrow 1234 \equiv 1 | resto 1
5678 = 9 \cdot 630 + 8 \Rightarrow 5678 \equiv 8 | resto 8
99 = 9 \cdot 11 \Rightarrow 99 \equiv 0 | divisão exata
1 \cdot 8 + 0 = 8 | a mesma conta, com números de um algarismo
```

> [!atencao] O expoente não se reduz igual
>
> $2^{10} = 1024 \equiv 1 \pmod{3}$. Trocando o expoente 10 pelo resto por 3, que é 1, daria $2^1 = 2$. Errado. Só a **base** pode ser trocada pelo resto.

## Potências gigantes

**Qual é o último algarismo de $7^{2026}$?** O último algarismo é o resto por 10. Veja o ciclo:

```conta
O ciclo do 7
7^1 \equiv 7 | comece
7^2 = 49 \equiv 9 | fique só com o último algarismo
7^3 \equiv 9 \cdot 7 = 63 \equiv 3 | multiplique o **resto** por 7
7^4 \equiv 3 \cdot 7 = 21 \equiv 1 | chegou ao 1: repete de 4 em 4
```

```conta
Saltar até o expoente 2026
2026 = 4 \cdot 506 + 2 | quantos ciclos inteiros, e o que sobra
7^{2026} = (7^4)^{506} \cdot 7^2 | separe a potência
\equiv 1^{506} \cdot 9 = 9 | 1 elevado a qualquer coisa é 1
```

O número tem mais de 1.700 algarismos, e o último é **9**.

Quando o ciclo não aparece logo, **eleve ao quadrado e reduza**. Para $3^{16}$ módulo 11, são quatro contas em vez de quinze:

```conta
Calcular $3^{16}$ módulo 11
3^2 = 9 | primeiro quadrado
3^4 \equiv 9^2 = 81 = 11 \cdot 7 + 4 \equiv 4 | eleve e reduza
3^8 \equiv 4^2 = 16 \equiv 5 | de novo
3^{16} \equiv 5^2 = 25 \equiv 3 | $25 = 11 \cdot 2 + 3$
```

## Dividir é diferente

De $6x \equiv 6 \pmod{4}$, a vontade é cortar o 6 e concluir $x \equiv 1$. Mas $x = 3$ também serve: $18 \equiv 2 \equiv 6$.

Em vez de dividir, multiplica-se pelo **inverso**: o número que, vezes $a$, dá 1.

$$
3 \cdot \verde{5} = 15 \equiv 1 \pmod{7} \quad\Rightarrow\quad \text{o inverso de 3 é } \verde{5}
$$

Para achá-lo, teste os múltiplos de 3: $3, 6, 9, 12, 15$. O primeiro que deixa resto 1 por 7 é o $15 = 3 \cdot 5$.

**Resolva $3x \equiv 4 \pmod{7}$.**

```conta
Multiplicar pelo inverso, módulo 7
5 \cdot 3x \equiv 5 \cdot 4 | os dois lados vezes 5
15x \equiv 20 | faça as contas
x \equiv 20 \equiv 6 | $15 \equiv 1$, e $20 = 7 \cdot 2 + 6$
3 \cdot 6 = 18 = 7 \cdot 2 + 4 \equiv 4 | prova
```

O inverso de $a$ existe **só quando** $\mdc(a, m) = 1$. Se o módulo é primo, todos têm inverso, menos o zero. Por isso a criptografia gosta tanto de primos.

## Onde aparece

**Dígito verificador.** Os últimos dígitos do CPF saem dos anteriores por uma conta módulo 11. Quem erra um número ao digitar quase sempre estraga a conta, e o sistema avisa.

**A prova dos nove.** Como $10 \equiv 1 \pmod{9}$, todo número é congruente à **soma dos seus algarismos**. $4.572$: $4 + 5 + 7 + 2 = 18$, múltiplo de 9. Logo, 4.572 também é.

$$
4572 = 4 \cdot 10^3 + 5 \cdot 10^2 + 7 \cdot 10 + 2 \equiv 4 + 5 + 7 + 2 \pmod{9}
$$

O mesmo vale para o 3. Já para o 11, $10 \equiv -1$, e os algarismos entram **alternando o sinal**.

## Indo mais fundo: o pequeno teorema de Fermat

Se $p$ é primo e não divide $a$:

$$
a^{p - 1} \equiv 1 \pmod{p}
$$

**Por quê?** Pegue $1, 2, \ldots, p - 1$ e multiplique todos por $a$. Módulo $p$, os resultados são os mesmos números **embaralhados**: nenhum se repete, porque $a$ tem inverso. Logo, os dois produtos são iguais:

$$
a^{p-1} \cdot (p-1)! \equiv (p-1)! \quad\Rightarrow\quad a^{p-1} \equiv 1
$$

```conta
A prova com $p = 5$ e $a = 2$
1, 2, 3, 4 | os números de 1 a $p - 1$
2, 4, 6, 8 \equiv 2, 4, 1, 3 | vezes 2, módulo 5: os mesmos, embaralhados
(2 \cdot 1)(2 \cdot 2)(2 \cdot 3)(2 \cdot 4) \equiv 1 \cdot 2 \cdot 3 \cdot 4 | os produtos são iguais
2^4 \cdot 24 \equiv 24 | junte os quatro fatores 2
2^4 \equiv 1 | corte o 24, que tem inverso; de fato, $16 = 15 + 1$
```

**Usando.** Quanto é $2^{100}$ módulo 13?

```conta
Reduzir o expoente
2^{12} \equiv 1 | Fermat, com $p - 1 = 12$
100 = 12 \cdot 8 + 4 | divida o expoente por 12
2^{100} = (2^{12})^8 \cdot 2^4 \equiv 1 \cdot 16 | os ciclos viram 1
16 \equiv 3 | $16 - 13$
```

O expoente, então, **se reduz**, mas módulo $p - 1$, e não módulo $p$. Uma generalização desse fato, com dois primos grandes, é o coração do RSA, usado há décadas para proteger dados na internet.

## Treine

**1.** Hoje é sexta. Que dia será daqui a 1.000 dias?

> [!resposta] Ver a resposta
>
> A semana repete de 7 em 7: interessa $1000$ módulo 7.
>
> $7 \cdot 142 = 994$, e sobram 6.
>
> Seis dias depois de sexta, ou um antes: **quinta**.

**2.** Resolva $5x \equiv 3 \pmod{11}$.

> [!resposta] Ver a resposta
>
> O inverso de 5: $5 \cdot 9 = 45 = 44 + 1 \equiv 1$. É o 9.
>
> $x \equiv 9 \cdot 3 = 27 = 22 + 5 \equiv 5$.
>
> **$x \equiv 5$**. Confira: $5 \cdot 5 = 25 \equiv 3$.

**3.** Mostre que um quadrado perfeito nunca termina em 7.

> [!resposta] Ver a resposta
>
> O último algarismo de $n^2$ só depende do último de $n$: trabalhe módulo 10.
>
> Os quadrados de 0 a 9 são $0, 1, 4, 9, 16, 25, 36, 49, 64, 81$.
>
> Terminam em $0, 1, 4, 9, 6, 5, 6, 9, 4, 1$. O 7 **não aparece**.
