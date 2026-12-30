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

$$
\operatorname{sen} 50° = \frac{h}{15} \quad\Rightarrow\quad h = 15 \cdot 0,766 \approx 11,5 \text{ m}
$$

**B. No mesmo cabo, a que distância da base ele está preso?**

Conheço a hipotenusa, quero o adjacente: **cosseno**.

$$
\cos 50° = \frac{d}{15} \quad\Rightarrow\quad d = 15 \cdot 0,643 \approx 9,6 \text{ m}
$$

**C. Um telhado avança 4 m e tem $35°$ de caimento. Quanto ele sobe?**

Conheço o adjacente, quero o oposto: **tangente**.

$$
\tg 35° = \frac{h}{4} \quad\Rightarrow\quad h = 4 \cdot 0,700 \approx 2,8 \text{ m}
$$

## Quando a letra fica embaixo

**Uma rampa sobe 1,2 m com $6°$ de inclinação. Quanto ela mede?**

$$
\operatorname{sen} 6° = \frac{1,2}{c}
$$

O $c$ está embaixo. Ele e o seno **trocam de lugar**:

$$
c = \frac{1,2}{\operatorname{sen} 6°} \approx \frac{1,2}{0,1045} \approx 11,5 \text{ m}
$$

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
> Adjacente e hipotenusa: **cosseno**. $c = \frac{9}{\cos 30°} \approx 10,4$.

**2.** Os catetos medem 5 e 5. Quanto medem os ângulos agudos?

> [!resposta] Ver a resposta
>
> $\tg \theta = 1$, então $45°$ cada um.

**3.** Hipotenusa 26 e um cateto 10. Preciso de seno ou cosseno para achar o outro cateto?

> [!resposta] Ver a resposta
>
> De nenhum. Com dois lados, use Pitágoras: $\sqrt{676 - 100} = 24$.
