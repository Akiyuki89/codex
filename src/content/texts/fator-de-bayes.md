> [!definicao]
>
> O **fator de Bayes** compara duas hipóteses pelos mesmos dados:

$$
BF = \frac{P(\text{dados} \mid H_1)}{P(\text{dados} \mid H_0)} \qquad \text{odds}_{\text{depois}} = BF \cdot \text{odds}_{\text{antes}}
$$

> [!analogia] A balança de pratos
>
> Em um prato, a hipótese 1, e no outro, a 0. Cada pista é um peso colocado em **um** dos lados. Uma pista igualmente provável nas duas hipóteses pesa zero, por mais chamativa que seja. “O suspeito usava tênis” não pesa nada: quase todo mundo usa. O fator diz **quanto** cada pista pesa.

```figura
titulo: O fator empurra a sua opinião
plano: -0.05 1.05 -0.08 1.08
altura: igual
marcas: 0.25 0.25
controle: b 0.1 20 5 0.1
controle: p 0.05 0.95 0.3 0.05
leitura: antes {100*p}%, fator {b}: depois {100*b*p/(b*p+1-p)}%
tracejado neutro: 0 0 1 1
curva verde: b*x/(b*x+1-x) 0 1
segmento ambar: p 0 p b*p/(b*p+1-p)
ponto ambar: p b*p/(b*p+1-p)
```

## Passo a passo: o dado viciado

**$H_1$: o dado tira 6 na metade das vezes. $H_0$: é honesto. Saíram dois 6 em três lançamentos.**

### 1. Chance com o viciado

$3 \cdot 0{,}5^2 \cdot 0{,}5 = 0{,}375$

### 2. Chance com o honesto

$3 \cdot \frac{1}{36} \cdot \frac{5}{6} \approx 0{,}0694$

### 3. Divida

$BF = 5{,}4$

### 4. Atualize

eu dava 1 em 10 de ser viciado: odds $\frac{1}{9}$. Depois: $\frac{5{,}4}{9} = 0{,}6$

### 5. Volte para chance

$\frac{0{,}6}{1{,}6} = 37{,}5\%$

## De onde vem a regra

```conta
Dividir um Bayes pelo outro
P(H_1 \mid x) = \frac{P(x \mid H_1)\,P(H_1)}{P(x)} | Bayes para a hipótese 1; $x$ são os dados
P(H_0 \mid x) = \frac{P(x \mid H_0)\,P(H_0)}{P(x)} | e para a 0
\frac{P(H_1 \mid x)}{P(H_0 \mid x)} = \frac{P(x \mid H_1)}{P(x \mid H_0)} \cdot \frac{P(H_1)}{P(H_0)} | dividindo, o $P(x)$ cancela
\text{odds}_{\text{depois}} = BF \cdot \text{odds}_{\text{antes}} | os dois pedaços, pelo nome
```

```conta
As duas chances do dado
\binom{3}{2} = 3 | em quais dois dos três lançamentos saiu o 6
3 \cdot 0,5^2 \cdot 0,5 = 0,375 | o viciado: 6 em metade das vezes
3 \cdot \left(\tfrac{1}{6}\right)^2 \cdot \tfrac{5}{6} = \tfrac{15}{216} \approx 0,0694 | o honesto
\frac{0,375}{0,0694} \approx 5,4 | o 3 está nos dois: nem precisava contar
```

## Ler o tamanho

| Fator | Evidência para $H_1$ |
| --- | --- |
| 1 | nenhuma |
| 1 a 3 | mal vale comentar |
| 3 a 10 | moderada |
| 10 a 100 | forte |
| acima de 100 | decisiva |

Abaixo de 1, vale para o outro lado: $BF = \frac{1}{10}$ é evidência forte **a favor de** $H_0$.

## Exames médicos

Um teste com 90% de sensibilidade e 5% de falsos positivos tem fator $\frac{0{,}90}{0{,}05} = 18$ para um positivo. Para uma doença com 1% de prevalência: odds $\frac{1}{99} \cdot 18 \approx 0{,}18$, ou **15%**. É a conta do [falso positivo](/conceitos/teste-positivo-e-falso-positivo), agora em uma multiplicação.

```conta
O exame, com odds
\text{odds}_{\text{antes}} = \frac{0,01}{0,99} = \frac{1}{99} | 1 doente para 99 sãos
\frac{1}{99} \cdot \frac{0,90}{0,05} = \frac{18}{99} \approx 0,18 | vezes o fator 18
\frac{0,18}{1 + 0,18} \approx 0,15 | de odds para chance: divida por 1 mais ela
\frac{18}{99} \cdot 18 = \frac{324}{99} \approx 3,27 | segundo positivo
\frac{3,27}{4,27} \approx 0,77 | agora, 77%
```

**Segundo teste independente, também positivo?** Multiplique de novo por 18: odds $3{,}27$, ou 77%.

## Contra o valor-p

- O [valor-p](/conceitos/valor-p) só olha para $H_0$: “os dados são estranhos para ela”. Talvez sejam **ainda mais estranhos** para $H_1$.
- $p = 0{,}05$ corresponde, no melhor dos casos, a um fator de cerca de **2,5**. Fraco, para tanta fama.
- O valor-p nunca apoia $H_0$. O fator, sim.

> [!atencao] Não é a chance da hipótese
>
> $BF = 5$ não quer dizer “83% de chance de $H_1$”. Só seria isso se antes fosse 50 a 50. Uma afirmação extraordinária começa com odds de 1 em um milhão, e com fator 5 fica em 5 em um milhão.

> [!nao] Quando $H_1$ é vaga
>
> “O dado é viciado, não sei quanto.” Aí se faz a **média** da verossimilhança sobre todos os vícios possíveis, com pesos da priori. Hipóteses vagas demais espalham a aposta e perdem pontos: é a navalha de Occam, saindo da conta.

> [!sim] Some os logaritmos
>
> Alan Turing, quebrando códigos na guerra, media evidência em “bans”: o $\log_{10}$ do fator. Pistas independentes, em logaritmo, se **somam**.

```conta
Logaritmos somam evidência
\log_{10}(18 \cdot 18) = \log_{10}18 + \log_{10}18 | produto vira soma
\approx 1,255 + 1,255 = 2,51 | bans, com dois exames positivos
\log_{10}\frac{1}{99} \approx -2,00 | o ponto de partida: 2 bans contra a doença
-2,00 + 2,51 = 0,51 \Rightarrow 10^{0,51} \approx 3,3 | as odds de depois
```

## Treine

**1.** $P(\text{dados} \mid H_1) = 0{,}2$ e $P(\text{dados} \mid H_0) = 0{,}02$. Fator?

> [!resposta] Ver a resposta
>
> $$
> \frac{0{,}2}{0{,}02} = 10
> $$
>
> Evidência forte para $H_1$.

**2.** Antes: 20% para $H_1$. Depois desse fator?

> [!resposta] Ver a resposta
>
> Antes: $\frac{0{,}2}{0{,}8} = \frac{1}{4}$. Depois: $\frac{1}{4} \cdot 10 = 2{,}5$.
>
> $$
> \frac{2{,}5}{1 + 2{,}5} \approx 71\%
> $$

**3.** Duas pistas independentes com fatores 4 e $\frac{1}{2}$. Total?

> [!resposta] Ver a resposta
>
> Independentes: multiplique.
>
> $$
> 4 \cdot \frac{1}{2} = 2
> $$
