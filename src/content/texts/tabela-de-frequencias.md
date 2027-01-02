> [!definicao]
>
> A **frequência absoluta** $f_i$ é quantas vezes o valor $x_i$ aparece. A **relativa** é $\frac{f_i}{n}$. A **acumulada** $F_i$ soma tudo até ali.

> [!analogia] O jogo de palitinho
>
> Contar votos na lousa: um risco por voto, e no quinto você corta os quatro. Ninguém discute mais opinião por opinião: olha os montinhos. A tabela de frequências é essa lousa passada a limpo.

```figura
titulo: Irmãos de 20 alunos: contar e acumular
plano: -0.8 5 -2 22
altura: 280
eixos: x
marcas: 1 0
passo: Quantos alunos têm cada número de irmãos.
retangulo verde: -0.4 0 0.8 4 | 4 @ 0 5.2
retangulo verde: 0.6 0 0.8 8 | 8 @ 1 9.2
retangulo verde: 1.6 0 0.8 5 | 5 @ 2 6.2
retangulo verde: 2.6 0 0.8 2 | 2 @ 3 3.2
retangulo verde: 3.6 0 0.8 1 | 1 @ 4 2.2
passo: Acumulando, a última barra é sempre o total.
retangulo lilas: -0.4 0 0.8 4 | 4 @ 0 5.2
retangulo lilas: 0.6 0 0.8 12 | 12 @ 1 13.2
retangulo lilas: 1.6 0 0.8 17 | 17 @ 2 18.2
retangulo lilas: 2.6 0 0.8 19 | 19 @ 3 20.2
retangulo lilas: 3.6 0 0.8 20 | 20 @ 4 21.2
```

## Passo a passo

**20 alunos disseram quantos irmãos têm.**

### 1. Conte cada valor

4, 8, 5, 2 e 1

### 2. Divida pelo total

20%, 40%, 25%, 10%, 5%

### 3. Vá somando

4, 12, 17, 19, 20

### 4. Confira

a última acumulada é $n = 20$ ✓

```conta
As porcentagens, uma por uma
\frac{4}{20} = 0,20 \qquad \frac{8}{20} = 0,40 | 0 irmãos e 1 irmão
\frac{5}{20} = 0,25 \qquad \frac{2}{20} = 0,10 \qquad \frac{1}{20} = 0,05 | 2, 3 e 4 irmãos
20 + 40 + 25 + 10 + 5 = 100 | conferência: o todo é 100%
```

```conta
A acumulada, degrau por degrau
F_1 = 4 | o primeiro é ele mesmo
F_2 = 4 + 8 = 12 | o anterior mais o da vez
F_3 = 12 + 5 = 17 | 17 alunos têm até 2 irmãos
F_4 = 17 + 2 = 19 | até 3 irmãos
F_5 = 19 + 1 = 20 | todo mundo
```

| Irmãos | $f$ | % | $F$ |
| --- | --- | --- | --- |
| 0 | 4 | 20 | 4 |
| 1 | 8 | 40 | 12 |
| 2 | 5 | 25 | 17 |
| 3 | 2 | 10 | 19 |
| 4 | 1 | 5 | 20 |

## O que já dá para ler

- **Moda:** 1 irmão (a maior frequência).
- **Mediana:** o 10º e o 11º caem no valor 1, porque o acumulado passa de 10 ali.
- **Média:** $\frac{0 \cdot 4 + 1 \cdot 8 + 2 \cdot 5 + 3 \cdot 2 + 4 \cdot 1}{20} = 1{,}4$.

```conta
Por que multiplicar pela frequência
\underbrace{0 + 0 + 0 + 0}_{4} + \underbrace{1 + \cdots + 1}_{8} + \cdots | somar os 20 alunos, um a um
= 0 \cdot 4 + 1 \cdot 8 + 2 \cdot 5 + 3 \cdot 2 + 4 \cdot 1 | parcelas repetidas viram multiplicação
= 0 + 8 + 10 + 6 + 4 = 28 | irmãos no total
\frac{28}{20} = 1,4 | irmão por aluno
```

## Com muitos valores: classes

Alturas quase nunca se repetem. Agrupe em faixas iguais:

| Altura (cm) | $f$ |
| --- | --- |
| 150 a 160 | 6 |
| 160 a 170 | 14 |
| 170 a 180 | 11 |
| 180 a 190 | 4 |

**Quantas faixas?** Uma regra simples é $\sqrt{n}$. Outra é a de Sturges: $1 + \log_2 n$. Para 35 pessoas, as duas dão umas 6. Aqui bastaram 4.

```conta
Quantas faixas para 35 pessoas
6 + 14 + 11 + 4 = 35 | o total
\sqrt{35} \approx 5,9 | pela raiz
1 + \log_2 35 \approx 1 + 5,13 = 6,13 | por Sturges: 35 está entre $2^5 = 32$ e $2^6 = 64$
```

> [!atencao] E quem tem 170?
>
> Combine antes: a faixa inclui o começo e **não** inclui o fim, $[160, 170)$. Assim ninguém é contado duas vezes.

> [!nao] Média pelas classes é aproximada
>
> Sem os dados originais, use o ponto médio de cada faixa: $\frac{6 \cdot 155 + 14 \cdot 165 + 11 \cdot 175 + 4 \cdot 185}{35} \approx 168{,}7$. Erra um pouco, mas costuma bastar.

```conta
A média pelas faixas, aberta
\frac{150 + 160}{2} = 155 | o ponto médio representa quem caiu na faixa
6 \cdot 155 = 930 \qquad 14 \cdot 165 = 2\,310 | as duas primeiras
11 \cdot 175 = 1\,925 \qquad 4 \cdot 185 = 740 | as duas últimas
930 + 2\,310 + 1\,925 + 740 = 5\,905 | a soma aproximada das alturas
\frac{5\,905}{35} \approx 168,7 | dividida pelas pessoas
```

## Treine

**1.** Notas: 5, 7, 7, 8, 5, 7, 9, 10, 7, 5. Frequência do 7, absoluta e relativa?

> [!resposta] Ver a resposta
>
> O 7 aparece 4 vezes, em 10 notas:
>
> $$
> \frac{4}{10} = 40\%
> $$

**2.** Nessa lista, qual a acumulada até o 7?

> [!resposta] Ver a resposta
>
> O 5 aparece 3 vezes, o 6 nenhuma e o 7, 4 vezes.
>
> $$
> 3 + 0 + 4 = 7
> $$

**3.** As relativas de uma tabela somam 97%. O que houve?

> [!resposta] Ver a resposta
>
> Arredondamento explica pouco: cada categoria perde no máximo meio ponto. Para faltar $100 - 97 = 3$ pontos, seriam precisas pelo menos $\frac{3}{0{,}5} = 6$ categorias, todas no pior caso.
>
> O mais provável é uma **categoria esquecida** (“não respondeu”, por exemplo).
