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

Bem longe dos 5% que as pessoas imaginam. Quanto mais improvável a ideia era antes, mais desconfie de um $p = 0{,}04$. É [Bayes](/conceitos/teorema-de-bayes), outra vez.

## O 0,05 não é mágico

Ronald Fisher sugeriu 1 em 20 como **conveniente**, nos anos 1920. Não existe diferença real entre 0,049 e 0,051. Escreva o valor exato, e deixe o leitor pensar. A física de partículas exige 5 desvios: $p$ de uns 3 em 10 milhões.

> [!nao] Sob acaso puro, p é uniforme
>
> Se não há efeito nenhum, todos os valores de p são igualmente prováveis. Faça 20 testes de nada, e 1 dará “significativo”, em média. É o problema das [comparações múltiplas](/conceitos/comparacoes-multiplas).

## Treine

**1.** $z = 2{,}2$. O valor-p, dos dois lados?

> [!resposta] Ver a resposta
>
> $2 \cdot 1{,}39\% \approx 2{,}8\%$.

**2.** $p = 0{,}4$. O remédio não funciona?

> [!resposta] Ver a resposta
>
> Não se sabe: os dados combinam com “não funciona”, e talvez também com “funciona”.

**3.** O estudo A tem $p = 0{,}001$, e o B, $p = 0{,}04$. O efeito de A é maior?

> [!resposta] Ver a resposta
>
> Não necessariamente: A pode só ter mais dados.
