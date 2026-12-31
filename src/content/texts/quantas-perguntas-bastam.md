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
- Uma carta de 52: **6**.

## A balança de dois pratos

Ela dá **três** respostas: esquerda, direita, igual. Em $k$ pesagens, $3^k$ folhas.

**9 moedas, uma mais leve.** $3^2 = 9$: ao menos 2 pesagens. E bastam: pese 3 contra 3; o trio leve aparece; nele, pese 1 contra 1.

**27 moedas:** 3 pesagens. **81:** 4.

**12 moedas, uma falsa, e não se sabe se é mais leve ou mais pesada.** São $12 \cdot 2 = 24$ respostas possíveis, e $3^3 = 27$. O limite deixa **3**. E dá, com muita engenhosidade.

> [!atencao] O limite diz “ao menos”
>
> $k \ge \log_r N$ não garante que **exista** um jeito com $k$. Com 4 moedas e uma falsa (leve ou pesada), $8 \le 9$ deixaria 2 pesagens. Mas **não dá** com 2: nenhuma primeira pesagem divide bem.

## Pôr em ordem

Para ordenar $n$ coisas só com comparações do tipo “qual é maior?”, há $n!$ ordens possíveis. Então são ao menos

$$
\log_2(n!) \approx n \log_2 n - 1{,}44\,n
$$

comparações. Nenhum método de comparar, inventado ou por inventar, fica abaixo dessa ordem. Com 5 coisas: $5! = 120 \le 2^7$. Ao menos **7**, e dá com 7.

> [!sim] Pergunta ruim, pergunta boa
>
> A informação de uma pergunta é medida pela [entropia](/conceitos/entropia-e-surpresa) das respostas. Meio a meio dá 1 bit inteiro. “É a Maria?” em 24 rostos dá só 0,25.

> [!nao] Quando as chances são diferentes
>
> Se algumas respostas são muito mais prováveis, a melhor árvore em **média** é a de [Huffman](/conceitos/codigo-de-huffman): pergunte primeiro o que é mais provável.

## Treine

**1.** Quantas perguntas de sim ou não para achar um entre 1.000?

> [!resposta] Ver a resposta
>
> **10**

**2.** Quantas pesagens para achar a mais leve de 20 moedas?

> [!resposta] Ver a resposta
>
> $3^2 < 20 \le 3^3$: **3**

**3.** Uma senha de 4 algarismos, e cada tentativa só diz “certo” ou “errado”. Por que não bastam 14 perguntas, se $2^{14} > 10.000$?

> [!resposta] Ver a resposta
>
> Porque a pergunta divide muito mal: 1 de um lado e o resto do outro. No pior caso, são quase 10.000.
