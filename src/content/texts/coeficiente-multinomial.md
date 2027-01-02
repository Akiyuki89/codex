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

## De onde vem a fórmula

Monte os grupos um por vez, cada um com quem sobrou.

```conta
Uma combinação depois da outra
\binom{n}{a} \cdot \binom{n-a}{b} \cdot \binom{c}{c} | escolha o grupo 1, depois o 2; o resto é o 3
= \frac{n!}{a!\,(n-a)!} \cdot \frac{(n-a)!}{b!\,(n-a-b)!} | abra as duas primeiras; a última vale 1
= \frac{n!}{a!\,\cancel{(n-a)!}} \cdot \frac{\cancel{(n-a)!}}{b!\,c!} | $(n-a)!$ cancela, e $n - a - b = c$
= \frac{n!}{a!\,b!\,c!} | sobram os fatoriais dos grupos
```

## Passo a passo

**9 pessoas em 4, 3 e 2.**

### 1. Numerador

$9! = 362\,880$

### 2. Denominador

$4! \cdot 3! \cdot 2! = 288$

### 3. Divida

$1260$

**Confira com combinações:**

```conta
Grupo por grupo
\binom{9}{4} = \frac{9 \cdot 8 \cdot 7 \cdot 6}{24} = \frac{3\,024}{24} = 126 | a cozinha: 4 entre 9
\binom{5}{3} = \frac{5 \cdot 4}{2} = 10 | a lenha: 3 entre os 5 que sobraram
\binom{2}{2} = 1 | a barraca: os 2 últimos
126 \cdot 10 \cdot 1 = 1\,260 | o mesmo resultado da divisão
```

> [!atencao] Grupos sem nome
>
> Dividir 6 pessoas em 3 **duplas** para conversar. A conta $\frac{6!}{2!\,2!\,2!} = 90$ trata as duplas como “dupla 1, dupla 2, dupla 3”. Se elas não têm nome, cada divisão apareceu $3! = 6$ vezes: são $90 \div 6 = 15$.

```conta
As 15 duplas, conferidas sem a fórmula
5 | a pessoa A escolhe o par: 5 opções
5 \cdot 3 = 15 | a primeira que sobrou escolhe entre 3; as duas últimas ficam juntas
```

## O teorema multinomial

Na expansão de $(a + b + c)^n$, o coeficiente de $a^i b^j c^k$ é $\frac{n!}{i!\,j!\,k!}$.

**Coeficiente de $a^2bc$ em $(a + b + c)^4$:**

```conta
Quantas filas têm dois $a$, um $b$ e um $c$
\frac{4!}{2!\,1!\,1!} = \frac{24}{2 \cdot 1 \cdot 1} | 4 letras, com o $a$ repetido 2 vezes
= 12 | o coeficiente de $a^2bc$
4 \cdot 3 = 12 | outro jeito: escolha o lugar do $b$, depois o do $c$; o resto é $a$
```

**Por quê:** são 4 parênteses, e em cada um você pega uma letra. Quantas filas têm dois $a$, um $b$ e um $c$? É a [permutação com repetição](/conceitos/permutacao-com-repeticao) de AABC.

> [!sim] O binomial é o caso de dois grupos
>
> $\binom{n}{p}$ separa em “quem entra” ($p$) e “quem fica fora” ($n - p$). Com mais gavetas, mais fatoriais embaixo.

## Treine

**1.** Doze alunos em 3 equipes com nome, de 4 cada.

> [!resposta] Ver a resposta
>
> Uma equipe por vez: $\binom{12}{4} = 495$, $\binom{8}{4} = 70$, $\binom{4}{4} = 1$.
>
> $$
> \frac{12!}{4!\,4!\,4!} = 495 \cdot 70 = 34\,650
> $$

**2.** E se as equipes não tiverem nome?

> [!resposta] Ver a resposta
>
> Sem nome, trocar as equipes de lugar não muda a divisão. São $3! = 6$ trocas para cada uma.
>
> $$
> 34\,650 \div 6 = 5\,775
> $$

**3.** Coeficiente de $x^2y^2z$ em $(x + y + z)^5$.

> [!resposta] Ver a resposta
>
> São 5 parênteses, e queremos a fila XXYYZ em qualquer ordem.
>
> $$
> \frac{5!}{2!\,2!\,1!} = \frac{120}{4} = 30
> $$
