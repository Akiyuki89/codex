> [!definicao]
>
> Em um **experimento controlado e sorteado**, o acaso decide quem recebe o tratamento e quem fica no **grupo de controle**. O efeito médio é a diferença:

$$
\text{efeito} = \bar{y}_{\text{tratamento}} - \bar{y}_{\text{controle}}
$$

> [!analogia] Dois vasos iguais
>
> Você põe adubo no vaso da varanda e não põe no da sala. O da varanda cresceu mais. Foi o adubo ou o **sol**? Não há como saber. Ponha os dois na varanda, com a mesma terra e a mesma água, e jogue uma moeda para decidir qual leva adubo. Agora, se um cresce mais, só sobrou uma explicação.

```figura
titulo: O sorteio reparte tudo por igual
plano: 0 10 0 7
altura: 280
eixos: nenhum
passo: As pessoas são diferentes: jovens (verde) e mais velhas (lilás).
ponto verde: 4.67 3.37
ponto verde: 1.82 5.83
ponto verde: 0.66 4.01
ponto verde: 8.51 1.90
ponto verde: 5.48 4.58
ponto verde: 6.79 3.76
ponto verde: 6.98 2.29
ponto verde: 2.69 2.05
ponto verde: 5.06 6.12
ponto verde: 5.80 5.37
ponto verde: 3.98 5.23
ponto verde: 1.49 2.96
ponto verde: 4.31 1.94
ponto verde: 3.07 5.55
ponto verde: 3.93 3.96
ponto verde: 5.85 2.11
ponto lilas: 0.75 1.92
ponto lilas: 5.96 6.29
ponto lilas: 2.96 6.47
ponto lilas: 9.38 2.11
ponto lilas: 6.81 6.25
ponto lilas: 2.68 4.56
ponto lilas: 5.74 3.76
ponto lilas: 4.14 6.43
ponto lilas: 7.63 3.14
ponto lilas: 1.38 4.65
ponto lilas: 0.82 5.40
ponto lilas: 7.71 3.99
ponto lilas: 1.04 6.38
ponto lilas: 9.28 4.53
ponto lilas: 2.44 3.44
ponto lilas: 6.90 5.36
passo: Se cada uma escolhe, os grupos já nascem diferentes.
ponto verde: 4.02 3.97
ponto verde: 0.90 1.74
ponto verde: 2.62 2.37
ponto verde: 3.62 2.61
ponto verde: 2.33 4.30
ponto verde: 2.43 6.23
ponto verde: 0.62 6.47
ponto verde: 4.14 1.83
ponto verde: 1.70 5.12
ponto verde: 3.30 3.77
ponto verde: 0.71 4.51
ponto verde: 3.42 4.62
ponto verde: 0.76 3.27
ponto lilas: 0.60 5.38
ponto lilas: 4.45 5.66
ponto lilas: 1.27 2.61
ponto verde: 5.94 2.10
ponto verde: 9.25 6.38
ponto verde: 6.99 5.21
ponto lilas: 7.37 4.11
ponto lilas: 6.44 2.78
ponto lilas: 7.57 2.49
ponto lilas: 7.26 6.22
ponto lilas: 8.70 1.79
ponto lilas: 9.40 5.43
ponto lilas: 6.61 3.81
ponto lilas: 6.25 5.06
ponto lilas: 8.00 3.19
ponto lilas: 8.55 5.92
ponto lilas: 8.43 2.56
ponto lilas: 5.58 4.26
ponto lilas: 5.54 6.10
segmento neutro: 5 0.2 5 6.8
texto ambar: 2.5 0.6 | quis o remédio
texto neutro: 7.5 0.6 | não quis
passo: Com sorteio, os dois lados ficam parecidos.
ponto verde: 0.67 2.25
ponto verde: 3.80 6.48
ponto verde: 3.10 3.48
ponto verde: 4.05 4.03
ponto verde: 1.04 4.95
ponto verde: 1.94 2.85
ponto verde: 0.58 3.89
ponto verde: 3.96 4.89
ponto lilas: 2.31 4.90
ponto lilas: 2.90 4.23
ponto lilas: 4.22 1.63
ponto lilas: 3.18 1.98
ponto lilas: 2.67 6.01
ponto lilas: 4.38 2.43
ponto lilas: 0.73 5.77
ponto lilas: 1.02 2.99
ponto verde: 5.64 3.53
ponto verde: 8.62 3.77
ponto verde: 9.36 1.71
ponto verde: 6.19 2.22
ponto verde: 7.80 2.50
ponto verde: 7.82 5.72
ponto verde: 8.66 6.11
ponto verde: 9.34 3.48
ponto lilas: 6.64 3.91
ponto lilas: 6.22 5.74
ponto lilas: 6.21 4.68
ponto lilas: 5.62 5.21
ponto lilas: 6.96 4.81
ponto lilas: 5.64 6.37
ponto lilas: 8.78 4.90
ponto lilas: 7.31 1.83
segmento neutro: 5 0.2 5 6.8
texto ambar: 2.5 0.6 | remédio
texto neutro: 7.5 0.6 | controle
```

## As quatro peças

**1. Controle.** Sem ele, não se sabe o que teria acontecido de qualquer jeito. Gripe passa sozinha, e quem está no pior dia tende a [melhorar](/conceitos/regressao-a-media).

**2. Sorteio.** Iguala idade, renda, genética, esperança, **e tudo o que você nem imaginou**. Nenhum ajuste matemático faz isso.

**3. Cegueira.** Quem toma um comprimido de farinha também melhora: é o efeito **placebo**. O controle recebe um placebo idêntico, e ninguém sabe qual é qual. No **duplo-cego**, nem o médico que avalia.

**4. Repetição.** Com 4 pessoas, o sorteio pode pôr os dois mais fortes do mesmo lado. Com 400, não.

## Passo a passo

### 1. Pergunta e medida principal, por escrito

“a dor, de 0 a 10, depois de 4 semanas”

### 2. Quantas pessoas

pelo [poder](/conceitos/poder-de-um-teste): para $d = 0{,}4$, 100 por grupo

### 3. Sorteie

lista de computador, e não “um sim, um não”

### 4. Trate os grupos igual em todo o resto

mesmas consultas, mesmas perguntas

### 5. Compare

dor de 4,1 contra 5,0: efeito $-0{,}9$, com IC de $-1{,}5$ a $-0{,}3$

```conta
Por que a diferença mede o efeito
\bar{y}_T = \text{base} + \text{tempo} + \text{placebo} + \text{efeito} | o que move o grupo do tratamento
\bar{y}_C = \text{base} + \text{tempo} + \text{placebo} | o controle tem tudo, menos o remédio
\bar{y}_T - \bar{y}_C = \text{efeito} | o que é comum cancela; o sorteio garante que a base é a mesma, em média
```

```conta
A conta da dor, com 100 por grupo
4,1 - 5,0 = -0,9 | a diferença das médias
2,2 \cdot \sqrt{\frac{2}{100}} \approx 0,31 | o erro padrão, se o desvio da dor é 2,2
1,96 \cdot 0,31 \approx 0,6 | a margem
-0,9 \pm 0,6 \to -1,5 \text{ a } -0,3 | o zero está fora: há efeito
```

## Analise como sorteou

20 pessoas do grupo do remédio desistiram. Tirá-las parece justo, mas talvez tenham saído **porque passaram mal**. A regra é a **intenção de tratar**: cada um é contado no grupo em que foi sorteado.

```conta
O que muda ao jogar fora quem desistiu
\frac{60}{80} = 75\% | melhoraram, entre os 80 que ficaram no remédio
\frac{60 + 4}{100} = 64\% | contando os 20 que saíram, dos quais 4 melhoraram
60\% | melhora no controle, com 100 pessoas
75 - 60 = 15 \qquad 64 - 60 = 4 | pontos de efeito: o primeiro era quase todo ilusão
```

> [!atencao] “Aleatório” precisa ser aleatório
>
> Os primeiros a chegar no tratamento e os últimos no controle? Quem chega cedo é diferente. Dia par e dia ímpar? Quem marca a consulta escolhe o dia. Use sorteio de verdade.

## Quando não dá

Não se sorteia quem vai fumar por 30 anos, nem que país terá uma guerra. As saídas:

- **Comparar vizinhos:** cidades iguais, em que só uma mudou a lei.
- **Antes e depois, com controle:** quanto cada grupo **mudou** (diferença em diferenças).
- **Linha de corte:** quem tirou 59 e quem tirou 60 são quase iguais, mas só um ganhou a bolsa.

```conta
Diferença em diferenças
58 - 50 = 8 | a cidade que mudou a lei: quanto melhorou
55 - 52 = 3 | a vizinha, que não mudou nada
8 - 3 = 5 | o que sobra para a lei, se as duas iam no mesmo ritmo
```

São boas, e nenhuma é tão forte quanto o sorteio.

> [!nao] O que ele não garante
>
> Funcionou em 200 universitários de 20 anos. E em idosos? O experimento garante a conclusão **para quem participou** (validade interna). Levar para outros é mais um passo.

> [!sim] O primeiro
>
> Em 1747, James Lind deu seis tratamentos diferentes a doze marinheiros com escorbuto. Os dois das laranjas e limões melhoraram em seis dias.

## Treine

**1.** Todos os alunos da escola nova tiram notas melhores. Prova que ela é boa?

> [!resposta] Ver a resposta
>
> Não: os pais que escolhem podem ser diferentes. Uma **vaga sorteada** permitiria comparar.

**2.** Por que dar placebo, em vez de nada?

> [!resposta] Ver a resposta
>
> Para igualar a expectativa de melhorar.

**3.** Tratamento 72, controle 68, erro padrão da diferença 1,5. Efeito e intervalo?

> [!resposta] Ver a resposta
>
> Efeito: $72 - 68 = 4$.
>
> Margem: $1{,}96 \cdot 1{,}5 = 2{,}94$.
>
> $4 - 2{,}94 = 1{,}06$ e $4 + 2{,}94 = 6{,}94$.
>
> **4, de 1,1 a 6,9.**
