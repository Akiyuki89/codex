> [!definicao]
>
> A **média** de $n$ valores é a soma dividida pela quantidade:

$$
\bar{x} = \frac{x_1 + x_2 + \cdots + x_n}{n} = \frac{1}{n}\sum_{i=1}^{n} x_i
$$

> [!analogia] A vaquinha ao contrário
>
> Quatro amigos gastaram 10, 20, 30 e 60 reais. Quem gastou menos dá para quem gastou mais, até todos ficarem **iguais**: 30 cada um. A média é isso: o valor que cada um teria se tudo fosse posto na mesa e repartido.

```figura
titulo: O ponto de equilíbrio
plano: -0.8 14.8 -2.6 3
altura: 230
eixos: nenhum
controle: x4 4 14 6 1
leitura: dados 1, 2, 3 e {x4}: média {(6+x4)/4}
segmento neutro: 0 0 14 0
circulo verde: 1 0.55 0.5 | 1
circulo verde: 2 0.55 0.5 | 2
circulo verde: 3 0.55 0.5 | 3
circulo ambar: x4 0.55 0.5
poligono lilas: (6+x4)/4 0 (6+x4)/4-0.6 -1.2 (6+x4)/4+0.6 -1.2
texto lilas: (6+x4)/4 -2 | média
```

Imagine os dados como pesos em uma gangorra. O apoio que deixa tudo **equilibrado** fica na média. Arraste o último peso e veja o apoio correr atrás.

## Passo a passo

**Notas 6, 8, 7, 9 e 5.**

### 1. Some

$6 + 8 + 7 + 9 + 5 = 35$

### 2. Conte

5 notas

### 3. Divida

$\frac{35}{5} = 7$

## A soma dos desvios é zero

Distâncias até o 7: $-1, +1, 0, +2, -2$. Somam **zero**. Sempre:

$$
\sum(x_i - \bar{x}) = \sum x_i - n\bar{x} = 0
$$

```conta
Por que dá zero, sempre
(x_1 - \bar{x}) + (x_2 - \bar{x}) + \cdots + (x_n - \bar{x}) | a soma de todos os desvios
= (x_1 + x_2 + \cdots + x_n) - n\bar{x} | junte os dados; o $\bar{x}$ foi tirado $n$ vezes
n\bar{x} = x_1 + x_2 + \cdots + x_n | da definição: média vezes quantidade é a soma
= n\bar{x} - n\bar{x} = 0 | troque a soma por $n\bar{x}$
-1 + 1 + 0 + 2 - 2 = 0 | nas notas do exemplo
```

É o equilíbrio da gangorra, escrito em conta. Por causa disso, a média dos desvios não mede espalhamento. É preciso [elevar ao quadrado](/conceitos/variancia).

## O melhor palpite único

Se você tem de adivinhar cada dado com **um só** número $c$, e a multa é o quadrado do erro, a melhor escolha é a média:

$$
\frac{d}{dc}\sum(x_i - c)^2 = -2\sum(x_i - c) = 0 \;\Rightarrow\; c = \bar{x}
$$

```conta
Derivar e igualar a zero
M(c) = (x_1 - c)^2 + \cdots + (x_n - c)^2 | a multa total, em função do palpite $c$
M'(c) = -2(x_1 - c) - \cdots - 2(x_n - c) | regra da cadeia: o $-1$ vem de dentro
-2\big[(x_1 + \cdots + x_n) - nc\big] = 0 | no ponto mais baixo, a inclinação é zero
nc = x_1 + \cdots + x_n | o colchete tem de ser zero
c = \frac{x_1 + \cdots + x_n}{n} = \bar{x} | a média. E $M'' = 2n > 0$: é mínimo mesmo
```

```conta
Conferir com 6, 8, 7, 9 e 5
c = 7:\quad 1 + 1 + 0 + 4 + 4 = 10 | a média
c = 6:\quad 0 + 4 + 1 + 9 + 1 = 15 | um palpite menor sai mais caro
c = 8:\quad 4 + 0 + 1 + 1 + 9 = 15 | um palpite maior, também
```

Se a multa fosse o erro **sem** quadrado, a melhor seria a [mediana](/conceitos/mediana).

## Contas ao contrário

**Quanto preciso tirar na 4ª prova para ter média 7, com 5, 8 e 6?** O total precisa ser $4 \cdot 7 = 28$. Já tenho 19. Falta **9**.

```conta
A nota que falta
\frac{5 + 8 + 6 + x}{4} = 7 | a média das quatro tem de dar 7
19 + x = 28 | multiplique os dois lados por 4
x = 28 - 19 = 9 | tire 19 dos dois lados
\frac{5 + 8 + 6 + 9}{4} = \frac{28}{4} = 7 | conferência
```

> [!atencao] Uma pessoa muda tudo
>
> Dez pessoas em um bar ganham R\$ 3 mil cada. Entra um bilionário com renda de R\$ 10 milhões por mês. A renda média no bar pula para 912 mil. Ninguém ficou mais rico.

```conta
A conta do bar
10 \cdot 3\,000 = 30\,000 | a renda dos dez
30\,000 + 10\,000\,000 = 10\,030\,000 | com o bilionário
\frac{10\,030\,000}{11} \approx 911\,818 | dividida por 11 pessoas
```

> [!nao] Não junte médias sem cuidado
>
> A turma A tem média 6, com 10 alunos. A B tem 8, com 30. A média geral **não** é 7: é $\frac{60 + 240}{40} = 7{,}5$. É uma [média ponderada](/conceitos/media-ponderada).

## Treine

**1.** Média de 12, 15, 9 e 20?

> [!resposta] Ver a resposta
>
> $12 + 15 + 9 + 20 = 56$.
>
> $$
> \frac{56}{4} = 14
> $$

**2.** A média de 5 números é 10. Um deles, o 18, sai. Qual a nova média?

> [!resposta] Ver a resposta
>
> A soma era $5 \cdot 10 = 50$. Sem o 18, fica $32$, em 4 números.
>
> $$
> \frac{50 - 18}{4} = \frac{32}{4} = 8
> $$

**3.** Cinco valores têm média 6. Quatro desvios são $+2, -1, -3, +4$. Qual o quinto valor?

> [!resposta] Ver a resposta
>
> Os quatro somam $2 - 1 - 3 + 4 = 2$. Todos juntos dão zero, então o quinto desvio é $-2$.
>
> $$
> 6 + (-2) = 4
> $$
