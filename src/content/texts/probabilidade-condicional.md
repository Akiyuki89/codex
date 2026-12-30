> [!definicao]
>
> A **probabilidade condicional** de $A$ **dado** $B$ é a chance de $A$ quando já se sabe que $B$ aconteceu:

$$
P(A \mid B) = \frac{P(A \cap B)}{P(B)}
$$

> [!analogia] O jogo de adivinhar
>
> Alguém pensou em um bicho. “Tem penas?” Tem. Pronto: cachorro, cobra e peixe saem da lista. Sua chance de acertar “galinha” acabou de subir, e a galinha não mudou nada. O que mudou foi o **tamanho da lista**. A barra em $P(A \mid B)$ quer dizer isso: risque tudo o que não é $B$.

```figura
titulo: Saber que B aconteceu encolhe o mundo
plano: 0 10 0 6
altura: 260
eixos: nenhum
passo: Antes: 20 pessoas, 8 usam óculos (A). Chance de 40%.
retangulo neutro: 0.3 0.3 9.4 5.4
retangulo verde: 0.3 3 7.5 2.7 | óculos: 8 @ 4 4.4
passo: Destas, 10 são professores (B), e 6 deles usam óculos.
retangulo neutro: 0.3 0.3 9.4 5.4
retangulo verde: 0.3 3 7.5 2.7
retangulo lilas: 0.3 1.2 4.7 4.5
texto lilas: 2.6 2 | professores: 10
texto ambar: 2.6 4.5 | os dois: 6
passo: Sorteado um professor, o resto não conta mais: 6 em 10, 60%.
retangulo lilas: 0.3 1.2 4.7 4.5
retangulo ambar: 0.3 3 4.7 2.7 | 6 @ 2.6 4.4
texto lilas: 2.6 2 | só estes 10
```

## Passo a passo

**Um dado caiu, e você só sabe que deu par. Qual a chance de ser maior que 3?**

### 1. O que se sabe (B)

par: $\{2, 4, 6\}$

### 2. Os que também são A

$\{4, 6\}$

### 3. Divida

$\frac{2}{3}$

Antes da dica, a chance era $\frac{3}{6} = \frac{1}{2}$. A dica **aumentou**.

Pela fórmula: $\frac{P(\{4, 6\})}{P(\text{par})} = \frac{2/6}{3/6} = \frac{2}{3}$ ✓

## Em uma tabela

| | Comprou | Não comprou | Total |
| --- | --- | --- | --- |
| Celular | 30 | 270 | 300 |
| Computador | 40 | 160 | 200 |
| Total | 70 | 430 | 500 |

- $P(\text{comprou} \mid \text{celular}) = \frac{30}{300} = 10\%$
- $P(\text{comprou} \mid \text{computador}) = \frac{40}{200} = 20\%$
- $P(\text{celular} \mid \text{comprou}) = \frac{30}{70} \approx 43\%$

O que vem **depois** da barra escolhe a linha ou a coluna, e o total dela vai embaixo.

> [!atencao] Trocar a ordem muda tudo
>
> $P(\text{tem asas} \mid \text{é pássaro})$ é quase 1. $P(\text{é pássaro} \mid \text{tem asas})$ não: há insetos, morcegos e aviões. Confundir os dois é o erro mais caro da estatística, e o [teorema de Bayes](/conceitos/teorema-de-bayes) existe para passar de um ao outro.

## A regra do produto

Passando o $P(B)$ para o outro lado:

$$
P(A \cap B) = P(B) \cdot P(A \mid B)
$$

**Duas cartas, sem devolver. Chance de dois ases?** O primeiro é $\frac{4}{52}$. **Dado** que saiu um ás, restam 3 em 51:

$$
\frac{4}{52} \cdot \frac{3}{51} = \frac{1}{221} \approx 0{,}45\%
$$

> [!sim] O filho do vizinho
>
> O vizinho tem dois filhos. Você sabe que **pelo menos um** é menina. Chance de as duas serem? Dos casos MM, MH, HM, sobra $\frac{1}{3}$, e não $\frac{1}{2}$. Se a informação fosse “a mais velha é menina”, sobrariam MM e MH: aí sim, $\frac{1}{2}$. Detalhes da informação importam.

## Treine

**1.** $P(A \cap B) = 0{,}12$ e $P(B) = 0{,}4$. Quanto é $P(A \mid B)$?

> [!resposta] Ver a resposta
>
> $0{,}3$.

**2.** Dois dados somaram 8. Chance de um deles ser 3?

> [!resposta] Ver a resposta
>
> Casos: (2,6), (3,5), (4,4), (5,3), (6,2). São 2 em 5: 40%.

**3.** Uma urna com 5 bolas brancas e 3 pretas. Tirando duas sem devolver, chance de duas brancas?

> [!resposta] Ver a resposta
>
> $\frac{5}{8} \cdot \frac{4}{7} = \frac{5}{14}$.
