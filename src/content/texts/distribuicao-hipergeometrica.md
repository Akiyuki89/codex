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

## De onde vêm a fórmula e a média

```conta
Casos favoráveis sobre possíveis
\binom{N}{n} | todos os punhados de $n$ entre $N$ objetos
\binom{K}{k} | escolha $k$ dos $K$ bons
\binom{N-K}{n-k} | o resto do punhado vem dos $N - K$ ruins
\frac{\binom{K}{k}\binom{N-K}{n-k}}{\binom{N}{n}} | para cada escolha dos bons, uma dos ruins: multiplique e divida
```

```conta
A média, com uma variável 0 ou 1 por retirada
X = I_1 + I_2 + \cdots + I_n | $I_j$ vale 1 se a retirada $j$ foi boa
E(I_j) = \frac{K}{N} | sem ver as outras, a retirada $j$ é um objeto qualquer
E(X) = n \cdot \frac{K}{N} | médias se somam mesmo sem independência
E(X) = 5 \cdot \frac{4}{20} = 1 | no lote do exemplo: 1 peça ruim em 5, em média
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

```conta
Conferir tirando uma por vez
\frac{16}{20} \cdot \frac{15}{19} \cdot \frac{14}{18} \cdot \frac{13}{17} \cdot \frac{12}{16} | a cada boa que sai, sobra uma boa a menos
= \frac{524\,160}{1\,860\,480} \approx 0,282 | o mesmo resultado das combinações
```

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

```conta
No lote: 5 peças, com e sem devolver
5 \cdot 0,2 \cdot 0,8 = 0,8 | devolvendo: a variância da binomial
\frac{20 - 5}{20 - 1} = \frac{15}{19} \approx 0,789 | a correção
0,8 \cdot 0,789 \approx 0,632 | sem devolver: menor, pois cada peça vista reduz a dúvida
```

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

```conta
Isolar o $N$
\frac{12}{60} = \frac{100}{N} | a fração marcada na amostra imita a do lago
12 \cdot N = 60 \cdot 100 | multiplique cruzado
N = \frac{6\,000}{12} = 500 | divida por 12
```

É a **captura e recaptura**, usada para contar animais e até para estimar erros que ninguém achou em um texto lido por dois revisores.

> [!atencao] Confira os limites
>
> Não dá para tirar mais bons do que existem ($k \le K$) nem mais ruins do que existem ($n - k \le N - K$). Com 18 boas em 20, tirando 5, saem **no mínimo** 3 boas.

## Treine

**1.** 5 cartas de um baralho: chance de exatamente 2 ases?

> [!resposta] Ver a resposta
>
> Ases: $\binom{4}{2} = 6$. Outras 3 cartas: $\binom{48}{3} = 17\,296$.
>
> Mãos possíveis: $\binom{52}{5} = 2\,598\,960$.
>
> $$
> \frac{6 \cdot 17\,296}{2\,598\,960} = \frac{103\,776}{2\,598\,960} \approx 4{,}0\%
> $$

**2.** Em 10 alunos, 6 são meninas. Um trio ao acaso tem quantas meninas em média?

> [!resposta] Ver a resposta
>
> A média é $n \cdot \frac{K}{N}$:
>
> $$
> 3 \cdot \frac{6}{10} = 1{,}8
> $$

**3.** Dois revisores acharam 20 e 25 erros, sendo 10 em comum. Quantos erros existem?

> [!resposta] Ver a resposta
>
> O primeiro “marcou” 20 erros. Dos 25 do segundo, 10 tinham marca.
>
> $$
> \frac{10}{25} = \frac{20}{N} \quad\Rightarrow\quad N = \frac{20 \cdot 25}{10} = 50
> $$
