> [!definicao]
>
> Em muitos conjuntos de dados reais, a chance de o **primeiro algarismo** ser $d$ é

$$
P(d) = \log_{10}\left(1 + \frac{1}{d}\right)
$$

> [!analogia] A poupança que cresce
>
> Você tem R\$ 100, rendendo 10% ao ano. Para o primeiro dígito deixar de ser 1, o dinheiro precisa **dobrar**: demora 7 anos. De 200 para 300, uns 4. De 800 para 900, pouco mais de **1**. E de 900 para 1000, idem, e começa tudo de novo no 1, que demora outros 7. Tire uma foto em um ano qualquer: quase sempre o primeiro dígito é pequeno.

```figura
titulo: O primeiro dígito não é sorteio
plano: 0.3 9.9 -0.035 0.35
altura: 260
eixos: x
marcas: 1 0
passo: O que se imagina: cada um com 11%.
retangulo neutro: 0.65 0 0.7 0.1111
retangulo neutro: 1.65 0 0.7 0.1111
retangulo neutro: 2.65 0 0.7 0.1111
retangulo neutro: 3.65 0 0.7 0.1111
retangulo neutro: 4.65 0 0.7 0.1111
retangulo neutro: 5.65 0 0.7 0.1111
retangulo neutro: 6.65 0 0.7 0.1111
retangulo neutro: 7.65 0 0.7 0.1111
retangulo neutro: 8.65 0 0.7 0.1111
passo: O que acontece: 30% de 1, e só 4,6% de 9.
retangulo verde: 0.65 0 0.7 0.3010 | 30 @ 1 0.321
retangulo verde: 1.65 0 0.7 0.1761 | 18 @ 2 0.196
retangulo verde: 2.65 0 0.7 0.1249 | 12 @ 3 0.145
retangulo verde: 3.65 0 0.7 0.0969 | 10 @ 4 0.117
retangulo verde: 4.65 0 0.7 0.0792 | 8 @ 5 0.099
retangulo verde: 5.65 0 0.7 0.0669 | 7 @ 6 0.087
retangulo verde: 6.65 0 0.7 0.0580 | 6 @ 7 0.078
retangulo verde: 7.65 0 0.7 0.0512 | 5 @ 8 0.071
retangulo verde: 8.65 0 0.7 0.0458 | 5 @ 9 0.066
```

## A tabela

| Dígito | Chance | Dígito | Chance |
| --- | --- | --- | --- |
| 1 | 30,1% | 6 | 6,7% |
| 2 | 17,6% | 7 | 5,8% |
| 3 | 12,5% | 8 | 5,1% |
| 4 | 9,7% | 9 | 4,6% |
| 5 | 7,9% | | |

## Por que logaritmo

Em uma régua logarítmica, de 1 a 2 há a mesma distância que de 2 a 4, ou de 4 a 8. O espaço dos números que começam com 1 (de 1 a 2) ocupa $\log_{10}2 \approx 30\%$ da régua. O dos que começam com 9 (de 9 a 10), só $4{,}6\%$.

Se os dados se espalham **por igual nessa régua**, o que acontece com tudo o que cresce em porcentagem, sai a lei de Benford.

$$
P(d) = \log_{10}(d+1) - \log_{10}(d) = \log_{10}\left(1 + \frac{1}{d}\right)
$$

```conta
Da régua à fórmula
\text{começa com } d \iff d \le x < d + 1 | olhando $x$ de 1 a 10: nas outras décadas, tudo se repete
\log_{10}d \le \log_{10}x < \log_{10}(d+1) | o mesmo trecho, na régua logarítmica
\log_{10}(d+1) - \log_{10}d | o comprimento dele; a régua de 1 a 10 mede 1
= \log_{10}\frac{d + 1}{d} = \log_{10}\left(1 + \frac{1}{d}\right) | diferença de logs é o log da divisão
d = 1:\ \log_{10}2 \approx 0,301 \qquad d = 9:\ \log_{10}\tfrac{10}{9} \approx 0,046 | o maior e o menor pedaço
```

```conta
E a soma dá 1
\log_{10}\tfrac{2}{1} + \log_{10}\tfrac{3}{2} + \cdots + \log_{10}\tfrac{10}{9} | os nove dígitos
= \log_{10}\left(\tfrac{2}{1} \cdot \tfrac{3}{2} \cdots \tfrac{10}{9}\right) | soma de logs é o log do produto
= \log_{10}10 = 1 | cada número de cima cancela com o de baixo do seguinte
```

```conta
A poupança, a 10% ao ano
100 \cdot 1,1^t = 200 \Rightarrow t = \frac{\log_{10}2}{\log_{10}1,1} = \frac{0,301}{0,0414} \approx 7,3 | anos começando com 1
\frac{\log_{10}(9/8)}{\log_{10}1,1} = \frac{0,0512}{0,0414} \approx 1,2 | anos começando com 8
\frac{1}{0,0414} \approx 24,2 | anos para ir de 100 a 1000
\frac{7,3}{24,2} \approx 0,30 | a fatia do tempo com o dígito 1: a lei de Benford
```

E ela sobrevive à troca de unidade: em reais, dólares ou ienes, a mesma tabela.

## Onde vale e onde não

| Vale | Não vale |
| --- | --- |
| população de cidades | altura de pessoas |
| notas fiscais | telefones, CPF |
| tamanho de arquivos | preços de R\$ 9,99 |
| comprimento de rios | sorteios de loteria |
| potências de 2 | idades |

A receita: valores positivos, de fontes misturadas, que vão de dezenas a milhões.

## Passo a passo: uma auditoria

**1000 reembolsos. 220 começam com 1, e 150 começam com 4.**

### 1. Esperado

301 com 1 e 97 com 4

### 2. Desvio do 4

$\sqrt{1000 \cdot 0{,}097 \cdot 0{,}903} \approx 9{,}4$

### 3. Escore z do 4

$\frac{150 - 97}{9{,}4} \approx 5{,}7$

### 4. Investigue

o limite sem nota fiscal era de R\$ 500: havia dezenas de pedidos de 480 e 490

```conta
A conta do dígito 4
1\,000 \cdot \log_{10}\tfrac{5}{4} \approx 1\,000 \cdot 0,0969 = 96,9 | o esperado
\sqrt{1\,000 \cdot 0,0969 \cdot 0,9031} \approx 9,35 | o desvio da binomial
\frac{150 - 96,9}{9,35} \approx 5,7 | quase seis desvios acima: não é acaso
```

Para os nove dígitos de uma vez, use o [teste qui-quadrado](/conceitos/teste-qui-quadrado) com 8 graus.

> [!atencao] Indício não é prova
>
> Fugir de Benford pode ser fraude, ou pode ser um preço tabelado que se repete. E obedecer não garante honestidade. O teste diz **onde olhar**. Também já foi usado, sem cuidado, para “provar” fraude em eleições: contagens por seção têm tamanhos parecidos, e ali a lei simplesmente não vale.

> [!sim] A página gasta
>
> Em 1881, Simon Newcomb notou que as primeiras páginas dos livros de logaritmos, as dos números que começam com 1, eram as mais **sujas**. Frank Benford redescobriu em 1938, com 20 mil números de rios, jornais e tabelas. Ficou com o nome.

> [!nao] Por que quem inventa erra
>
> Pessoas criando números “ao acaso” espalham os dígitos por igual e evitam repetições. O acaso de verdade é mais torto do que a gente aceita.

## Treine

**1.** Chance de o primeiro dígito ser 1, 2 ou 3?

> [!resposta] Ver a resposta
>
> Some: $\log_{10}\frac{2}{1} + \log_{10}\frac{3}{2} + \log_{10}\frac{4}{3}$.
>
> O produto dentro dos logs dá 4:
>
> $$
> \log_{10}4 \approx 0,602 = 60{,}2\%
> $$

**2.** De 500 contas, quantas devem começar com 9?

> [!resposta] Ver a resposta
>
> $$
> 500 \cdot \log_{10}\frac{10}{9} \approx 500 \cdot 0,0458 \approx 22{,}9
> $$
>
> **Umas 23.**

**3.** As potências 1, 2, 4, 8, 16, 32, 64, 128, 256, 512: quantas começam com 1?

> [!resposta] Ver a resposta
>
> 3 em 10: 1, 16 e 128.
