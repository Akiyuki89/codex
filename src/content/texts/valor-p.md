> [!definicao]
>
> O **valor-p** é a probabilidade, **supondo $H_0$ verdadeira**, de obter um resultado tão extremo quanto o observado, ou mais.

> [!analogia] O amigo que adivinha moedas
>
> Ele diz que tem poderes e acerta 9 de 10 lançamentos. Você pensa: “e se ele estiver só chutando? Que chance teria de acertar 9 ou mais?”. Cerca de 1%. **Esse** é o valor-p. Ou você viu uma coisa rara, ou ele não estava só chutando. (Talvez a moeda seja viciada. O p não diz **por quê**.)

```figura
titulo: O valor-p é a área das pontas
plano: -4.2 4.2 -0.045 0.44
altura: 260
eixos: x
marcas: 1 0
controle: z 0 4 1.5 0.1
leitura: z = {z}: valor-p de {200*(1-normal(z))}%
area ambar: 0.3989*exp(-x^2/2) z 4.2
area ambar: 0.3989*exp(-x^2/2) -4.2 0-z
curva neutro: 0.3989*exp(-x^2/2)
```

## Passo a passo

**9 acertos em 10. O amigo está só chutando?**

### 1. Suponha que sim

$p = 0{,}5$

### 2. O que é tão extremo ou mais?

9 ou 10 acertos

### 3. Calcule pela [binomial](/conceitos/distribuicao-binomial)

$\frac{10 + 1}{1024} \approx 1{,}07\%$

### 4. Dos dois lados

errar 9 também seria estranho: $2{,}15\%$

```conta
De onde vêm o 10 e o 1
\binom{10}{9} = 10 | maneiras de errar exatamente uma
\binom{10}{10} = 1 | acertar todas
2^{10} = 1\,024 | todas as sequências, igualmente prováveis no chute
P(X \ge 9) = \frac{11}{1\,024} \approx 0,0107 | 1,07%
2 \cdot 0,0107 \approx 0,0215 | com o lado oposto: 0 ou 1 acerto
```

## De z para p

| $z$ | Valor-p (dois lados) |
| --- | --- |
| 1,0 | 0,317 |
| 1,645 | 0,10 |
| 1,96 | 0,05 |
| 2,576 | 0,01 |
| 3,29 | 0,001 |

## O que ele não é

> [!atencao] Não é a chance de H₀ ser verdade
>
> “$p = 0{,}03$, então há 3% de chance de ser acaso.” **Errado.** O p supõe que é acaso. Ele é $P(\text{dados} \mid H_0)$, e não $P(H_0 \mid \text{dados})$. Trocar os dois é a mesma falha de confundir “quem é padre é homem” com “quem é homem é padre”.

- **Não é** a chance de o resultado se repetir.
- **Não mede** o tamanho do efeito.
- $p > 0{,}05$ **não prova** que não há nada.

## Quanto vale um p de 0,05?

Imagine 1000 ideias testadas, das quais 100 funcionam de verdade. Com $\alpha = 5\%$ e [poder](/conceitos/poder-de-um-teste) de 80%:

### 1. Das 100 boas

$80$ dão significativo

### 2. Das 900 ruins

$5\%$ dão significativo, por acaso: $45$

### 3. Entre as 125 “descobertas”

$\frac{45}{125} = 36\%$ são **falsas**

```conta
E se a ideia já era improvável: 1 boa em cada 100
1\,000 \cdot 0,01 = 10 \to 10 \cdot 0,8 = 8 | boas que dão significativo
990 \cdot 0,05 = 49,5 | ruins que dão significativo
\frac{49,5}{49,5 + 8} = \frac{49,5}{57,5} \approx 0,86 | 86% das “descobertas” são falsas
```

Bem longe dos 5% que as pessoas imaginam. Quanto mais improvável a ideia era antes, mais desconfie de um $p = 0{,}04$. É [Bayes](/conceitos/teorema-de-bayes), outra vez.

## O 0,05 não é mágico

Ronald Fisher sugeriu 1 em 20 como **conveniente**, nos anos 1920. Não existe diferença real entre 0,049 e 0,051. Escreva o valor exato, e deixe o leitor pensar. A física de partículas exige 5 desvios: $p$ de uns 3 em 10 milhões.

> [!nao] Sob acaso puro, p é uniforme
>
> Se não há efeito nenhum, todos os valores de p são igualmente prováveis. Faça 20 testes de nada, e 1 dará “significativo”, em média. É o problema das [comparações múltiplas](/conceitos/comparacoes-multiplas).

```conta
Por que p é uniforme quando não há efeito
p = P(\text{algo tão extremo ou mais}) | a fração do acaso que é mais estranha que os dados
P(p \le 0,05) = 0,05 | os 5% mais estranhos aparecem 5% das vezes
P(p \le u) = u | vale para qualquer $u$: é a distribuição uniforme
20 \cdot 0,05 = 1 | alarmes falsos esperados em 20 testes
```

## Treine

**1.** $z = 2{,}2$. O valor-p, dos dois lados?

> [!resposta] Ver a resposta
>
> $1 - \Phi(2{,}2) = 1 - 0{,}9861 = 0{,}0139$.
>
> $$
> 2 \cdot 0{,}0139 \approx 0{,}028 = 2{,}8\%
> $$

**2.** $p = 0{,}4$. O remédio não funciona?

> [!resposta] Ver a resposta
>
> Não se sabe: os dados combinam com “não funciona”, e talvez também com “funciona”.

**3.** O estudo A tem $p = 0{,}001$, e o B, $p = 0{,}04$. O efeito de A é maior?

> [!resposta] Ver a resposta
>
> Não necessariamente: A pode só ter mais dados.
>
> A: efeito 1, desvio 10, $n = 1\,100$: $z = \frac{1}{10/33{,}2} \approx 3{,}3$.
>
> B: efeito 5, desvio 10, $n = 17$: $z = \frac{5}{10/4{,}12} \approx 2{,}06$.
>
> O efeito de B é 5 vezes maior.
