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

## Passo a passo

**Um dado e uma moeda. Chance de 6 e cara?**

### 1. Um muda o outro?

não: independentes

### 2. Multiplique

$\frac{1}{6} \cdot \frac{1}{2} = \frac{1}{12}$

## Como testar

Pegue a tabela e compare dois números.

**De 200 alunos, 80 fazem música, 50 fazem inglês e 20 fazem os dois. São independentes?**

### 1. Se fossem

$\frac{80}{200} \cdot \frac{50}{200} = 0{,}4 \cdot 0{,}25 = 0{,}10$

### 2. O que é de fato

$\frac{20}{200} = 0{,}10$

### 3. Compare

iguais: independentes

Se fossem 35 os que fazem os dois, daria $0{,}175 \ne 0{,}10$: quem faz música faria inglês com mais frequência.

## Com e sem reposição

**Devolvendo a carta**, dois ases têm chance $\frac{4}{52} \cdot \frac{4}{52}$: a segunda vez é igual à primeira, e há independência.

**Sem devolver**, é $\frac{4}{52} \cdot \frac{3}{51}$: o segundo sorteio depende do primeiro.

Em uma população enorme, a diferença some. Tirar 1000 pessoas de 200 milhões “sem devolver” é quase o mesmo que devolver.

## Muitos independentes

$$
P(\text{todos}) = p_1 \cdot p_2 \cdots p_n
$$

**Um sistema passa por 5 serviços, cada um no ar 99,9% do tempo.** Todos no ar: $0{,}999^5 \approx 99{,}5\%$. Cada peça a mais **derruba** o total.

> [!atencao] A multiplicação que condenou inocente
>
> Na Inglaterra, em 1999, uma mãe foi condenada porque dois bebês morreram. O perito multiplicou a chance de uma morte súbita por ela mesma e chegou a “1 em 73 milhões”. Só que mortes na mesma família **não são independentes**: genética e ambiente são os mesmos. A condenação foi anulada em 2003.

> [!nao] Aos pares não basta
>
> Lance duas moedas. A: a primeira é cara. B: a segunda é cara. C: as duas são iguais. Cada par é independente, mas, sabendo A e B, o C é certo. Para três eventos, exija também que o trio seja o produto dos três: aqui, $\frac{1}{4} \ne \frac{1}{8}$.

## Treine

**1.** $P(A) = 0{,}3$ e $P(B) = 0{,}2$, independentes. Quanto é $P(A \cup B)$?

> [!resposta] Ver a resposta
>
> $0{,}3 + 0{,}2 - 0{,}06 = 0{,}44$.

**2.** Um casal acerta um prêmio com 10% e 20%, sem se ajudar. Chance de ninguém acertar?

> [!resposta] Ver a resposta
>
> $0{,}9 \cdot 0{,}8 = 72\%$.

**3.** Se A e B são independentes, “não A” e B também são?

> [!resposta] Ver a resposta
>
> São. Se saber de B não muda a chance de A, também não muda a de não A.
