> [!definicao]
>
> Um conjunto $V$, com uma soma e uma multiplicação por números, é um **espaço vetorial** se, além de ser fechado nas duas operações, cumpre **oito regras**, os **axiomas**.

> [!analogia] As regras do futebol
>
> Campo de grama, de areia, quadra ou rua: se são cumpridas as regras, é futebol, e tudo o que você sabe de futebol serve. A bola pode ser até de meia. Os axiomas dizem o que precisa valer para a gente chamar o jogo de “álgebra linear”. Não dizem **do que** a bola é feita.

```figura
titulo: Duas das regras, em desenho
plano: -0.6 7 -0.8 4.6
altura: igual
passo: A ordem não importa: u + v…
seta verde: 0 0 4 1 | u
seta lilas: 4 1 5.5 4 | v
seta ambar: 0 0 5.5 4
passo: …chega ao mesmo lugar que v + u.
seta verde: 0 0 4 1 | u
seta lilas: 4 1 5.5 4 | v
seta lilas: 0 0 1.5 3 | v
seta verde: 1.5 3 5.5 4 | u
seta ambar: 0 0 5.5 4
passo: Esticar a soma é somar os esticados: ½(u + v) = ½u + ½v.
seta neutro: 0 0 5.5 4
seta verde: 0 0 2 0.5 | ½u
seta lilas: 2 0.5 2.75 2 | ½v
seta ambar: 0 0 2.75 2
```

## As quatro da soma

| Regra | Escrita |
| --- | --- |
| tanto faz a ordem | $\vec{u} + \vec{v} = \vec{v} + \vec{u}$ |
| tanto faz agrupar | $(\vec{u} + \vec{v}) + \vec{w} = \vec{u} + (\vec{v} + \vec{w})$ |
| existe um **zero** | $\vec{v} + \vec{0} = \vec{v}$ |
| todos têm **oposto** | $\vec{v} + (-\vec{v}) = \vec{0}$ |

## As quatro do número

| Regra | Escrita |
| --- | --- |
| o 1 não muda | $1\vec{v} = \vec{v}$ |
| números se juntam | $a(b\vec{v}) = (ab)\vec{v}$ |
| distribui no vetor | $a(\vec{u} + \vec{v}) = a\vec{u} + a\vec{v}$ |
| distribui no número | $(a + b)\vec{v} = a\vec{v} + b\vec{v}$ |

Parecem óbvias. São: foram escolhidas olhando para as setas e perguntando **o que é que a gente usa** quando faz contas com elas.

Por que elas valem nas listas de números? Porque valem para cada número da lista:

```conta
Distribuir no número, com pares
(a + b)(x, y) | um par qualquer, vezes a soma de dois números
= ((a + b)x,\; (a + b)y) | o número multiplica cada posição
= (ax + bx,\; ay + by) | distribua dentro de cada posição: são só números
= (ax, ay) + (bx, by) | separe em dois pares
= a(x, y) + b(x, y) | é a regra que queríamos
```

```conta
A mesma regra, com números
(2 + 3)(4, -1) = 5\,(4, -1) = (20, -5) | some antes
2\,(4, -1) + 3\,(4, -1) | distribua
= (8, -2) + (12, -3) = (20, -5) | o mesmo par
```

## O que sai de graça

Só com as oito, sem saber o que são os vetores, já se prova que:

- $0\,\vec{v} = \vec{0}$;
- $(-1)\,\vec{v} = -\vec{v}$;
- o zero é **um só**, e o oposto de cada vetor também;
- se $a\,\vec{v} = \vec{0}$, então $a = 0$ ou $\vec{v} = \vec{0}$.

```conta
A primeira: zero vezes qualquer vetor
0\,\vec{v} = (0 + 0)\,\vec{v} | o número 0 é igual a $0 + 0$
= 0\,\vec{v} + 0\,\vec{v} | distribua no número
\vec{0} = 0\,\vec{v} | some o oposto de $0\,\vec{v}$ dos dois lados
```

```conta
A segunda: o oposto é vezes $-1$
\vec{v} + (-1)\,\vec{v} | some o vetor com ele mesmo vezes $-1$
= 1\,\vec{v} + (-1)\,\vec{v} | o 1 não muda o vetor
= (1 - 1)\,\vec{v} | junte pela distributiva
= 0\,\vec{v} = \vec{0} | pela propriedade que acabamos de provar
(-1)\,\vec{v} = -\vec{v} | quem somado a $\vec{v}$ dá zero é o oposto dele
```

```conta
A terceira: o zero é um só
\vec{0} \text{ e } \vec{z} | suponha que existam dois zeros
\vec{0} + \vec{z} = \vec{0} | porque $\vec{z}$ é zero, e não muda ninguém
\vec{0} + \vec{z} = \vec{z} | porque $\vec{0}$ também é zero
\vec{z} = \vec{0} | a mesma soma deu os dois: eram iguais
```

```conta
A quarta: produto zero
a\,\vec{v} = \vec{0} | suponha que $a$ não é zero
\frac{1}{a}(a\,\vec{v}) = \frac{1}{a}\,\vec{0} | multiplique os dois lados por $\frac{1}{a}$, que existe
1\,\vec{v} = \vec{0} | os números se juntam: $\frac{1}{a} \cdot a = 1$
\vec{v} = \vec{0} | se o número não era zero, o vetor tinha de ser
```

## Um conjunto que falha

Nos pares de números, invente uma soma esquisita: $(a, b) \oplus (c, d) = (a + c, 0)$. Existe um zero? Seria preciso $(a, b) \oplus (x, y) = (a, b)$, mas o segundo número sempre vira 0. Não há zero. **Não é** espaço vetorial, embora os objetos sejam os mesmos pares de sempre.

```conta
Procurar o zero de $(3, 7)$
(3, 7) \oplus (x, y) = (3 + x,\; 0) | a soma inventada
(3 + x,\; 0) = (3, 7) | o que um zero teria de fazer: devolver $(3, 7)$
x = 0 | na primeira posição, dá
\erro{0 = 7} | na segunda, não há $y$ que ajude: **não existe** zero
```

> [!nao] O conjunto sozinho não basta
>
> Quem é ou não é espaço vetorial é o **trio**: o conjunto, a soma e a multiplicação por número. Mude a soma e a resposta pode mudar.

## Um que surpreende

Pegue os números **positivos**. Chame de “soma” a **multiplicação**, e de “$k$ vezes $v$” a **potência** $v^k$. Confira:

- zero: é o número **1**, porque $v \cdot 1 = v$;
- oposto de $v$: é $\frac{1}{v}$;
- distribuir: $(uv)^k = u^kv^k$ ✓

As oito regras valem. É um espaço vetorial, com “zero” igual a 1. Quem traduz esse mundo para o comum é o [logaritmo](/conceitos/propriedades-dos-logaritmos), que troca produto por soma.

```conta
Três regras conferidas com números
3 \oplus 5 = 3 \cdot 5 = 15 | a “soma” deste mundo é o produto
4 \oplus \frac{1}{4} = 4 \cdot \frac{1}{4} = 1 | o oposto de 4: a “soma” dos dois dá o “zero”
(3 \cdot 5)^2 = 225 = 3^2 \cdot 5^2 = 9 \cdot 25 | distribuir no vetor: 2 “vezes” a “soma”
3^{2 + 1} = 27 = 3^2 \cdot 3^1 = 9 \cdot 3 | distribuir no número: $(2 + 1)$ “vezes” 3
```

> [!sim] Quase nunca se testam as oito
>
> Se o seu conjunto está **dentro** de um espaço já conhecido, com as mesmas operações, seis das regras vêm de herança. Só falta ver zero, soma e múltiplo: é o teste de [subespaço](/conceitos/subespacos-vetoriais).

## Treine

**1.** Que regra permite escrever $3\vec{v} + 2\vec{v} = 5\vec{v}$?

> [!resposta] Ver a resposta
>
> A que distribui no número, lida de trás para a frente: $a\vec{v} + b\vec{v} = (a + b)\vec{v}$.
>
> $3\vec{v} + 2\vec{v} = (3 + 2)\vec{v} = 5\vec{v}$.

**2.** Simplifique $2(\vec{u} - \vec{v}) + 3\vec{v}$.

> [!resposta] Ver a resposta
>
> Distribua o 2: $2\vec{u} - 2\vec{v} + 3\vec{v}$.
>
> Junte os $\vec{v}$: $(-2 + 3)\vec{v} = \vec{v}$.
>
> **$2\vec{u} + \vec{v}$**.

**3.** O oposto da matriz $\begin{pmatrix} 1 & -2 \\ 0 & 5 \end{pmatrix}$ no espaço das $2 \times 2$.

> [!resposta] Ver a resposta
>
> Multiplique por $-1$, casa a casa:
>
> $$
> \begin{pmatrix} -1 & 2 \\ 0 & -5 \end{pmatrix}
> $$
>
> Confira: $1 - 1 = 0$, $-2 + 2 = 0$, $0 + 0 = 0$ e $5 - 5 = 0$. A soma é a matriz nula.
