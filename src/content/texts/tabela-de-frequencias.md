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

## Com muitos valores: classes

Alturas quase nunca se repetem. Agrupe em faixas iguais:

| Altura (cm) | $f$ |
| --- | --- |
| 150 a 160 | 6 |
| 160 a 170 | 14 |
| 170 a 180 | 11 |
| 180 a 190 | 4 |

**Quantas faixas?** Uma regra simples é $\sqrt{n}$. Outra é a de Sturges: $1 + \log_2 n$. Para 35 pessoas, as duas dão umas 6. Aqui bastaram 4.

> [!atencao] E quem tem 170?
>
> Combine antes: a faixa inclui o começo e **não** inclui o fim, $[160, 170)$. Assim ninguém é contado duas vezes.

> [!nao] Média pelas classes é aproximada
>
> Sem os dados originais, use o ponto médio de cada faixa: $\frac{6 \cdot 155 + 14 \cdot 165 + 11 \cdot 175 + 4 \cdot 185}{35} \approx 168{,}7$. Erra um pouco, mas costuma bastar.

## Treine

**1.** Notas: 5, 7, 7, 8, 5, 7, 9, 10, 7, 5. Frequência do 7, absoluta e relativa?

> [!resposta] Ver a resposta
>
> 4 e 40%.

**2.** Nessa lista, qual a acumulada até o 7?

> [!resposta] Ver a resposta
>
> $3 + 4 = 7$.

**3.** As relativas de uma tabela somam 97%. O que houve?

> [!resposta] Ver a resposta
>
> Arredondamento, se faltar pouco; ou alguma categoria esquecida.
