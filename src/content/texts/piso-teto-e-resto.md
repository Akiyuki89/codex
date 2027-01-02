> [!definicao]
>
> O **piso**, $\lfloor x \rfloor$, é o maior inteiro que **não passa** de $x$. O **teto**, $\lceil x \rceil$, é o menor inteiro que **não fica abaixo**. O **resto** é o que sobra quando a divisão não fecha.

> [!analogia] O elevador e o prédio
>
> Você está na escada, entre o 3º e o 4º andar: em 3,6. O **piso** é o andar logo abaixo, 3. O **teto** é o de cima, 4. Se já está exatamente no 3º, os dois são o próprio 3. E não importa se está mais perto do 4: piso é sempre para **baixo**.

```figura
titulo: Uma escada com infinitos degraus
plano: -3 4 -3.4 4
altura: 280
passo: O piso segura o valor até o próximo inteiro, e então salta.
segmento verde: -2 -2 -1 -2
segmento verde: -1 -1 0 -1
segmento verde: 0 0 1 0
segmento verde: 1 1 2 1
segmento verde: 2 2 3 2
ponto verde: -2 -2
ponto verde: -1 -1
ponto verde: 0 0
ponto verde: 1 1
ponto verde: 2 2
aberto verde: -1 -2
aberto verde: 0 -1
aberto verde: 1 0
aberto verde: 2 1
aberto verde: 3 2
passo: O teto faz o mesmo, um degrau acima, com a bolinha cheia do outro lado.
segmento lilas: -2 -1 -1 -1
segmento lilas: -1 0 0 0
segmento lilas: 0 1 1 1
segmento lilas: 1 2 2 2
segmento lilas: 2 3 3 3
aberto lilas: -2 -1
aberto lilas: -1 0
aberto lilas: 0 1
aberto lilas: 1 2
aberto lilas: 2 3
ponto lilas: -1 -1
ponto lilas: 0 0
ponto lilas: 1 1
ponto lilas: 2 2
ponto lilas: 3 3
```

## Exemplos, inclusive os traiçoeiros

| $x$ | $\lfloor x \rfloor$ | $\lceil x \rceil$ |
| --- | --- | --- |
| $3,2$ | $3$ | $4$ |
| $3,9$ | $3$ | $4$ |
| $5$ | $5$ | $5$ |
| $-2,3$ | $\erro{-3}$ | $-2$ |

> [!nao] Piso não é “apagar as casas”
>
> Apagar as casas de $-2,3$ daria $-2$. Mas o piso vai para **baixo**, e abaixo de $-2,3$ está o $-3$. A diferença só aparece nos negativos, e por isso passa despercebida.

A definição, sem palavras:

$$
\lfloor x \rfloor = n \quad\Leftrightarrow\quad n \le x < n + 1
$$

Um liga-se ao outro: $\lceil x \rceil = -\lfloor -x \rfloor$. E o arredondamento comum, “para o mais próximo”, também sai do piso: $\left\lfloor x + \frac{1}{2} \right\rfloor$.

```conta
Conferir as duas
-\lfloor -3,2 \rfloor = -(-4) = 4 = \lceil 3,2 \rceil | no espelho, para baixo vira para cima
\lfloor 3,2 + 0,5 \rfloor = \lfloor 3,7 \rfloor = 3 | 3,2 arredonda para 3
\lfloor 3,7 + 0,5 \rfloor = \lfloor 4,2 \rfloor = 4 | 3,7 arredonda para 4: passou da metade
```

## Piso ou teto?

**130 pessoas vão em ônibus de 42 lugares. Quantos ônibus?**

$$
\frac{130}{42} \approx 3,1 \quad\Rightarrow\quad \lceil 3,1 \rceil = 4
$$

Ninguém fica no ponto: **teto**.

**Com R\$ 50, quantos lanches de R\$ 12 dá para comprar?**

$$
\frac{50}{12} \approx 4,17 \quad\Rightarrow\quad \lfloor 4,17 \rfloor = 4
$$

Não se compra um pedaço de lanche: **piso**.

## O resto

Divida 17 balas para 5 crianças. Cada uma leva 3, e **sobram 2**:

$$
17 = \underbrace{5}_{\text{divisor}} \cdot \underbrace{3}_{\text{quociente}} + \underbrace{\verde{2}}_{\text{resto}}
$$

Toda divisão de inteiros tem essa forma, e só uma resposta quando se exige que o resto seja **menor que o divisor e nunca negativo**:

$$
a = b \cdot q + \verde{r} \qquad\text{com}\qquad 0 \le \verde{r} < b
$$

O piso dá o quociente, e daí sai o resto:

$$
q = \left\lfloor \frac{a}{b} \right\rfloor \qquad\qquad r = a - b \cdot \left\lfloor \frac{a}{b} \right\rfloor
$$

A segunda sai da primeira linha: em $a = bq + r$, tire $bq$ dos dois lados.

```conta
Positivo e negativo
q = \left\lfloor \frac{17}{5} \right\rfloor = \lfloor 3,4 \rfloor = 3 | quantas vezes o 5 cabe inteiro no 17
r = 17 - 5 \cdot 3 = 2 | o que sobrou
q = \left\lfloor \frac{-17}{5} \right\rfloor = \lfloor -3,4 \rfloor = -4 | com $-17$, o piso vai para baixo
r = -17 - 5 \cdot (-4) = -17 + 20 = 3 | continua entre 0 e 4, como prometido
5 \cdot (-4) + 3 = -17 | prova
```

## Para que serve sobrar

O resto diz **em que ponto do ciclo** você está:

- **Dias da semana.** Hoje é terça. Que dia será daqui a 100 dias? $100 = 7 \cdot 14 + 2$. São 14 semanas inteiras, que não mudam nada, e **2 dias**: quinta.
- **Relógio.** Daqui a 50 horas, a partir das 9 h: o resto de 59 por 24 é 11. Serão 11 h.
- **Par ou ímpar.** Resto 0 ou 1 na divisão por 2.

```figura
titulo: O resto anda em círculos
plano: 0 14 -0.8 5
altura: 230
marcas: 1 1
passo: O resto da divisão por 5 sobe de 0 a 4.
segmento verde: 0 0 4 4
ponto verde: 0 0
ponto verde: 1 1
ponto verde: 2 2
ponto verde: 3 3
ponto verde: 4 4
passo: No 5, volta ao zero e recomeça.
segmento verde: 0 0 4 4
segmento verde: 5 0 9 4
segmento verde: 10 0 14 4
ponto verde: 0 0
ponto verde: 1 1
ponto verde: 2 2
ponto verde: 3 3
ponto verde: 4 4
ponto ambar: 5 0
ponto ambar: 6 1
ponto ambar: 7 2
ponto ambar: 8 3
ponto ambar: 9 4
ponto lilas: 10 0
ponto lilas: 11 1
ponto lilas: 12 2
ponto lilas: 13 3
ponto lilas: 14 4
```

Fazer contas só com os restos tem nome próprio: [aritmética modular](/conceitos/aritmetica-modular).

```conta
O relógio, passo a passo
9 + 50 = 59 | horas contadas desde a meia-noite
59 = 24 \cdot 2 + 11 | dois dias inteiros, que não mudam o ponteiro
r = 59 - 48 = 11 | sobram 11: serão 11 horas
```

## Indo mais fundo: contar múltiplos

Quantos números de 1 a 1.000 são divisíveis por 7? A cada 7, um:

$$
\left\lfloor \frac{1000}{7} \right\rfloor = \lfloor 142,86 \rfloor = 142
$$

O último é $7 \cdot 142 = 994$. O próximo, 1.001, já passou.

E por 3 **ou** por 5? Some e desconte quem conta duas vezes, os múltiplos de 15:

$$
\left\lfloor \frac{1000}{3} \right\rfloor + \left\lfloor \frac{1000}{5} \right\rfloor - \left\lfloor \frac{1000}{15} \right\rfloor = 333 + 200 - 66 = 467
$$

Outra pérola: com quantos **zeros** termina $100!$, o produto de 1 a 100? Cada zero vem de um par $2 \cdot 5$, e há 2 de sobra. Basta contar os fatores 5. Os múltiplos de 25 trazem dois:

$$
\left\lfloor \frac{100}{5} \right\rfloor + \left\lfloor \frac{100}{25} \right\rfloor = 20 + 4 = 24
$$

> [!atencao] O piso não se separa em soma
>
> $\lfloor 1,6 \rfloor + \lfloor 1,7 \rfloor = 2$, mas $\lfloor 1,6 + 1,7 \rfloor = 3$. As sobras podem se juntar e formar um inteiro.

## Treine

**1.** Calcule $\lfloor -7,01 \rfloor$, $\lceil -7,01 \rceil$ e $\lfloor \pi \rfloor$.

> [!resposta] Ver a resposta
>
> $-8 \le -7,01 < -7$: o piso é o de baixo, **$-8$**.
>
> O teto é o de cima, **$-7$**.
>
> $3 \le 3,14 < 4$: o piso de $\pi$ é **3**.

**2.** Uma página mostra 20 resultados. Quantas páginas são precisas para 173?

> [!resposta] Ver a resposta
>
> $\frac{173}{20} = 8,65$.
>
> Oito páginas mostram só 160: os 13 que sobram pedem mais uma. Teto.
>
> $\lceil 8,65 \rceil$ = **9 páginas**.

**3.** Uma luz pisca em ciclo: verde, amarelo, vermelho, e recomeça. Qual é a cor da 200ª piscada?

> [!resposta] Ver a resposta
>
> O ciclo tem 3 cores: $200 = 3 \cdot 66 + 2$.
>
> São 66 ciclos completos e mais 2 piscadas: verde, amarelo.
>
> Resto 2: a segunda cor, **amarelo**.
