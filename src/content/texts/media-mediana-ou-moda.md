> [!definicao]
>
> **Média**, **mediana** e **moda** são as medidas de **tendência central**. Em dados simétricos com um pico, coincidem. Em dados tortos, separam-se, e a média vai na direção da cauda.

> [!analogia] Três testemunhas
>
> Perguntam “quanto se ganha nesta empresa?”. O dono responde com a **média**: R\$ 5,2 mil. O sindicato, com a **mediana**: R\$ 2,4 mil. O porteiro, com a **moda**: “aqui quase todo mundo ganha mil e oitocentos”. Ninguém mentiu. Cada um escolheu a que lhe convinha.

```figura
titulo: A cauda separa as três
plano: -0.5 12.5 -0.06 0.62
altura: 270
eixos: x
marcas: 2 0
controle: s 0.1 0.9 0.6 0.1
leitura: moda {4*exp(0-s^2)}, mediana 4, média {4*exp(s^2/2)}
curva neutro: 0.3989/(x*s)*exp(-(ln(x/4)/s)^2/2) 0.05 12.5
segmento verde: 4*exp(0-s^2) 0 4*exp(0-s^2) 0.5 | moda @ 4*exp(0-s^2)-0.9 0.56
segmento lilas: 4 0 4 0.42 | mediana @ 6 0.44
segmento ambar: 4*exp(s^2/2) 0 4*exp(s^2/2) 0.3 | média @ 4*exp(s^2/2)+1.3 0.31
```

## Os três números, na mesma folha

**Salários (mil): 1,8; 1,8; 1,8; 2; 2,4; 3; 4; 10; 20.**

### 1. Moda

$1{,}8$

### 2. Mediana

o 5º de 9: $2{,}4$

### 3. Média

$\frac{46{,}8}{9} = 5{,}2$

```conta
Abrir a média
3 \cdot 1,8 = 5,4 | os três menores salários
5,4 + 2 + 2,4 + 3 + 4 = 16,8 | até o sétimo
16,8 + 10 + 20 = 46,8 | os dois maiores são mais da metade da folha
\frac{46,8}{9} = 5,2 | só 2 das 9 pessoas ganham mais que isso
```

## Escolher

| Pergunta | Use |
| --- | --- |
| quanto custa a folha? | média (vezes $n$) |
| quanto ganha alguém típico? | mediana |
| qual o salário mais comum? | moda |
| qual tamanho encomendar? | moda |
| quanto gasto por mês, no longo prazo? | média |
| qual o preço típico de uma casa? | mediana |

A pergunta-chave: **o total importa?** Se sim, média, mesmo com dados tortos. Uma seguradora que cobrasse pela mediana dos sinistros (zero, na maioria dos anos) quebraria.

```conta
A seguradora, com 100 clientes
95 \cdot 0 + 5 \cdot 20\,000 = 100\,000 | em um ano, 5 batem o carro, R\$ 20 mil cada
\text{mediana} = 0 | mais da metade não teve nada
\frac{100\,000}{100} = 1\,000 | a média por cliente
100 \cdot 1\,000 = 100\,000 | cobrando a média, a conta fecha; cobrando a mediana, entra zero
```

## Ler a diferença

- média $\approx$ mediana: dados simétricos.
- média $>$ mediana: cauda para a direita (renda, preços, tempos).
- média $<$ mediana: cauda para a esquerda (notas de prova fácil, idade ao morrer).

A regra falha em alguns casos, então confirme no [histograma](/conceitos/histograma).

> [!atencao] “A maioria está acima da média”
>
> Possível? Sim. Quase todo mundo tem **mais** pernas do que a média, que é um pouco menor que 2. Metade acima e metade abaixo só vale para a **mediana**.

> [!sim] No meio-termo: a média aparada
>
> Tire os 10% maiores e os 10% menores e faça a média do resto. Resiste a extremos e ainda usa quase todos os dados. É o que se faz nas notas de ginástica e saltos: a mais alta e a mais baixa saem.

```conta
A média aparada, com 5 notas
6,0 \quad 8,5 \quad 9,0 \quad 9,0 \quad 9,5 | as notas dos juízes, em ordem
\frac{6 + 8,5 + 9 + 9 + 9,5}{5} = \frac{42}{5} = 8,4 | a média comum: um juiz sozinho puxou para baixo
\frac{8,5 + 9 + 9}{3} = \frac{26,5}{3} \approx 8,83 | sem a maior e a menor
```

> [!nao] O centro é metade da história
>
> Duas cidades com média de 25 °C: em uma, varia de 23 a 27. Na outra, de 5 a 45. Sem o [espalhamento](/conceitos/desvio-padrao), o centro não diz que roupa levar.

## Treine

**1.** Média 80, mediana 60. Para onde vai a cauda?

> [!resposta] Ver a resposta
>
> $80 - 60 = 20$: a média está acima da mediana.
>
> Poucos valores muito altos a puxaram. A cauda vai **para a direita**.

**2.** Quero estimar a conta de luz do ano. Média ou mediana dos meses?

> [!resposta] Ver a resposta
>
> **Média**: vezes 12 dá o total.
>
> Com média de R\$ 180, o ano custa $12 \cdot 180 = 2\,160$. Com a mediana, os meses de ar-condicionado sumiriam da conta.

**3.** Tempo de carregamento “típico” de um site?

> [!resposta] Ver a resposta
>
> Mediana, e junto o percentil 95, para ver quem sofre.
