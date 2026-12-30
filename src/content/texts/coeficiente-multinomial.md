> [!definicao]
>
> O **coeficiente multinomial** conta de quantos jeitos $n$ objetos diferentes se dividem em grupos com nome, de tamanhos $a, b, c$, com $a + b + c = n$.

$$
\binom{n}{a,\,b,\,c} = \frac{n!}{a!\,b!\,c!}
$$

> [!analogia] As tarefas do acampamento
>
> Nove amigos: 4 vão cozinhar, 3 buscar lenha e 2 montar a barraca. Ponha todos em fila, $9!$ jeitos. Os 4 primeiros cozinham, os 3 seguintes pegam lenha, os 2 últimos montam. Mas, dentro da cozinha, a ordem na fila não importa: divida por $4!$. Nos outros grupos, também.

```figura
titulo: Uma fila cortada em três
plano: 0 10 -0.4 3
altura: 210
eixos: nenhum
passo: Nove pessoas em fila: 9! ordens.
disco neutro: 1 1.6 0.35
disco neutro: 2 1.6 0.35
disco neutro: 3 1.6 0.35
disco neutro: 4 1.6 0.35
disco neutro: 5 1.6 0.35
disco neutro: 6 1.6 0.35
disco neutro: 7 1.6 0.35
disco neutro: 8 1.6 0.35
disco neutro: 9 1.6 0.35
passo: Corte em 4, 3 e 2.
disco verde: 1 1.6 0.35
disco verde: 2 1.6 0.35
disco verde: 3 1.6 0.35
disco verde: 4 1.6 0.35
disco lilas: 5 1.6 0.35
disco lilas: 6 1.6 0.35
disco lilas: 7 1.6 0.35
disco ambar: 8 1.6 0.35
disco ambar: 9 1.6 0.35
tracejado neutro: 4.5 0.8 4.5 2.4
tracejado neutro: 7.5 0.8 7.5 2.4
texto verde: 2.5 0.2 | cozinha
texto lilas: 6 0.2 | lenha
texto ambar: 8.6 0.2 | barraca
```

## Passo a passo

**9 pessoas em 4, 3 e 2.**

### 1. Numerador

$9! = 362\,880$

### 2. Denominador

$4! \cdot 3! \cdot 2! = 288$

### 3. Divida

$1260$

**Confira com combinações:** cozinha $\binom{9}{4} = 126$, lenha $\binom{5}{3} = 10$, barraca $\binom{2}{2} = 1$. Produto: 1260 ✓.

> [!atencao] Grupos sem nome
>
> Dividir 6 pessoas em 3 **duplas** para conversar. A conta $\frac{6!}{2!\,2!\,2!} = 90$ trata as duplas como “dupla 1, dupla 2, dupla 3”. Se elas não têm nome, cada divisão apareceu $3! = 6$ vezes: são $90 \div 6 = 15$.

## O teorema multinomial

Na expansão de $(a + b + c)^n$, o coeficiente de $a^i b^j c^k$ é $\frac{n!}{i!\,j!\,k!}$.

**Coeficiente de $a^2bc$ em $(a + b + c)^4$:**

$$
\frac{4!}{2!\,1!\,1!} = 12
$$

**Por quê:** são 4 parênteses, e em cada um você pega uma letra. Quantas filas têm dois $a$, um $b$ e um $c$? É a [permutação com repetição](/conceitos/permutacao-com-repeticao) de AABC.

> [!sim] O binomial é o caso de dois grupos
>
> $\binom{n}{p}$ separa em “quem entra” ($p$) e “quem fica fora” ($n - p$). Com mais gavetas, mais fatoriais embaixo.

## Treine

**1.** Doze alunos em 3 equipes com nome, de 4 cada.

> [!resposta] Ver a resposta
>
> $\frac{12!}{4!\,4!\,4!} = 34\,650$.

**2.** E se as equipes não tiverem nome?

> [!resposta] Ver a resposta
>
> $34\,650 \div 6 = 5775$.

**3.** Coeficiente de $x^2y^2z$ em $(x + y + z)^5$.

> [!resposta] Ver a resposta
>
> $\frac{5!}{2!\,2!\,1!} = 30$.
