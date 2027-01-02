> [!definicao]
>
> O **paradoxo de Simpson** acontece quando uma comparação que vale em **cada** subgrupo se **inverte** ao juntar todos.

> [!analogia] Dois jogadores de basquete
>
> O João acerta mais que o Pedro de perto **e** acerta mais que o Pedro de longe. Mesmo assim, no total, o Pedro tem aproveitamento melhor. Como? O João arrisca quase tudo de **longe**, que é difícil. O Pedro só arremessa debaixo da cesta. O total compara também as **escolhas**, e não só a pontaria.

```figura
titulo: Cada grupo sobe, o total desce
plano: -0.4 10.4 -0.4 8.4
altura: 280
eixos: nenhum
passo: Todos juntos: quanto maior x, menor y.
segmento neutro: 0 0 10 0
segmento neutro: 0 0 0 8
tracejado erro: 0.5 6.29 9.8 2.27
ponto neutro: 0.70 4.98
ponto neutro: 1.12 5.53
ponto neutro: 1.54 5.76
ponto neutro: 1.96 6.28
ponto neutro: 2.38 6.10
ponto neutro: 2.80 6.63
ponto neutro: 3.22 6.69
ponto neutro: 3.64 6.61
ponto neutro: 3.50 3.93
ponto neutro: 3.92 3.44
ponto neutro: 4.34 4.31
ponto neutro: 4.76 3.93
ponto neutro: 5.18 3.99
ponto neutro: 5.60 4.38
ponto neutro: 6.02 5.10
ponto neutro: 6.44 5.50
ponto neutro: 6.50 1.45
ponto neutro: 6.92 2.10
ponto neutro: 7.34 2.31
ponto neutro: 7.76 2.80
ponto neutro: 8.18 2.46
ponto neutro: 8.60 2.95
ponto neutro: 9.02 3.02
ponto neutro: 9.44 3.67
passo: Separando por grupo: dentro de cada um, sobe.
segmento neutro: 0 0 10 0
segmento neutro: 0 0 0 8
segmento verde: 0.6 5.35 3.8 6.95
segmento lilas: 3.4 3.55 6.6 5.15
segmento ambar: 6.4 1.85 9.6 3.45
ponto verde: 0.70 4.98
ponto verde: 1.12 5.53
ponto verde: 1.54 5.76
ponto verde: 1.96 6.28
ponto verde: 2.38 6.10
ponto verde: 2.80 6.63
ponto verde: 3.22 6.69
ponto verde: 3.64 6.61
ponto lilas: 3.50 3.93
ponto lilas: 3.92 3.44
ponto lilas: 4.34 4.31
ponto lilas: 4.76 3.93
ponto lilas: 5.18 3.99
ponto lilas: 5.60 4.38
ponto lilas: 6.02 5.10
ponto lilas: 6.44 5.50
ponto ambar: 6.50 1.45
ponto ambar: 6.92 2.10
ponto ambar: 7.34 2.31
ponto ambar: 7.76 2.80
ponto ambar: 8.18 2.46
ponto ambar: 8.60 2.95
ponto ambar: 9.02 3.02
ponto ambar: 9.44 3.67
```

## Um caso real

Em 1986, um hospital comparou dois tratamentos para pedra nos rins.

| Pedra | A | B |
| --- | --- | --- |
| pequena | **93%** | 87% |
| grande | **73%** | 69% |
| total | 78% | **83%** |

A ganha nas pequenas, ganha nas grandes e perde no total.

## Passo a passo: onde está o truque

### 1. Veja quem recebeu o quê

> [!analogia]
>
> 87 pequenas e **263 grandes**; B: **270 pequenas** e 80 grandes

### 2. Entenda por quê

os médicos davam o A, mais forte, aos casos graves

### 3. Os totais são médias ponderadas

> [!analogia]
>
> $\frac{81 + 192}{350} = 78\%$; B: $\frac{234 + 55}{350} \approx 83\%$

### 4. Compare com os mesmos pesos

com 357 pequenas e 343 grandes: A 83%, B 78%

```conta
Os totais, abertos
A: \quad \frac{81 + 192}{87 + 263} = \frac{273}{350} = 0,78 | curados sobre tratados
B: \quad \frac{234 + 55}{270 + 80} = \frac{289}{350} \approx 0,826 | o B parece melhor
A: \quad \frac{87}{350} \cdot 0,931 + \frac{263}{350} \cdot 0,730 | a mesma conta, como média ponderada
= 0,249 \cdot 0,931 + 0,751 \cdot 0,730 \approx 0,78 | 75% do peso está nos casos graves
```

```conta
Com os mesmos pesos para os dois
87 + 270 = 357 \qquad 263 + 80 = 343 | pedras pequenas e grandes, no estudo todo
\frac{357}{700} = 0,51 \qquad \frac{343}{700} = 0,49 | os pesos comuns
A: \quad 0,51 \cdot 0,931 + 0,49 \cdot 0,730 \approx 0,833 | o A, na mistura comum
B: \quad 0,51 \cdot 0,867 + 0,49 \cdot 0,6875 \approx 0,779 | o B, na mesma mistura: agora perde
```

No passo 4, cada tratamento é aplicado à **mesma** mistura de pacientes. O paradoxo desaparece: A é melhor.

```conta
Com pesos iguais, não há paradoxo
p_1 > q_1 \qquad p_2 > q_2 | o primeiro ganha nos dois grupos
w\,p_1 > w\,q_1 | multiplique pelo peso $w$, que é positivo
(1-w)\,p_2 > (1-w)\,q_2 | e pelo outro peso
w\,p_1 + (1-w)\,p_2 > w\,q_1 + (1-w)\,q_2 | some: ganha no total. A inversão precisa de pesos diferentes
```

## Então separar é sempre o certo?

Não. Depende de **o que a variável é** na história:

- **Gravidade vem antes** e influencia a escolha do tratamento: separe. É uma [confusão](/conceitos/variavel-de-confusao).
- **A variável é consequência** do tratamento (a pressão arterial **depois** do remédio que baixa a pressão): **não** separe. Você estaria descontando justamente o efeito.

Os números são idênticos nos dois casos. Quem decide é o conhecimento do assunto, e não a tabela.

> [!atencao] Sempre dá para procurar mais um grupo
>
> Depois de separar por idade, alguém separa por cidade, e tudo muda de novo. Escolha as divisões **antes** de olhar o resultado, pela história da causa.

> [!sim] Outro caso famoso
>
> Em 1973, Berkeley admitiu 44% dos homens e 35% das mulheres na pós-graduação. Departamento por departamento, as mulheres iam igual ou um pouco melhor: elas se candidatavam mais aos cursos **concorridos**.

> [!nao] Em retas também
>
> O mesmo vale para correlações, como na figura: dentro de cada grupo sobe, no conjunto desce. Uma reta única por cima de grupos misturados pode apontar para o lado errado.

## Treine

**1.** Escola A supera B entre alunos ricos e entre pobres, e perde na média geral. O que deve estar acontecendo?

> [!resposta] Ver a resposta
>
> A tem muito mais alunos pobres, que em média tiram notas menores.
>
> Exemplo: A tem notas 9 e 6, com 10% de ricos: $0{,}1 \cdot 9 + 0{,}9 \cdot 6 = 6{,}3$.
>
> B tem 8 e 5, com 90% de ricos: $0{,}9 \cdot 8 + 0{,}1 \cdot 5 = 7{,}7$.

**2.** Se os dois grupos tivessem a mesma proporção de casos graves, o paradoxo seria possível?

> [!resposta] Ver a resposta
>
> Não: com os mesmos pesos, quem ganha em cada parte ganha no total.

**3.** João: 8 de 10 de perto e 27 de 90 de longe. Pedro: 63 de 90 e 2 de 10. Quem ganha em cada um?

> [!resposta] Ver a resposta
>
> De perto: $\frac{8}{10} = 80\%$ contra $\frac{63}{90} = 70\%$. João.
>
> De longe: $\frac{27}{90} = 30\%$ contra $\frac{2}{10} = 20\%$. João.
>
> No total: $\frac{35}{100} = 35\%$ contra $\frac{65}{100} = 65\%$. **Pedro.**
