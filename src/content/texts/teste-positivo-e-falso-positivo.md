> [!definicao]
>
> Em um teste, a **sensibilidade** é $P(+ \mid \text{doente})$ e a **especificidade** é $P(- \mid \text{saudável})$. O que o paciente quer saber é outra coisa: $P(\text{doente} \mid +)$, o **valor preditivo positivo**.

> [!analogia] O alarme do prédio
>
> O alarme toca sempre que entra um ladrão. E, por engano, em 1 de cada 100 noites comuns. Em dez anos houve uma invasão e uns 36 alarmes falsos. O alarme é ótimo: não perde um ladrão. Mas, quando toca, quase sempre é engano, porque **noites sem ladrão são muito mais numerosas**.

```figura
titulo: O que muda é a doença ser rara ou comum
plano: -3 53 -0.1 1.1
altura: 260
marcas: 10 0.5
controle: d 0.5 50 1 0.5
leitura: se {d}% têm a doença, um positivo quer dizer {100*0.99*d/(0.99*d+0.05*(100-d))}% de estar doente
curva verde: 0.99*x/(0.99*x+0.05*(100-x)) 0 50
segmento neutro: 0 1 50 1
ponto ambar: d 0.99*d/(0.99*d+0.05*(100-d))
```

## Passo a passo

**1% das pessoas tem a doença. O teste acusa 99% dos doentes, mas também 5% dos saudáveis. O seu deu positivo. Qual a chance de você estar doente?**

### 1. Dez mil pessoas

100 doentes e 9 900 saudáveis

### 2. Positivos verdadeiros

$99$

### 3. Positivos falsos

5% de 9 900: $495$

### 4. Dos positivos, quantos doentes?

$\frac{99}{99 + 495} = \frac{99}{594} \approx 16{,}7\%$

```conta
Cada número da conta
10\,000 \cdot 0,01 = 100 | doentes: 1% de dez mil
10\,000 - 100 = 9\,900 | o resto é saudável
100 \cdot 0,99 = 99 | doentes que o teste acusa
9\,900 \cdot 0,05 = 495 | saudáveis acusados por engano
99 + 495 = 594 | todos os positivos
\frac{99}{594} = \frac{1}{6} \approx 0,167 | 99 cabe 6 vezes em 594
```

O mesmo resultado, pela fórmula de [Bayes](/conceitos/teorema-de-bayes), sem imaginar ninguém:

```conta
Pela fórmula
P(D \mid +) = \frac{P(+ \mid D)P(D)}{P(+ \mid D)P(D) + P(+ \mid \bar{D})P(\bar{D})} | $D$ é “doente”
= \frac{0,99 \cdot 0,01}{0,99 \cdot 0,01 + 0,05 \cdot 0,99} | ponha os números
= \frac{0,0099}{0,0099 + 0,0495} = \frac{0,0099}{0,0594} | faça cada produto e some
\approx 0,167 | os mesmos 16,7%
```

Cinco em cada seis positivos são engano. E o teste não está quebrado: há muito mais saudáveis do que doentes, então 5% deles é **mais gente** que 99% dos doentes.

## E o negativo?

| | Doente | Saudável | Total |
| --- | --- | --- | --- |
| **+** | 99 | 495 | 594 |
| **−** | 1 | 9 405 | 9 406 |

Quem deu negativo está saudável em $\frac{9405}{9406} \approx 99{,}99\%$. O teste é excelente para **descartar** e fraco para **confirmar**.

## Repita o teste

Agora a sua chance de partida é 16,7%, e não 1%. Em [odds](/conceitos/chance-e-odds): $\frac{99}{495} = 0{,}2$. Um segundo positivo, independente, multiplica por $\frac{0{,}99}{0{,}05} = 19{,}8$:

$$
0{,}2 \cdot 19{,}8 = 3{,}96 \quad\Rightarrow\quad \frac{3{,}96}{4{,}96} \approx 80\%
$$

```conta
Por que se divide por 4,96
o = 3,96 | a odds depois do segundo positivo
p = \frac{o}{1 + o} | a volta de odds para probabilidade
p = \frac{3,96}{1 + 3,96} = \frac{3,96}{4,96} \approx 0,798 | quase 80%
```

> [!atencao] Dois testes iguais podem errar juntos
>
> Se o falso positivo vem de algo do seu corpo, o segundo teste erra pelo mesmo motivo. Por isso o exame de confirmação costuma ser de **outro tipo**.

> [!nao] Por que se testa quem tem sintoma
>
> Com sintomas, a sua chance de partida já é, digamos, 30%. O mesmo positivo passa a valer 89%. O teste é igual; mudou quem está sendo testado.

```conta
Os 89%, abertos
0,99 \cdot 0,3 = 0,297 | doente e positivo
0,05 \cdot 0,7 = 0,035 | saudável e positivo
\frac{0,297}{0,297 + 0,035} = \frac{0,297}{0,332} \approx 0,89 | agora os verdadeiros são maioria
```

> [!sim] Fora da medicina
>
> Vale para alarme de fraude no cartão, detector de invasão em rede, antivírus e reconhecimento facial em multidão. Procurando algo raro, até um detector ótimo dá mais alarme falso que verdadeiro.

## Treine

**1.** Em 10 000 pessoas, 2% usam uma substância. O teste pega 95% e erra em 10% dos que não usam. Um positivo vale quanto?

> [!resposta] Ver a resposta
>
> Usam: $10\,000 \cdot 0{,}02 = 200$. O teste pega $200 \cdot 0{,}95 = 190$.
>
> Não usam: 9 800. O teste erra em $9\,800 \cdot 0{,}1 = 980$.
>
> $$
> \frac{190}{190 + 980} = \frac{190}{1\,170} \approx 0,16
> $$
>
> Um positivo vale só **16%**.

**2.** O que melhora mais o valor do positivo em doença rara: subir a sensibilidade de 95% para 99% ou a especificidade de 95% para 99%?

> [!resposta] Ver a resposta
>
> Veja com 10 000 pessoas e 1% de doentes: 100 e 9 900.
>
> Com 95% e 95%: 95 verdadeiros e 495 falsos, $\frac{95}{590} \approx 16\%$.
>
> Sensibilidade em 99%: 99 e 495, $\frac{99}{594} \approx 17\%$. Quase nada.
>
> Especificidade em 99%: 95 e 99, $\frac{95}{194} \approx 49\%$.
>
> **A especificidade**: ela corta os falsos positivos em cinco vezes.

**3.** Se ninguém no grupo tem a doença, quanto vale um positivo?

> [!resposta] Ver a resposta
>
> Zero: todo positivo é falso.
