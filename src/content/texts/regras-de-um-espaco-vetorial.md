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

## O que sai de graça

Só com as oito, sem saber o que são os vetores, já se prova que:

- $0\,\vec{v} = \vec{0}$;
- $(-1)\,\vec{v} = -\vec{v}$;
- o zero é **um só**, e o oposto de cada vetor também;
- se $a\,\vec{v} = \vec{0}$, então $a = 0$ ou $\vec{v} = \vec{0}$.

**A primeira, em duas linhas:** $0\vec{v} = (0 + 0)\vec{v} = 0\vec{v} + 0\vec{v}$. Tire um $0\vec{v}$ de cada lado: $\vec{0} = 0\vec{v}$.

## Um conjunto que falha

Nos pares de números, invente uma soma esquisita: $(a, b) \oplus (c, d) = (a + c, 0)$. Existe um zero? Seria preciso $(a, b) \oplus (x, y) = (a, b)$, mas o segundo número sempre vira 0. Não há zero. **Não é** espaço vetorial, embora os objetos sejam os mesmos pares de sempre.

> [!nao] O conjunto sozinho não basta
>
> Quem é ou não é espaço vetorial é o **trio**: o conjunto, a soma e a multiplicação por número. Mude a soma e a resposta pode mudar.

## Um que surpreende

Pegue os números **positivos**. Chame de “soma” a **multiplicação**, e de “$k$ vezes $v$” a **potência** $v^k$. Confira:

- zero: é o número **1**, porque $v \cdot 1 = v$;
- oposto de $v$: é $\frac{1}{v}$;
- distribuir: $(uv)^k = u^kv^k$ ✓

As oito regras valem. É um espaço vetorial, com “zero” igual a 1. Quem traduz esse mundo para o comum é o [logaritmo](/conceitos/propriedades-dos-logaritmos), que troca produto por soma.

> [!sim] Quase nunca se testam as oito
>
> Se o seu conjunto está **dentro** de um espaço já conhecido, com as mesmas operações, seis das regras vêm de herança. Só falta ver zero, soma e múltiplo: é o teste de [subespaço](/conceitos/subespacos-vetoriais).

## Treine

**1.** Que regra permite escrever $3\vec{v} + 2\vec{v} = 5\vec{v}$?

> [!resposta] Ver a resposta
>
> Distribuir no número: $(3 + 2)\vec{v}$.

**2.** Simplifique $2(\vec{u} - \vec{v}) + 3\vec{v}$.

> [!resposta] Ver a resposta
>
> $2\vec{u} + \vec{v}$.

**3.** O oposto da matriz $\begin{pmatrix} 1 & -2 \\ 0 & 5 \end{pmatrix}$ no espaço das $2 \times 2$.

> [!resposta] Ver a resposta
>
> $\begin{pmatrix} -1 & 2 \\ 0 & -5 \end{pmatrix}$.
