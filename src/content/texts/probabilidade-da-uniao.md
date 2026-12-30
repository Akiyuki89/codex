> [!definicao]
>
> A probabilidade de $A$ **ou** $B$ (ou ambos) é

$$
P(A \cup B) = P(A) + P(B) - P(A \cap B)
$$

> [!analogia] Os dois tapetes na sala
>
> Um tapete cobre 50% do chão, outro cobre 40%. Quanto do chão está coberto? Se eles se sobrepõem em 15%, essa parte foi medida nos dois. São $50 + 40 - 15 = 75\%$. A chance é como o chão: conta a **área coberta**, e não a soma dos tapetes.

```figura
titulo: Afaste os tapetes e a união cresce
plano: 0 10 0 5
altura: 250
eixos: nenhum
controle: d 0 3 1.5 0.25
leitura: 40% + 30% − {10*(3-d)}% = {70-10*(3-d)}%
retangulo neutro: 0 0 10 5
retangulo verde: 1 0 4 5
retangulo lilas: 2+d 0 3 5
texto verde: 1.5 4.3 | A
texto lilas: 4.6+d 0.6 | B
```

## Passo a passo

**De um baralho de 52 cartas, qual a chance de sair um rei ou uma carta de copas?**

### 1. Reis

$\frac{4}{52}$

### 2. Copas

$\frac{13}{52}$

### 3. Os dois ao mesmo tempo

rei de copas: $\frac{1}{52}$

### 4. Junte

$\frac{4 + 13 - 1}{52} = \frac{16}{52} \approx 30{,}8\%$

## Quando basta somar

Se os dois **não podem** acontecer juntos, a interseção é zero:

$$
P(A \cup B) = P(A) + P(B)
$$

**Rei ou dama?** Nenhuma carta é as duas coisas: $\frac{4}{52} + \frac{4}{52} = \frac{8}{52}$.

## Três eventos

$$
P(A \cup B \cup C) = P(A) + P(B) + P(C)
$$

$$
-\,P(A \cap B) - P(A \cap C) - P(B \cap C)
$$

$$
+\,P(A \cap B \cap C)
$$

É a [inclusão e exclusão](/conceitos/inclusao-e-exclusao), com chances no lugar de quantidades.

> [!atencao] Previsão do fim de semana
>
> “50% de chance de chover no sábado e 50% no domingo. Então vai chover com 100%.” Somar sem tirar a interseção dá esse absurdo. Se os dias forem independentes, chover em algum deles tem 75%.

## Um limite que sempre vale

Sem saber a interseção, você ainda sabe que

$$
P(A \cup B) \le P(A) + P(B)
$$

Se cada uma de 10 peças falha com 1%, a chance de **alguma** falhar é **no máximo** 10%, mesmo que as falhas estejam ligadas. É a cota da união, muito usada quando não se conhece a dependência.

> [!nao] Qual “ou”?
>
> No dia a dia, “café ou chá?” pede um só. Na matemática, $A \cup B$ aceita os dois. Se o problema disser “**apenas um** dos dois”, tire a interseção duas vezes: $P(A) + P(B) - 2P(A \cap B)$.

## Treine

**1.** Um número de 1 a 20 é sorteado. Chance de ser par ou múltiplo de 5?

> [!resposta] Ver a resposta
>
> $\frac{10 + 4 - 2}{20} = 60\%$.

**2.** $P(A) = 0{,}3$, $P(B) = 0{,}5$, exclusivos. Quanto é $P(A \cup B)$?

> [!resposta] Ver a resposta
>
> $0{,}8$.

**3.** 70% usam ônibus, 50% metrô, 40% os dois. Chance de usar só um?

> [!resposta] Ver a resposta
>
> $0{,}7 + 0{,}5 - 0{,}8 = 0{,}4$.
