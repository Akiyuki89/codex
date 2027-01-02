> [!definicao]
>
> O ponto $(x, y)$ é o [número complexo](/conceitos/numeros-complexos) $z = x + yi$. As operações viram movimentos:

| Conta | Movimento |
| --- | --- |
| $z + w$ | translação por $w$ |
| $z \cdot w$ | giro e zoom |
| $\bar{z}$ | espelho no eixo $x$ |

> [!analogia] Um endereço de uma palavra só
>
> Antes, para falar de um lugar, você dava dois números, e cada movimento tinha duas fórmulas. Agora o lugar é **um** número, e cada movimento é **uma** conta. É como trocar “rua tal, número tal” por um código que ainda sabe se somar e multiplicar.

```figura
titulo: Multiplique o triângulo por w
plano: -5 6 -4 5.4
altura: igual
controle: a -1.5 1.5 1 0.25
controle: b -1.5 1.5 1 0.25
leitura: w = {a} + {b}i: zoom {raiz(a*a+b*b)}
poligono neutro: 1 0 3 0 2 1.5
poligono verde: a b 3*a 3*b 2*a-1.5*b 2*b+1.5*a
seta lilas: 0 0 a b
ponto ambar: 0 0
```

## Por que multiplicar gira

Escreva $w = r(\cos\theta + i\operatorname{sen}\theta) = re^{i\theta}$. Então $z \cdot w$ multiplica os **módulos** e soma os **ângulos**.

```conta
De onde vem
z = s(\cos\alpha + i\operatorname{sen}\alpha) | o ponto: módulo $s$, ângulo $\alpha$
zw = sr(\cos\alpha + i\operatorname{sen}\alpha)(\cos\theta + i\operatorname{sen}\theta) | junte os módulos
= sr\left[(\cos\alpha\cos\theta - \operatorname{sen}\alpha\operatorname{sen}\theta) + i(\dots)\right] | $i \cdot i = -1$ põe o sinal de menos
= sr\left[\cos(\alpha + \theta) + i\operatorname{sen}(\alpha + \theta)\right] | são as fórmulas do cosseno e do seno da soma
```

```conta
Com números: $(3 + 2i)(1 + i)$
3 + 3i + 2i + 2i^2 | distribua
= 3 + 5i - 2 = 1 + 5i | $i^2 = -1$
|3 + 2i| = \sqrt{13} \qquad |1 + i| = \sqrt{2} | os módulos dos fatores
|1 + 5i| = \sqrt{26} = \sqrt{13} \cdot \sqrt{2} | o módulo do produto: **multiplicou**
```

**Por $i$:** módulo 1, ângulo 90°. $(3 + 2i) \cdot i = 3i - 2$, o ponto $(-2, 3)$ ✓. É a regra $(-y, x)$. E $i^2 = -1$ deixa de ser mistério: dois giros de 90° são meia-volta.

## Girar em torno de qualquer ponto

$$
z' = c + e^{i\theta}(z - c)
$$

**Gire $5 + i$ de 90° em torno de $2 + i$.**

### 1. Tire o centro

$3$

### 2. Multiplique por i

$3i$

### 3. Devolva

$2 + 4i$

```conta
As contas
z - c = (5 + i) - (2 + i) = 3 | do centro ao ponto
3 \cdot i = 3i | girar 90° é multiplicar por $i$
z' = (2 + i) + 3i = 2 + 4i | o ponto $(2, 4)$
```

## Cantos de um polígono regular

As soluções de $z^n = 1$ são os $n$ cantos de um polígono regular no círculo de raio 1: as **raízes da unidade**, $e^{2\pi ik/n}$. A soma delas é zero: o centro do polígono.

```conta
Por que a soma é zero
S = 1 + \omega + \omega^2 + \dots + \omega^{n-1} | com $\omega = e^{2\pi i/n}$, as raízes são as potências dele
\omega S = \omega + \omega^2 + \dots + \omega^n | multiplique tudo por $\omega$: gira o polígono um canto
\omega S = S | $\omega^n = 1$: são os mesmos números, em outra ordem
(\omega - 1)S = 0 \;\Rightarrow\; S = 0 | $\omega$ não é 1, então a soma é zero
n = 4: \quad 1 + i - 1 - i = 0 | os cantos do quadrado
```

Dado o centro $c$ e **um** canto $v$, os outros são $c + e^{2\pi ik/n}(v - c)$.

**Quadrado de lado $AB$, com $A = 1$ e $B = 4 + i$.** $B - A = 3 + i$. Vezes $i$: $-1 + 3i$. $D = A + (-1 + 3i) = 3i$, e $C = B + (-1 + 3i) = 3 + 4i$.

```conta
Os outros dois cantos do quadrado
B - A = (4 + i) - 1 = 3 + i | o lado, como número
(3 + i) \cdot i = 3i + i^2 = -1 + 3i | o lado girado de 90°
D = 1 + (-1 + 3i) = 3i | a partir de $A$: o ponto $(0, 3)$
C = (4 + i) + (-1 + 3i) = 3 + 4i | a partir de $B$: o ponto $(3, 4)$
```

## O teorema de Napoleão

Em **qualquer** triângulo, construa triângulos equiláteros para fora em cada lado. Os três centros formam sempre um **equilátero**.

```figura
titulo: Mova o canto
plano: -3.6 7.4 -3.4 6.6
altura: igual
eixos: nenhum
controle: p 0.5 3.5 1.2 0.1
controle: q 1 3 2.4 0.1
leitura: o triângulo âmbar é sempre equilátero
poligono neutro: 0 0 4 0 p q
poligono verde: 0 0 4 0 2 -3.4641
poligono verde: 4 0 p q (4+p)/2+0.8660254*q q/2+0.8660254*(4-p)
poligono verde: p q 0 0 p/2-0.8660254*q q/2+0.8660254*p
poligono ambar: 2 -1.1547 (4+p)/2+0.2886751*q q/2+0.2886751*(4-p) p/2-0.2886751*q q/2+0.2886751*p
```

Com complexos: $a, b, c$ formam um equilátero quando $a + \omega b + \omega^2 c = 0$, com $\omega = e^{2\pi i/3}$. Escreva os centros, substitua, e tudo se cancela em poucas linhas. Com $x$ e $y$, seria uma página.

```conta
A prova de Napoleão
p = a + u(b - a) \quad q = b + u(c - b) \quad s = c + u(a - c) | os três centros: o mesmo giro com zoom $u$ em cada lado
u = \frac{1}{1 - \omega^2} | é o $u$ que tem tamanho $\frac{1}{\sqrt{3}}$ e gira 30° para fora
p + \omega q + \omega^2 s | o teste do equilátero
\text{só o } a: \quad 1 - u + \omega^2u | junte o que multiplica $a$
= 1 - u(1 - \omega^2) = 1 - 1 = 0 | por causa da escolha do $u$
\text{com } b \text{ e } c \text{ também dá } 0 | os três centros formam um **equilátero**
```

> [!nao] Só no plano
>
> Não existe um número com **três** partes que faça o mesmo no espaço. Hamilton procurou por dez anos. A resposta tem **quatro**: os [quatérnios](/conceitos/quaternios).

> [!sim] Perguntas em uma linha
>
> $a, b, c$ alinhados: $\frac{b - a}{c - a}$ é **real**. Ângulo reto em $a$: esse quociente é **imaginário puro**. Triângulos semelhantes: os quocientes são **iguais**.

```conta
Testar $a = 1 + i$, $b = 3 + 2i$, $c = 7 + 4i$
b - a = 2 + i \qquad c - a = 6 + 3i | as duas setas que saem de $a$
\frac{2 + i}{6 + 3i} = \frac{2 + i}{3(2 + i)} = \frac{1}{3} | real: **alinhados**
c = 0 + 3i: \quad c - a = -1 + 2i | troque o $c$
\frac{2 + i}{-1 + 2i} = \frac{(2 + i)(-1 - 2i)}{5} = \frac{-5i}{5} = -i | imaginário puro: ângulo **reto** em $a$
```

## Treine

**1.** $(1 + i) \cdot i$, como ponto.

> [!resposta] Ver a resposta
>
> $(1 + i) \cdot i = i + i^2 = -1 + i$.
>
> É o ponto $(-1, 1)$: o $(1, 1)$ girado 90°.

**2.** Que movimento é multiplicar por $-2$?

> [!resposta] Ver a resposta
>
> $-2$ tem módulo 2 e ângulo 180°.
>
> Meia-volta com zoom de 2: $(x, y) \to (-2x, -2y)$.

**3.** Multiplicar por $1 + i$ gira e amplia quanto?

> [!resposta] Ver a resposta
>
> Módulo: $\sqrt{1^2 + 1^2} = \sqrt{2}$.
>
> Ângulo: $\tan\theta = \frac{1}{1}$, 45°.
>
> Gira $45°$ e amplia $\sqrt{2}$.
