> [!definicao]
>
> Para escolher entre as três, não olhe para o ângulo: olhe para os **dois lados** envolvidos, o que você **conhece** e o que você **quer**. Só uma das três divisões usa exatamente esses dois.

> [!analogia] A chave certa
>
> Você tem três chaves e uma porta. Não adianta experimentar todas com força: olhe a **fechadura**. Aqui, a fechadura é o par de lados. Oposto com hipotenusa abre com o seno, e com nenhuma outra.

```figura
titulo: O par de lados escolhe a função
plano: -1.4 8.6 -1.4 4.8
altura: igual
eixos: nenhum
arco ambar: 0 0 1.1 0 33.7
passo: Oposto e hipotenusa em jogo: use o seno.
poligono neutro: 0 0 6 0 6 4
segmento verde: 6 0 6 4 | oposto @ 7.2 2
segmento verde: 0 0 6 4 | hipotenusa @ 1.7 2.6
passo: Adjacente e hipotenusa em jogo: use o cosseno.
poligono neutro: 0 0 6 0 6 4
segmento lilas: 0 0 6 0 | adjacente @ 3 -0.7
segmento lilas: 0 0 6 4 | hipotenusa @ 1.7 2.6
passo: Oposto e adjacente em jogo: use a tangente.
poligono neutro: 0 0 6 0 6 4
segmento ambar: 6 0 6 4 | oposto @ 7.2 2
segmento ambar: 0 0 6 0 | adjacente @ 3 -0.7
```

## O quadro para guardar

| Função | Divisão | Lembrete |
| --- | --- | --- |
| seno | $\frac{\text{oposto}}{\text{hipotenusa}}$ | **S**, **O**, **H** |
| cosseno | $\frac{\text{adjacente}}{\text{hipotenusa}}$ | **C**, **A**, **H** |
| tangente | $\frac{\text{oposto}}{\text{adjacente}}$ | **T**, **O**, **A** |

O lembrete “**SOH CAH TOA**” é usado no mundo inteiro.

## O método

### 1. Marque o ângulo

O que o problema deu ou pede. Nunca o de $90°$.

### 2. Dê nome aos lados

Hipotenusa, oposto e adjacente. Veja [como](/conceitos/catetos-e-hipotenusa).

### 3. Circule dois

O que você conhece e o que você quer. Ignore o terceiro.

### 4. Escolha e resolva

A função que usa esses dois. Escreva a igualdade e isole a letra.

## Três exemplos, três funções

**A. Um cabo de 15 m prende o topo de um mastro ao chão, a $50°$. Qual é a altura do mastro?**

Conheço a hipotenusa, quero o oposto: **seno**.

```conta
Exemplo A, com o seno
\operatorname{sen} 50° = \frac{h}{15} | oposto sobre hipotenusa
h = 15 \cdot \operatorname{sen} 50° | multiplique os dois lados por 15
h \approx 15 \cdot 0,766 \approx 11,5 | 11,5 m: menor que o cabo, faz sentido
```

**B. No mesmo cabo, a que distância da base ele está preso?**

Conheço a hipotenusa, quero o adjacente: **cosseno**.

```conta
Exemplo B, com o cosseno
\cos 50° = \frac{d}{15} | adjacente sobre hipotenusa
d = 15 \cdot \cos 50° \approx 15 \cdot 0,643 \approx 9,6 | multiplique por 15: 9,6 m
11,5^2 + 9,6^2 \approx 224 \qquad 15^2 = 225 | os exemplos A e B juntos respeitam Pitágoras
```

**C. Um telhado avança 4 m e tem $35°$ de caimento. Quanto ele sobe?**

Conheço o adjacente, quero o oposto: **tangente**.

```conta
Exemplo C, com a tangente
\tg 35° = \frac{h}{4} | oposto sobre adjacente
h = 4 \cdot \tg 35° \approx 4 \cdot 0,700 | multiplique por 4
h \approx 2,8 | o telhado sobe 2,8 m
```

## Quando a letra fica embaixo

**Uma rampa sobe 1,2 m com $6°$ de inclinação. Quanto ela mede?**

O $c$ está embaixo. Ele e o seno **trocam de lugar**:

```conta
Tirar a letra de baixo
\operatorname{sen} 6° = \frac{1,2}{c} | oposto sobre hipotenusa
c \cdot \operatorname{sen} 6° = 1,2 | multiplique os dois lados por $c$
c = \frac{1,2}{\operatorname{sen} 6°} | divida pelo seno: a troca de lugar
c \approx \frac{1,2}{0,1045} \approx 11,5 | 11,5 m de rampa
```

## Quando falta o ângulo

**Uma escada de 5 m alcança 4 m. Que ângulo ela faz com o chão?**

Tenho o oposto e a hipotenusa: $\operatorname{sen} \theta = \frac{4}{5} = 0,8$. A pergunta virou: **que ângulo tem seno 0,8?** Na calculadora, é a tecla $\operatorname{sen}^{-1}$:

$$
\theta \approx 53,1°
$$

O tópico das [funções inversas](/conceitos/funcoes-trigonometricas-inversas) explica essa tecla.

> [!nao] Calculadora no modo errado
>
> Digite $\operatorname{sen} 30$. Se não der $0,5$, ela não está em **graus** (procure DEG). É a causa mais comum de resposta absurda.

## Confira sem refazer a conta

- A hipotenusa saiu **maior** que os dois catetos?
- O maior cateto está de frente para o maior ângulo agudo?
- Os dois ângulos agudos somam $90°$?
- Os lados respeitam Pitágoras?

## Indo mais fundo: resolver o triângulo inteiro

“Resolver” um triângulo é achar os três lados e os três ângulos. Em um retângulo, bastam **duas** informações além do ângulo reto, desde que uma delas seja um **lado**.

**Hipotenusa 10 e um ângulo de $37°$.**

- O outro ângulo: $90° - 37° = 53°$.
- O oposto: $10 \cdot \operatorname{sen} 37° \approx 6,0$.
- O adjacente: $10 \cdot \cos 37° \approx 8,0$.
- Conferindo: $6^2 + 8^2 = 100$.

Só com ângulos não dá: existem infinitos triângulos com os mesmos ângulos, um para cada zoom.

## Treine

**1.** Um ângulo mede $30°$, e o cateto encostado nele, 9. Qual função dá a hipotenusa?

> [!resposta] Ver a resposta
>
> Conheço o adjacente, 9, e quero a hipotenusa: **cosseno**.
>
> $\cos 30° = \frac{9}{c}$, então $c = \frac{9}{\cos 30°}$.
>
> $c \approx \frac{9}{0,866} \approx$ **10,4**.

**2.** Os catetos medem 5 e 5. Quanto medem os ângulos agudos?

> [!resposta] Ver a resposta
>
> Oposto e adjacente: $\tg\theta = \frac{5}{5} = 1$.
>
> O ângulo com tangente 1 é $45°$.
>
> O outro é $90° - 45° = 45°$: **$45°$ cada um**.

**3.** Hipotenusa 26 e um cateto 10. Preciso de seno ou cosseno para achar o outro cateto?

> [!resposta] Ver a resposta
>
> De **nenhum**. Com dois lados, use Pitágoras: $26^2 = 10^2 + x^2$.
>
> $x^2 = 676 - 100 = 576$.
>
> $x = \sqrt{576}$ = **24**.
