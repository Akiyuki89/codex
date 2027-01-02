> [!definicao]
>
> Uma **função por partes** usa regras diferentes em faixas diferentes. Antes de calcular, você olha **em que faixa** o $x$ caiu.

> [!analogia] O estacionamento
>
> Até 1 hora, R\$ 10. De 1 a 3 horas, R\$ 18. Acima disso, R\$ 18 mais R\$ 5 por hora extra. É uma tabela de preços só, com três regras. Ninguém soma as três: você acha a sua linha e usa **só ela**.

```figura
titulo: O preço do estacionamento
plano: 0 7 0 40
altura: 250
passo: Até 1 hora: 10 reais, tanto faz se ficou 5 ou 60 minutos.
segmento verde: 0 10 1 10 | 10 @ 0.6 13.5
aberto verde: 0 10
ponto verde: 1 10
passo: Passou de 1 hora: salta para 18.
segmento neutro: 0 10 1 10
ponto neutro: 1 10
segmento lilas: 1 18 3 18 | 18 @ 2 21.5
aberto lilas: 1 18
ponto lilas: 3 18
passo: Depois de 3 horas, sobe 5 reais por hora, sem salto.
segmento neutro: 0 10 1 10
ponto neutro: 1 10
segmento neutro: 1 18 3 18
aberto neutro: 1 18
segmento ambar: 3 18 7 38 | 18 + 5(x − 3) @ 4.2 33
ponto ambar: 3 18
```

## Como se escreve

A chave junta as regras, e cada linha traz a sua condição:

$$
p(x) = \begin{cases} \verde{10}, & 0 < x \le 1 \\ \lilas{18}, & 1 < x \le 3 \\ \ambar{18 + 5(x - 3)}, & x > 3 \end{cases}
$$

Quanto custam 5 horas? O 5 está na terceira faixa:

```conta
Três preços, três linhas
p(0,5) = 10 | $0 < 0,5 \le 1$: primeira linha
p(2) = 18 | $1 < 2 \le 3$: segunda linha
5 > 3 | o 5 está na terceira
p(5) = 18 + 5 \cdot (5 - 3) = 18 + 10 = 28 | 2 horas extras, a 5 reais cada
```

> [!nao] Usar todas as linhas
>
> $p(5)$ não é $10 + 18 + 28$. Só **uma** linha vale por vez.

## Quem fica com a divisa

Com exatamente 1 hora, paga-se 10 ou 18? O sinal decide: na primeira linha está $x \le 1$, então o 1 é dela. No gráfico, a **bolinha cheia** marca onde o ponto está, e a **vazia**, onde ele não está.

> [!atencao] Duas faixas não podem dividir o mesmo ponto
>
> Se as duas linhas tivessem $x \le 1$ e $x \ge 1$, com valores diferentes, a entrada 1 teria duas saídas. Deixaria de ser função.

## Emendou ou saltou?

Compare o valor das duas regras na divisa:

- Em $x = 1$: de um lado 10, do outro 18. **Salta**.
- Em $x = 3$: de um lado 18, do outro $18 + 5 \cdot 0 = 18$. **Emenda**.

Quando emenda, dizemos que a função é **contínua** ali: dá para desenhar sem tirar o lápis do papel.

Dá para usar isso ao contrário. Que valor de $m$ faz esta função emendar?

$$
f(x) = \begin{cases} 2x + 1, & x \le 2 \\ mx - 3, & x > 2 \end{cases}
$$

```conta
Empatar na divisa
2 \cdot 2 + 1 = 5 | a primeira regra, em $x = 2$
m \cdot 2 - 3 = 2m - 3 | a segunda, no mesmo lugar
5 = 2m - 3 | para emendar, têm de ser iguais
2m = 8 \Rightarrow m = 4 | some 3 e divida por 2
```

## O imposto por faixas

Aqui mora um mal-entendido famoso. Imagine uma tabela **inventada**, só para a conta:

| Renda | Alíquota |
| --- | --- |
| até 2.000 | 0% |
| de 2.000 a 4.000 | 10% |
| acima de 4.000 | 20% |

Quem ganha 5.000 paga 20% de 5.000? **Não.** Cada alíquota vale só para o dinheiro que está **dentro** da faixa:

$$
\underbrace{2000 \cdot 0}_{0} + \underbrace{2000 \cdot 0,10}_{200} + \underbrace{1000 \cdot 0,20}_{200} = 400
$$

Em forma de função:

| Salário $x$ | Imposto $i(x)$ |
| --- | --- |
| até 2.000 | $0$ |
| de 2.000 a 4.000 | $0,10(x - 2000)$ |
| acima de 4.000 | $200 + 0,20(x - 4000)$ |

```conta
De onde vem o 200, e a prova da emenda
0,10 \cdot (4000 - 2000) = 200 | a faixa do meio, cheia: é o que já foi pago ao chegar em 4.000
x = 2000: \; 0 \ \text{ e }\ 0,10 \cdot 0 = 0 | as duas regras empatam
x = 4000: \; 0,10 \cdot 2000 = 200 \ \text{ e }\ 200 + 0,20 \cdot 0 = 200 | empatam também
i(4001) = 200 + 0,20 \cdot 1 = 200,20 | um real a mais de renda: vinte centavos de imposto
```

Ela **emenda** em todas as divisas. Por isso, subir de faixa nunca faz ninguém receber menos no fim do mês.

```figura
titulo: O imposto emenda; ninguém cai em um buraco
plano: 0 7 0 0.9
altura: 230
marcas: 1 0.2
passo: Até 2 mil reais, zero de imposto.
curva verde: 0*x 0 2
passo: De 2 a 4 mil, começa a subir devagar.
curva neutro: 0*x 0 2
curva lilas: 0.1*(x-2) 2 4
ponto lilas: 4 0.2 | 200 reais @ 3.9 0.31
passo: Acima de 4 mil, sobe mais depressa, a partir de onde estava.
curva neutro: 0*x 0 2
curva neutro: 0.1*(x-2) 2 4
curva ambar: 0.2+0.2*(x-4) 4 7
ponto ambar: 5 0.4 | 400 reais @ 4.4 0.52
```

## Outros membros da família

- O **módulo**: $\lvert x \rvert$ é $x$ de um lado e $-x$ do outro.
- A **função sinal**: vale $-1$, $0$ ou $1$, conforme o $x$ seja negativo, zero ou positivo.
- As de **arredondar**, com infinitos degraus, em [piso, teto e resto](/conceitos/piso-teto-e-resto).

## Indo mais fundo: abrir módulos

$f(x) = \lvert x - 1 \rvert + \lvert x + 2 \rvert$ é uma função por partes disfarçada. Os módulos mudam de regra em $x = 1$ e em $x = -2$. São três faixas:

$$
f(x) = \begin{cases} -2x - 1, & x < -2 \\ 3, & -2 \le x \le 1 \\ 2x + 1, & x > 1 \end{cases}
$$

```conta
Abrir em cada faixa
x < -2: \; (-x + 1) + (-x - 2) = -2x - 1 | os dois de dentro são negativos: troque os dois sinais
-2 \le x \le 1: \; (-x + 1) + (x + 2) = 3 | só o primeiro é negativo; o $x$ se cancela
x > 1: \; (x - 1) + (x + 2) = 2x + 1 | nenhum é negativo: tire as barras
x = -3: \; 4 + 1 = 5 \quad -2(-3) - 1 = 5 | prova em uma das faixas
```

O trecho do meio é **constante**. Faz sentido: $f(x)$ é a soma das distâncias até o 1 e até o $-2$. Entre os dois, andar para um lado aproxima de um e afasta do outro na mesma medida. O menor valor possível é 3, a distância entre eles.

## Treine

**1.** Com $f(x) = \begin{cases} x^2, & x < 0 \\ 3x + 1, & x \ge 0 \end{cases}$, calcule $f(-3)$, $f(0)$ e $f(2)$.

> [!resposta] Ver a resposta
>
> $-3 < 0$: primeira linha, $f(-3) = (-3)^2$ = **9**.
>
> $0 \ge 0$: segunda linha, $f(0) = 3 \cdot 0 + 1$ = **1**.
>
> $2 \ge 0$: segunda linha, $f(2) = 3 \cdot 2 + 1$ = **7**.

**2.** Essa função emenda em $x = 0$?

> [!resposta] Ver a resposta
>
> Não. De um lado ela chega perto de $0^2 = 0$, e do outro vale 1. Há um salto.

**3.** Um frete custa R\$ 15 até 2 kg e, acima disso, R\$ 15 mais R\$ 4 por quilo que passar. Escreva a função e calcule para 5 kg.

> [!resposta] Ver a resposta
>
> Até 2 kg: $f(x) = 15$.
>
> Acima de 2 kg, passam $x - 2$ quilos: $f(x) = 15 + 4(x - 2)$.
>
> Com 5 kg: $15 + 4 \cdot 3 = 15 + 12$ = **27 reais**.
