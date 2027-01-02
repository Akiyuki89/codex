> [!definicao]
>
> Um conjunto é **enumerável** quando dá para pôr seus elementos em uma **lista** (1º, 2º, 3º…) em que cada um aparece em alguma posição **finita**. Ou seja: é finito ou tem uma bijeção com $\mathbb{N}$.

> [!analogia] O hotel de Hilbert
>
> Um hotel com infinitos quartos, **todos ocupados**. Chega mais um hóspede. O gerente pede: “cada um vá para o quarto seguinte”. O 1 vai para o 2, o 2 para o 3… O quarto 1 fica livre! Chega um ônibus com infinitos passageiros? “Cada um vá para o **dobro** do seu quarto.” Todos os ímpares ficam livres. Hotel infinito nunca recusa ônibus.

```figura
titulo: Tantos pares quanto naturais
plano: 0 10 0 5
altura: 210
eixos: nenhum
retangulo verde: 0.6 3.2 1.4 1.2
texto verde: 1.3 3.8 | 1
retangulo verde: 2 3.2 1.4 1.2
texto verde: 2.7 3.8 | 2
retangulo verde: 3.4 3.2 1.4 1.2
texto verde: 4.1 3.8 | 3
retangulo verde: 4.8 3.2 1.4 1.2
texto verde: 5.5 3.8 | 4
retangulo verde: 6.2 3.2 1.4 1.2
texto verde: 6.9 3.8 | 5
retangulo neutro: 7.6 3.2 1.4 1.2
texto neutro: 8.3 3.8 | …
retangulo ambar: 0.6 0.6 1.4 1.2
texto ambar: 1.3 1.2 | 2
retangulo ambar: 2 0.6 1.4 1.2
texto ambar: 2.7 1.2 | 4
retangulo ambar: 3.4 0.6 1.4 1.2
texto ambar: 4.1 1.2 | 6
retangulo ambar: 4.8 0.6 1.4 1.2
texto ambar: 5.5 1.2 | 8
retangulo ambar: 6.2 0.6 1.4 1.2
texto ambar: 6.9 1.2 | 10
retangulo neutro: 7.6 0.6 1.4 1.2
texto neutro: 8.3 1.2 | …
seta neutro: 1.3 3 1.3 2
seta neutro: 2.7 3 2.7 2
seta neutro: 4.1 3 4.1 2
seta neutro: 5.5 3 5.5 2
seta neutro: 6.9 3 6.9 2
```

## O que significa “mesmo tamanho”

Para conjuntos infinitos, contar não dá. Usamos os pares: **mesmo tamanho é existir uma bijeção**. Os pares casam com os naturais por $n \mapsto 2n$. Logo, têm o mesmo tamanho, apesar de os pares serem “só a metade”.

> [!atencao] O todo e a parte
>
> Com 10 bolas, tirar 5 deixa menos. Com infinitas, nem sempre. A intuição foi treinada em sacos finitos.

## Os inteiros

Uma lista que começa em 0 e vai só para a direita nunca chega aos negativos. A solução é alternar:

$$
0,\; 1,\; -1,\; 2,\; -2,\; 3,\; -3,\; \dots
$$

```conta
A posição de cada inteiro
0 \to 1 | o zero é o primeiro
k \to 2k | os positivos ficam nas posições pares: $1 \to 2$, $2 \to 4$, $3 \to 6$
-k \to 2k + 1 | cada negativo vem logo depois do seu oposto
-50 \to 2 \cdot 50 + 1 = 101 | o $-50$ é o número 101 da lista
```

Todo inteiro tem uma posição **finita**, e cada posição tem um inteiro só: **enumerável.**

## As frações

Entre quaisquer duas frações há infinitas outras. Mesmo assim, cabem em uma lista. Ponha $\frac{a}{b}$ em uma tabela, linha $a$ e coluna $b$, e ande pelas **diagonais**, em que $a + b$ é fixo:

| $a + b$ | Frações |
| --- | --- |
| 2 | $\frac11$ |
| 3 | $\frac12, \frac21$ |
| 4 | $\frac13, \frac22, \frac31$ |
| 5 | $\frac14, \frac23, \frac32, \frac41$ |

Cada diagonal é finita, então toda fração tem a sua vez. Pule as repetidas, como $\frac22$. **$\mathbb{Q}$ é enumerável.**

```conta
Em que posição está $\frac{2}{3}$?
2 + 3 = 5 | ela mora na diagonal do 5
1 + 2 + 3 = 6 | as diagonais 2, 3 e 4 têm uma, duas e três frações
\frac{1}{4}, \; \frac{2}{3} | na diagonal do 5, ela é a segunda
6 + 2 = 8 | oitava posição, contando as repetidas: um número **finito**
```

> [!atencao] Andar pela linha não serve
>
> $\frac11, \frac12, \frac13, \dots$ nunca acaba a primeira linha, e a segunda nunca começa. A ordem da lista é o truque inteiro.

## Regras rápidas

- Parte de enumerável é enumerável.
- União de **enumeráveis** conjuntos enumeráveis é enumerável.
- Palavras de um alfabeto finito: enumeráveis. Liste por tamanho.

> [!sim] Todos os programas
>
> Um programa é um texto finito. Textos finitos cabem em uma lista. Logo, só há **enumeráveis** programas. Guarde isso para a [diagonal de Cantor](/conceitos/diagonal-de-cantor).

## Treine

**1.** Os múltiplos de 5 positivos são enumeráveis?

> [!resposta] Ver a resposta
>
> $1 \to 5$, $2 \to 10$, $3 \to 15$… pela regra $n \mapsto 5n$.
>
> Ninguém repete e ninguém sobra: **sim**.

**2.** Chegam 3 hóspedes ao hotel cheio. E agora?

> [!resposta] Ver a resposta
>
> Cada um vai do quarto $n$ para o $n + 3$.
>
> O 1 vai para o 4, o 2 para o 5… Ficam livres os quartos **1, 2 e 3**.

**3.** Na lista dos inteiros, qual a posição do 7?

> [!resposta] Ver a resposta
>
> Os positivos estão nas posições pares: $2 \cdot 7 =$ **14ª**.
