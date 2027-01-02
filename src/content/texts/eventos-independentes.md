> [!definicao]
>
> $A$ e $B$ são **independentes** quando $P(A \mid B) = P(A)$. É o mesmo que dizer:

$$
P(A \cap B) = P(A) \cdot P(B)
$$

> [!analogia] A moeda e a chuva
>
> Sua moeda deu cara. A chance de chover amanhã mudou? Não. Um não sabe do outro. Agora: o vizinho saiu com guarda-chuva. A chance de chover mudou? Mudou, porque ele deve ter visto a previsão. O vizinho **não causa** a chuva, mas carrega informação sobre ela. Independência é isso: **nenhuma informação**.

```figura
titulo: Independência é um corte reto
plano: -0.04 1.04 -0.04 1.04
altura: igual
eixos: nenhum
controle: a 0.1 0.9 0.6 0.1
controle: b 0.1 0.9 0.5 0.1
leitura: P(A) = {a}, P(B) = {b}, os dois juntos: {a*b}
retangulo neutro: 0 0 1 1
retangulo verde: 0 0 a 1
retangulo lilas: 0 0 1 b
texto verde: a/2 0.95 | A
texto lilas: 0.95 b/2 | B
texto ambar: a/2 b/2 | A e B
```

## Por que as duas frases dizem o mesmo

```conta
Da informação à multiplicação
P(A \mid B) = \frac{P(A \cap B)}{P(B)} | a fórmula da condicional
\frac{P(A \cap B)}{P(B)} = P(A) | independência: saber de $B$ não muda a chance de $A$
P(A \cap B) = P(A) \cdot P(B) | multiplique os dois lados por $P(B)$
```

## Passo a passo

**Um dado e uma moeda. Chance de 6 e cara?**

### 1. Um muda o outro?

não: independentes

### 2. Multiplique

$\frac{1}{6} \cdot \frac{1}{2} = \frac{1}{12}$

```conta
Conferir pela lista
2 \cdot 6 = 12 | os pares possíveis: C1 a C6 e K1 a K6
C6 | o par que serve: 1 caso
P = \frac{1}{12} = \frac{1}{6} \cdot \frac{1}{2} | contando ou multiplicando, dá igual
```

## Como testar

Pegue a tabela e compare dois números.

**De 200 alunos, 80 fazem música, 50 fazem inglês e 20 fazem os dois. São independentes?**

### 1. Se fossem

$\frac{80}{200} \cdot \frac{50}{200} = 0{,}4 \cdot 0{,}25 = 0{,}10$

### 2. O que é de fato

$\frac{20}{200} = 0{,}10$

### 3. Compare

iguais: independentes

```conta
O mesmo teste, com a condicional
P(\text{inglês}) = \frac{50}{200} = 0,25 | em toda a escola
P(\text{inglês} \mid \text{música}) = \frac{20}{80} = 0,25 | olhando apenas para os 80 da música
0,25 = 0,25 | fazer música não diz nada sobre o inglês: independentes
```

Se fossem 35 os que fazem os dois, daria $\frac{35}{200} = 0{,}175 \ne 0{,}10$. Entre os da música, $\frac{35}{80} \approx 44\%$ fariam inglês, bem mais que os 25% da escola: aí não haveria independência.

## Com e sem reposição

**Devolvendo a carta**, dois ases têm chance $\frac{4}{52} \cdot \frac{4}{52}$: a segunda vez é igual à primeira, e há independência.

**Sem devolver**, é $\frac{4}{52} \cdot \frac{3}{51}$: o segundo sorteio depende do primeiro.

Em uma população enorme, a diferença some. Tirar 1000 pessoas de 200 milhões “sem devolver” é quase o mesmo que devolver.

## Muitos independentes

$$
P(\text{todos}) = p_1 \cdot p_2 \cdots p_n
$$

**Um sistema passa por 5 serviços, cada um no ar 99,9% do tempo.** Todos no ar: $0{,}999^5 \approx 99{,}5\%$. Cada peça a mais **derruba** o total.

```conta
Cinco serviços em fila
0,999 \cdot 0,999 \approx 0,998 | dois no ar ao mesmo tempo
0,999^5 \approx 0,995 | os cinco no ar
(1 - 0,995) \cdot 365 \approx 1,8 | fora do ar: quase 2 dias por ano, contra 0,4 dia de um serviço sozinho
```

> [!atencao] A multiplicação que condenou inocente
>
> Na Inglaterra, em 1999, uma mãe foi condenada porque dois bebês morreram. O perito multiplicou a chance de uma morte súbita por ela mesma e chegou a “1 em 73 milhões”. Só que mortes na mesma família **não são independentes**: genética e ambiente são os mesmos. A condenação foi anulada em 2003.

> [!nao] Aos pares não basta
>
> Lance duas moedas. A: a primeira é cara. B: a segunda é cara. C: as duas são iguais. Cada par é independente, mas, sabendo A e B, o C é certo. Para três eventos, exija também que o trio seja o produto dos três: aqui, $\frac{1}{4} \ne \frac{1}{8}$.

```conta
As duas moedas: $\{CC, CK, KC, KK\}$
P(A) = P(B) = P(C) = \frac{2}{4} = \frac{1}{2} | cada evento tem 2 dos 4 casos
P(A \cap B) = P(A \cap C) = P(B \cap C) = \frac{1}{4} | cada par acontece em um caso: CC
\frac{1}{2} \cdot \frac{1}{2} = \frac{1}{4} | aos pares, a multiplicação funciona
P(A \cap B \cap C) = \frac{1}{4} | os três juntos: também em CC
\frac{1}{2} \cdot \frac{1}{2} \cdot \frac{1}{2} = \frac{1}{8} \ne \frac{1}{4} | em trio, não funciona
```

## Treine

**1.** $P(A) = 0{,}3$ e $P(B) = 0{,}2$, independentes. Quanto é $P(A \cup B)$?

> [!resposta] Ver a resposta
>
> Independentes: $P(A \cap B) = 0{,}3 \cdot 0{,}2 = 0{,}06$.
>
> Agora a união:
>
> $$
> 0{,}3 + 0{,}2 - 0{,}06 = 0{,}44
> $$

**2.** Um casal acerta um prêmio com 10% e 20%, sem se ajudar. Chance de ninguém acertar?

> [!resposta] Ver a resposta
>
> Um erra com $1 - 0{,}1 = 0{,}9$, e o outro, com $1 - 0{,}2 = 0{,}8$.
>
> $$
> 0{,}9 \cdot 0{,}8 = 0{,}72 = 72\%
> $$

**3.** Se A e B são independentes, “não A” e B também são?

> [!resposta] Ver a resposta
>
> São. Se saber de B não muda a chance de A, também não muda a de não A.
>
> Na conta: $P(\bar{A} \cap B) = P(B) - P(A)P(B)$, que é B sem a parte que tem A.
>
> $$
> = P(B) \cdot [1 - P(A)] = P(B) \cdot P(\bar{A})
> $$
>
> O produto apareceu: independentes.
