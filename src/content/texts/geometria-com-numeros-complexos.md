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

## Cantos de um polígono regular

As soluções de $z^n = 1$ são os $n$ cantos de um polígono regular no círculo de raio 1: as **raízes da unidade**, $e^{2\pi ik/n}$. A soma delas é zero: o centro do polígono.

Dado o centro $c$ e **um** canto $v$, os outros são $c + e^{2\pi ik/n}(v - c)$.

**Quadrado de lado $AB$, com $A = 1$ e $B = 4 + i$.** $B - A = 3 + i$. Vezes $i$: $-1 + 3i$. $D = A + (-1 + 3i) = 3i$, e $C = B + (-1 + 3i) = 3 + 4i$.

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

Com complexos: $a, b, c$ formam um equilátero quando $a + \omega b + \omega^2 c = 0$, com $\omega = e^{2\pi i/3}$. Escreva os centros, substitua, e tudo se cancela em três linhas. Com $x$ e $y$, seria uma página.

> [!nao] Só no plano
>
> Não existe um número com **três** partes que faça o mesmo no espaço. Hamilton procurou por dez anos. A resposta tem **quatro**: os [quatérnios](/conceitos/quaternios).

> [!sim] Perguntas em uma linha
>
> $a, b, c$ alinhados: $\frac{b - a}{c - a}$ é **real**. Ângulo reto em $a$: esse quociente é **imaginário puro**. Triângulos semelhantes: os quocientes são **iguais**.

## Treine

**1.** $(1 + i) \cdot i$, como ponto.

> [!resposta] Ver a resposta
>
> $(-1, 1)$.

**2.** Que movimento é multiplicar por $-2$?

> [!resposta] Ver a resposta
>
> Meia-volta com zoom de 2.

**3.** Multiplicar por $1 + i$ gira e amplia quanto?

> [!resposta] Ver a resposta
>
> $45°$ e $\sqrt{2}$.
