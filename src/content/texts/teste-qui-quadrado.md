> [!definicao]
>
> O **teste qui-quadrado** mede a distância entre contagens observadas $O$ e esperadas $E$:

$$
\chi^2 = \sum\frac{(O - E)^2}{E}
$$

> [!analogia] O dado do cunhado
>
> Você desconfia do dado dele. Joga 60 vezes: cada face deveria sair 10. Saíram 8, 9, 11, 7, 10 e **15** seis. Um pouco de diferença sempre tem. O qui-quadrado soma as surpresas de todas as faces e diz: tudo isso junto ainda é normal, ou o cunhado tem o que explicar?

```figura
titulo: Observado contra esperado
plano: 0.2 7 -2.2 30
altura: 270
eixos: x
marcas: 1 0
controle: s 10 25 15 1
leitura: {s} vezes o 6: qui-quadrado {(s-10)^2/10+1.5}. O limite de 5% é 11,07
retangulo verde: 0.7 0 0.6 9
retangulo verde: 1.7 0 0.6 8
retangulo verde: 2.7 0 0.6 11
retangulo verde: 3.7 0 0.6 7
retangulo verde: 4.7 0 0.6 10
retangulo ambar: 5.7 0 0.6 s
tracejado lilas: 0.4 10 6.8 10
```

(Na figura, só o 6 muda, para você sentir o peso de uma única célula.)

## Passo a passo: aderência

**Faces 1 a 6: 8, 9, 11, 7, 10, 15, em 60 lançamentos.**

### 1. Esperado

$\frac{60}{6} = 10$ em cada

### 2. Diferenças ao quadrado

$4, 1, 1, 9, 0, 25$

### 3. Divida por 10 e some

$\chi^2 = \frac{40}{10} = 4$

### 4. Graus de liberdade

$6 - 1 = 5$

### 5. Compare

limite $11{,}07$: o dado está normal. O cunhado é só sortudo

```conta
Face por face
\frac{(8 - 10)^2}{10} = 0,4 \qquad \frac{(9 - 10)^2}{10} = 0,1 | faces 1 e 2
\frac{(11 - 10)^2}{10} = 0,1 \qquad \frac{(7 - 10)^2}{10} = 0,9 | faces 3 e 4
\frac{(10 - 10)^2}{10} = 0 \qquad \frac{(15 - 10)^2}{10} = 2,5 | faces 5 e 6: o seis pesa mais que todas juntas
0,4 + 0,1 + 0,1 + 0,9 + 0 + 2,5 = 4 | o qui-quadrado
6 - 1 = 5 | os graus: com o total fixo em 60, cinco faces decidem a sexta
```

## Passo a passo: independência

**Bebida preferida e idade:**

| | Café | Suco | Total |
| --- | --- | --- | --- |
| jovens | 30 | 50 | 80 |
| adultos | 70 | 50 | 120 |
| total | 100 | 100 | 200 |

### 1. Esperado se não houvesse relação

$\frac{\text{linha} \cdot \text{coluna}}{\text{total}}$: jovens 40 e 40, adultos 60 e 60

### 2. Cada parcela

$\frac{100}{40}, \frac{100}{40}, \frac{100}{60}, \frac{100}{60}$

### 3. Some

$2{,}5 + 2{,}5 + 1{,}67 + 1{,}67 \approx 8{,}33$

### 4. Graus

$(2 - 1)(2 - 1) = 1$: limite $3{,}84$

### 5. Conclua

$8{,}33 > 3{,}84$: há relação

```conta
Os esperados
\frac{80 \cdot 100}{200} = 40 | jovens no café, e também no suco
\frac{120 \cdot 100}{200} = 60 | adultos no café, e também no suco
```

```conta
Célula a célula
\frac{(30 - 40)^2}{40} = \frac{100}{40} = 2,5 | jovens, café: 10 a menos
\frac{(50 - 40)^2}{40} = \frac{100}{40} = 2,5 | jovens, suco: 10 a mais
\frac{(70 - 60)^2}{60} = \frac{100}{60} \approx 1,67 | adultos, café
\frac{(50 - 60)^2}{60} = \frac{100}{60} \approx 1,67 | adultos, suco
\chi^2 = 2,5 + 2,5 + 1,67 + 1,67 \approx 8,33 | a soma das quatro
```

## Por que dividir pelo esperado

Errar por 10 quando se esperam 1000 não é nada. Errar por 10 quando se esperam 5 é um escândalo. A contagem tem desvio perto de $\sqrt{E}$ ([Poisson](/conceitos/distribuicao-de-poisson)), e então cada parcela é quase um $z^2$. A soma segue a [distribuição qui-quadrado](/conceitos/distribuicao-qui-quadrado).

```conta
Com duas categorias, é exatamente $z^2$
D = O_1 - np \qquad O_2 - nq = -D | se uma sobra, a outra falta; $q = 1 - p$
\chi^2 = \frac{D^2}{np} + \frac{D^2}{nq} | o quadrado apaga o sinal
= D^2 \cdot \frac{q + p}{npq} = \frac{D^2}{npq} | some as frações; $p + q = 1$
= \left(\frac{O_1 - np}{\sqrt{npq}}\right)^2 = z^2 | distância até a média sobre o desvio da binomial
```

## Regras de uso

- **Contagens de verdade.** 30% e 50% não servem: 30 de 100 é diferente de 3 de 10.
- **Esperado de pelo menos 5** em cada célula. Se não, junte categorias ou use o teste exato de Fisher.
- **Cada pessoa em uma célula só.** “Marque todas as opções” não vale.

> [!atencao] Ele não diz onde nem quanto
>
> Olhe as células com maior $\frac{(O-E)}{\sqrt{E}}$: acima de 2, são as culpadas. Para o tamanho, use o $V$ de Cramér: $\sqrt{\frac{\chi^2}{n(k-1)}}$, com $k$ sendo o menor entre linhas e colunas. No exemplo, $\sqrt{\frac{8{,}33}{200}} \approx 0{,}20$: relação fraca a média.

> [!sim] Também testa distribuições
>
> Seus dados são mesmo [Poisson](/conceitos/distribuicao-de-poisson)? Calcule os esperados pela fórmula, compare com as contagens e tire um grau de liberdade a mais por parâmetro estimado.

## Treine

**1.** Moeda: 60 caras e 40 coroas. Qui-quadrado?

> [!resposta] Ver a resposta
>
> Esperados: 50 e 50.
>
> $$
> \frac{(60 - 50)^2}{50} + \frac{(40 - 50)^2}{50} = 2 + 2 = 4
> $$
>
> Passa de 3,84 (é o $z = 2$ ao quadrado).

**2.** Tabela com 3 linhas e 4 colunas. Graus?

> [!resposta] Ver a resposta
>
> $$
> (3 - 1)(4 - 1) = 2 \cdot 3 = 6
> $$

**3.** Linha com total 30, coluna com total 40, geral 120. Esperado?

> [!resposta] Ver a resposta
>
> $$
> \frac{30 \cdot 40}{120} = \frac{1\,200}{120} = 10
> $$
