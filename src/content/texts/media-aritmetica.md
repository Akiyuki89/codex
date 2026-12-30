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

É o equilíbrio da gangorra, escrito em conta. Por causa disso, a média dos desvios não mede espalhamento. É preciso [elevar ao quadrado](/conceitos/variancia).

## O melhor palpite único

Se você tem de adivinhar cada dado com **um só** número $c$, e a multa é o quadrado do erro, a melhor escolha é a média:

$$
\frac{d}{dc}\sum(x_i - c)^2 = -2\sum(x_i - c) = 0 \;\Rightarrow\; c = \bar{x}
$$

Se a multa fosse o erro **sem** quadrado, a melhor seria a [mediana](/conceitos/mediana).

## Contas ao contrário

**Quanto preciso tirar na 4ª prova para ter média 7, com 5, 8 e 6?** O total precisa ser $4 \cdot 7 = 28$. Já tenho 19. Falta **9**.

> [!atencao] Uma pessoa muda tudo
>
> Dez pessoas em um bar ganham R\$ 3 mil cada. Entra um bilionário com renda de R\$ 10 milhões por mês. A renda média no bar pula para 912 mil. Ninguém ficou mais rico.

> [!nao] Não junte médias sem cuidado
>
> A turma A tem média 6, com 10 alunos. A B tem 8, com 30. A média geral **não** é 7: é $\frac{60 + 240}{40} = 7{,}5$. É uma [média ponderada](/conceitos/media-ponderada).

## Treine

**1.** Média de 12, 15, 9 e 20?

> [!resposta] Ver a resposta
>
> $\frac{56}{4} = 14$.

**2.** A média de 5 números é 10. Um deles, o 18, sai. Qual a nova média?

> [!resposta] Ver a resposta
>
> $\frac{50 - 18}{4} = 8$.

**3.** Cinco valores têm média 6. Quatro desvios são $+2, -1, -3, +4$. Qual o quinto valor?

> [!resposta] Ver a resposta
>
> O desvio é $-2$: o valor é 4.
