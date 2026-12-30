> [!definicao]
>
> De $N$ objetos, $K$ são “bons”. Tiram-se $n$ **sem devolver**. O número de bons $X$ tem distribuição **hipergeométrica**:

$$
P(X = k) = \frac{\binom{K}{k}\binom{N-K}{n-k}}{\binom{N}{n}}
$$

$$
E(X) = n\frac{K}{N}
$$

> [!analogia] A mão de cartas
>
> Você recebe 5 cartas. Cada ás que chega na sua mão **sai do baralho**: o próximo ás fica mais difícil. Na binomial, o baralho seria refeito a cada carta. Aqui, o que já saiu, saiu.

```figura
titulo: Bons em um punhado
plano: -0.9 10.9 -0.03 0.62
altura: 260
eixos: x
marcas: 1 0
controle: g 1 19 8 1
controle: n 1 10 5 1
leitura: 20 peças, {g} boas, tirando {n}: em média {n*g/20} boas
retangulos verde: (sinal(g-x+0.5)+1)/2*(sinal(20-g-n+x+0.5)+1)/2*(fat(g)/(fat(x)*fat(abs(g-x))))*(fat(20-g)/(fat(n-x)*fat(abs(20-g-n+x))))/(fat(20)/(fat(n)*fat(20-n))) -0.5 n+0.5 n+1 0.5
segmento ambar: n*g/20 0 n*g/20 0.55
```

## Passo a passo

**Um lote de 20 peças tem 4 com defeito. O fiscal testa 5. Chance de não achar nenhuma?**

### 1. Das 4 ruins, nenhuma

$\binom{4}{0} = 1$

### 2. Das 16 boas, cinco

$\binom{16}{5} = 4368$

### 3. Total

$\binom{20}{5} = 15\,504$

### 4. Divida

$\approx 28{,}2\%$

O lote tem 20% de defeito e passa em mais de um quarto das inspeções. Cinco é pouco.

## Comparar com a binomial

Se devolvesse cada peça: $0{,}8^5 \approx 32{,}8\%$. Diferente de 28,2%, porque 5 em 20 é uma amostra grande.

**Agora com 20 mil peças e 4 mil ruins:** a hipergeométrica dá 32,77%, e a binomial, 32,77%. Tirar 5 de 20 mil quase não muda o lote.

> [!sim] Regra prática
>
> Se a amostra é menos de **5%** da população, use a [binomial](/conceitos/distribuicao-binomial), que é mais simples.

## A variância encolhe

$$
\text{Var}(X) = n\,\frac{K}{N}\left(1 - \frac{K}{N}\right) \cdot \frac{N - n}{N - 1}
$$

A última fração é a **correção de população finita**. Se $n = N$, ela é zero: quem olhou tudo não tem mais dúvida nenhuma.

## Contar peixes sem esvaziar o lago

### 1. Pesque, marque e solte

100 peixes marcados

### 2. Dias depois, pesque de novo

60 peixes, 12 com marca

### 3. A proporção deve ser parecida

$\frac{12}{60} = \frac{100}{N}$

### 4. Estime

$N \approx 500$ peixes

É a **captura e recaptura**, usada para contar animais e até para estimar erros que ninguém achou em um texto lido por dois revisores.

> [!atencao] Confira os limites
>
> Não dá para tirar mais bons do que existem ($k \le K$) nem mais ruins do que existem ($n - k \le N - K$). Com 18 boas em 20, tirando 5, saem **no mínimo** 3 boas.

## Treine

**1.** 5 cartas de um baralho: chance de exatamente 2 ases?

> [!resposta] Ver a resposta
>
> $\frac{\binom{4}{2}\binom{48}{3}}{\binom{52}{5}} \approx 4{,}0\%$.

**2.** Em 10 alunos, 6 são meninas. Um trio ao acaso tem quantas meninas em média?

> [!resposta] Ver a resposta
>
> $3 \cdot 0{,}6 = 1{,}8$.

**3.** Dois revisores acharam 20 e 25 erros, sendo 10 em comum. Quantos erros existem?

> [!resposta] Ver a resposta
>
> $\frac{20 \cdot 25}{10} = 50$.
