> [!definicao]
>
> Uma **árvore de decisão** tem **perguntas** nos vértices internos, **respostas** nas arestas e **conclusões** nas folhas. Se cada pergunta tem $r$ respostas e há $N$ conclusões possíveis, são necessárias ao menos $\lceil \log_r N \rceil$ perguntas no pior caso.

> [!analogia] Cara a Cara
>
> Naquele jogo com 24 rostos, perguntar “é a Maria?” é um chute: quase sempre “não”, e sobram 23. Perguntar “usa óculos?” corta a turma ao meio. Boa pergunta é a que **divide igualmente** o que resta. Não importa a resposta: você ganha.

```figura
titulo: Três moedas, uma falsa e mais leve
plano: 0.45 7.55 1.25 4.95
altura: igual
eixos: nenhum
segmento neutro: 3.43 3.76 1.77 2.44
segmento neutro: 4 3.48 4 2.72
segmento neutro: 4.57 3.76 6.23 2.44
disco ambar: 4 4.2 0.72 | 1 × 2
disco verde: 1.2 2 0.72 | é a 1
disco verde: 4 2 0.72 | é a 3
disco verde: 6.8 2 0.72 | é a 2
texto neutro: 1.5 3.4 | 1 sobe
texto neutro: 4.6 3 | igual
texto neutro: 6.5 3.4 | 2 sobe
```

**Uma** pesagem resolve: compare 1 com 2. Subiu? É a leve. Equilibrou? É a que ficou fora.

## O limite

Com $k$ perguntas de sim ou não, a árvore tem no máximo $2^k$ folhas. Se há $N$ respostas possíveis, cada uma precisa da sua folha:

$$
2^k \ge N \quad\Rightarrow\quad k \ge \log_2 N
$$

É a [casa dos pombos](/conceitos/principio-da-casa-dos-pombos): folhas de menos, duas respostas na mesma folha, e você não sabe qual é.

- Número de 1 a 100: $2^6 = 64 < 100 \le 128 = 2^7$. **7** perguntas.
- Uma carta de 52: $2^5 = 32 < 52 \le 64 = 2^6$. **6**.

```conta
E 7 bastam mesmo, para 100 números
100 \to 50 \to 25 | “é maior que 50?”, e assim por diante
25 \to 13 \to 7 | no corte ímpar, conte o pedaço maior
7 \to 4 \to 2 \to 1 | mais três
2 + 2 + 3 = 7 | o limite foi alcançado: **7** é o melhor possível
```

## A balança de dois pratos

Ela dá **três** respostas: esquerda, direita, igual. Em $k$ pesagens, $3^k$ folhas.

**9 moedas, uma mais leve.** $3^2 = 9$: ao menos 2 pesagens. E bastam: pese 3 contra 3; o trio leve aparece; nele, pese 1 contra 1.

```conta
As duas pesagens
9 = 3 + 3 + 3 | três trios: dois na balança, um fora
\text{desceu, subiu ou igual} | cada resultado aponta **um** trio: o que subiu, ou o de fora
3 = 1 + 1 + 1 | no trio leve, repita com uma moeda de cada lado
9 \to 3 \to 1 | cada pesagem divide por **3**
27 \to 9 \to 3 \to 1 | com 27, três pesagens
```

**27 moedas:** 3 pesagens. **81:** 4.

**12 moedas, uma falsa, e não se sabe se é mais leve ou mais pesada.** São $12 \cdot 2 = 24$ respostas possíveis, e $3^3 = 27$. O limite deixa **3**. E dá, com muita engenhosidade.

> [!atencao] O limite diz “ao menos”
>
> $k \ge \log_r N$ não garante que **exista** um jeito com $k$. Com 4 moedas e uma falsa (leve ou pesada), $8 \le 9$ deixaria 2 pesagens. Mas **não dá** com 2: nenhuma primeira pesagem divide bem.

```conta
Por que 4 moedas não saem em 2 pesagens
4 \cdot 2 = 8 | as respostas: qual moeda, e se é leve ou pesada
3 | o máximo que a 2ª pesagem separa
\text{1 contra 1}: \; 2, \; 2, \; 4 | se equilibrar, sobram 4 casos (as duas de fora): $4 > 3$
\text{2 contra 2}: \; 4, \; 4, \; 0 | nunca equilibra, e sobram 4 casos: $4 > 3$
\text{não há outra} | qualquer 1ª pesagem deixa um grupo grande demais
```

## Pôr em ordem

Para ordenar $n$ coisas só com comparações do tipo “qual é maior?”, há $n!$ ordens possíveis. Então são ao menos

$$
\log_2(n!) \approx n \log_2 n - 1{,}44\,n
$$

comparações. Nenhum método de comparar, inventado ou por inventar, fica abaixo dessa ordem.

```conta
Com 3 e com 5 coisas
3! = 6, \quad 2^2 = 4 < 6 \le 8 = 2^3 | com 3: ao menos **3** comparações
5! = 120 | com 5: as ordens possíveis
2^6 = 64 < 120 | 6 comparações têm folhas de menos
120 \le 128 = 2^7 | ao menos **7**, e existe um jeito com 7
```

> [!sim] Pergunta ruim, pergunta boa
>
> A informação de uma pergunta é medida pela [entropia](/conceitos/entropia-e-surpresa) das respostas. Meio a meio dá 1 bit inteiro. “É a Maria?” em 24 rostos dá só 0,25.

```conta
De onde vem o 0,25
\frac{1}{24} \cdot \log_2 24 \approx \frac{4{,}585}{24} \approx 0{,}191 | o “sim”: raro e muito informativo
\frac{23}{24} \cdot \log_2 \frac{24}{23} \approx 0{,}958 \cdot 0{,}0614 | o “não”: comum e quase sem novidade
\approx 0{,}059 | o valor dele
0{,}191 + 0{,}059 = 0{,}25 | a média: um **quarto** de bit
```

> [!nao] Quando as chances são diferentes
>
> Se algumas respostas são muito mais prováveis, a melhor árvore em **média** é a de [Huffman](/conceitos/codigo-de-huffman): pergunte primeiro o que é mais provável.

## Treine

**1.** Quantas perguntas de sim ou não para achar um entre 1.000?

> [!resposta] Ver a resposta
>
> $2^9 = 512 < 1.000 \le 1.024 = 2^{10}$: **10**

**2.** Quantas pesagens para achar a mais leve de 20 moedas?

> [!resposta] Ver a resposta
>
> $3^2 = 9 < 20 \le 27 = 3^3$: ao menos 3.
>
> E bastam: pese 7 contra 7 e deixe 6. Depois $7 \to 3 \to 1$.
>
> **3**

**3.** Uma senha de 4 algarismos, e cada tentativa só diz “certo” ou “errado”. Por que não bastam 14 perguntas, se $2^{14} > 10.000$?

> [!resposta] Ver a resposta
>
> Cada tentativa separa 1 senha das outras 9.999, e não metade de metade.
>
> Depois de 14 “errados”, sobram $10.000 - 14 = 9.986$.
>
> No pior caso, são quase 10.000 tentativas.
