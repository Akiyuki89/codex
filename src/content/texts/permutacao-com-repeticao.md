> [!definicao]
>
> Em uma fila de $n$ objetos em que um tipo aparece $a$ vezes, outro $b$ vezes, outro $c$ vezes, o número de ordens **diferentes** é

$$
P_n^{a,b,c} = \frac{n!}{a!\,b!\,c!}
$$

> [!analogia] Os gêmeos na foto
>
> Quatro crianças posam para a foto, e duas são gêmeas idênticas com a mesma roupa. Se as gêmeas trocarem de lugar, você não percebe: a foto é a mesma. Das $4! = 24$ filas, cada foto aparece **duas vezes**. Então são $24 \div 2 = 12$ fotos.

```figura
titulo: As trocas que ninguém vê
plano: 0 9 0 6.6
altura: 270
eixos: nenhum
passo: Pinte cada O de OVO com um número. São 3! = 6 filas.
texto verde: 2 5.5 | O₁ V O₂
texto verde: 6.5 5.5 | O₂ V O₁
texto lilas: 2 3.5 | O₁ O₂ V
texto lilas: 6.5 3.5 | O₂ O₁ V
texto ambar: 2 1.5 | V O₁ O₂
texto ambar: 6.5 1.5 | V O₂ O₁
passo: Apague os números: cada par vira uma palavra só. 6 ÷ 2 = 3.
texto verde: 2 5.5 | O V O
texto neutro: 6.5 5.5 | O V O
texto lilas: 2 3.5 | O O V
texto neutro: 6.5 3.5 | O O V
texto ambar: 2 1.5 | V O O
texto neutro: 6.5 1.5 | V O O
seta neutro: 5.2 5.5 3.4 5.5
seta neutro: 5.2 3.5 3.4 3.5
seta neutro: 5.2 1.5 3.4 1.5
```

## Por que dividir

Pinte as letras iguais com cores diferentes: A₁, A₂ e A₃. Agora tudo é diferente, e a fila comum vale. Depois apague as cores.

```conta
Apagar as cores
n! = \text{(ordens diferentes)} \cdot a! | cada ordem sem cor aparece $a!$ vezes, uma para cada troca dos iguais
\frac{n!}{a!} = \text{ordens diferentes} | passe o $a!$ dividindo
\frac{n!}{a!\,b!\,c!} | com outros grupos de iguais, divida também pelas trocas deles
```

```conta
Conferir com OVO, que tem só 3 letras
O_1VO_2 \text{ e } O_2VO_1 \to OVO | duas filas coloridas, uma palavra
O_1O_2V \text{ e } O_2O_1V \to OOV | de novo, duas viram uma
VO_1O_2 \text{ e } VO_2O_1 \to VOO | e de novo
\frac{3!}{2!} = \frac{6}{2} = 3 | 6 filas coloridas, em pares: 3 palavras
```

## BANANA, passo a passo

### 1. Conte as letras

6 no total: A três vezes, N duas, B uma

### 2. Como se fossem diferentes

$6! = 720$

### 3. Trocas invisíveis

$3! \cdot 2! = 12$

### 4. Divida

$720 \div 12 = 60$

```conta
A mesma conta, cancelando
\frac{6!}{3! \cdot 2! \cdot 1!} | 6 letras: três A, duas N, uma B
= \frac{6 \cdot 5 \cdot 4 \cdot \cancel{3!}}{\cancel{3!} \cdot 2} | abra o $6!$ até o $3!$ e cancele
= \frac{120}{2} = 60 | $6 \cdot 5 \cdot 4 = 120$, e $2! = 2$
```

## Mais exemplos

| Palavra | Conta | Total |
| --- | --- | --- |
| CASA | $\frac{4!}{2!}$ | 12 |
| ARARA | $\frac{5!}{3!\,2!}$ | 10 |
| BATATA | $\frac{6!}{3!\,2!}$ | 60 |

```conta
ARARA, com as contas abertas
\frac{5!}{3!\,2!} = \frac{5 \cdot 4 \cdot \cancel{3!}}{\cancel{3!} \cdot 2!} | três A e dois R; o $3!$ cancela
= \frac{20}{2} = 10 | sobram $5 \cdot 4$ em cima e 2 embaixo
```

> [!nao] Dividir, e não subtrair
>
> Tentador fazer $720 - 12$. Mas cada palavra aparece 12 vezes na lista, e não 12 palavras a mais. Quando **cada** coisa foi contada $k$ vezes, divida por $k$.

## O mesmo problema, sem letras

**Uma moeda foi lançada 5 vezes e deu 3 caras e 2 coroas. Em quantas ordens isso pode ter acontecido?**

É a palavra CCCKK: $\frac{5!}{3!\,2!} = 10$. Essa conta é o coração da [distribuição binomial](/conceitos/distribuicao-binomial).

Quando há só **dois** tipos, a fórmula é a da [combinação](/conceitos/combinacao): escolher em quais 3 das 5 posições ficam as caras.

## Treine

**1.** Anagramas de OSSO.

> [!resposta] Ver a resposta
>
> São 4 letras: duas O e duas S.
>
> $$
> \frac{4!}{2!\,2!} = \frac{24}{2 \cdot 2} = \frac{24}{4} = 6
> $$
>
> A lista: OOSS, OSOS, OSSO, SOOS, SOSO, SSOO.

**2.** Uma fila com 2 bolas vermelhas, 2 azuis e 1 branca: quantas aparências?

> [!resposta] Ver a resposta
>
> São 5 bolas. Trocar as vermelhas entre si não aparece ($2!$), e trocar as azuis também não ($2!$).
>
> $$
> \frac{5!}{2!\,2!} = \frac{120}{4} = 30
> $$

**3.** Anagramas de MATEMATICA.

> [!resposta] Ver a resposta
>
> São 10 letras: M duas, A três, T duas, e E, I, C uma vez cada.
>
> $$
> \frac{10!}{2!\,3!\,2!} = \frac{3\,628\,800}{2 \cdot 6 \cdot 2}
> $$
>
> $$
> \frac{3\,628\,800}{24} = 151\,200
> $$
