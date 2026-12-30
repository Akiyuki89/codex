> [!definicao]
>
> Toda a probabilidade se apoia em **três regras**, os axiomas de Kolmogorov: (1) $P(A) \ge 0$; (2) $P(\Omega) = 1$; (3) se $A$ e $B$ não podem ocorrer juntos, $P(A \cup B) = P(A) + P(B)$.

> [!analogia] Um litro de água
>
> Imagine a chance como **um litro de água** repartido entre os resultados possíveis. Nenhum copo tem água negativa. A soma de todos os copos dá um litro. E, juntando dois copos separados, somam-se os volumes. As outras regras são só consequência de mexer com esse litro.

```figura
titulo: O que falta para 1
plano: -0.05 1.05 -0.5 1.6
altura: 200
eixos: nenhum
controle: p 0 1 0.3 0.05
leitura: P(A) = {p} e P(não A) = {1-p}: juntos, sempre 1
retangulo neutro: 0 0.3 1 0.8
retangulo verde: 0 0.3 p 0.8
segmento ambar: p 0.15 p 1.25
texto neutro: 0.5 -0.15 | verde: A. O resto: não A
```

## As propriedades

**1. Fica entre 0 e 1.** Sempre $0 \le P(A) \le 1$.

**2. Complementar:**

$$
P(\bar{A}) = 1 - P(A)
$$

Se chove com 30%, não chove com 70%.

**3. Impossível:** $P(\varnothing) = 0$.

**4. Dentro é menor:** se $A \subset B$, então $P(A) \le P(B)$.

**5. União:**

$$
P(A \cup B) = P(A) + P(B) - P(A \cap B)
$$

**6. Só A:**

$$
P(A \cap \bar{B}) = P(A) - P(A \cap B)
$$

**7. Leis de De Morgan:** “nem A nem B” é o contrário de “A ou B”:

$$
P(\bar{A} \cap \bar{B}) = 1 - P(A \cup B)
$$

## Exemplo com todas

**Em um condomínio, 60% têm cachorro, 30% têm gato e 20% têm os dois. Um morador é sorteado.**

### 1. Não tem cachorro

$1 - 0{,}6 = 0{,}4$

### 2. Tem algum dos dois

$0{,}6 + 0{,}3 - 0{,}2 = 0{,}7$

### 3. Só cachorro

$0{,}6 - 0{,}2 = 0{,}4$

### 4. Nenhum dos dois

$1 - 0{,}7 = 0{,}3$

> [!atencao] O detalhe que convence e engana
>
> “Lia ama plantas e é ativista. O que é mais provável: (a) ela é bancária; (b) ela é bancária **e** militante ambiental?” Quase todos dizem (b). Mas quem é (b) também é (a). A propriedade 4 garante: $P(b) \le P(a)$. História detalhada parece mais provável, e é **menos**.

## Um dado viciado

**Um dado tem o 6 com o dobro da chance dos outros. Quanto vale cada um?** Chame a chance comum de $x$:

$$
5x + 2x = 1 \quad\Rightarrow\quad x = \frac{1}{7}
$$

Então $P(6) = \frac{2}{7}$. A regra “tudo soma 1” resolve quando os casos não são iguais.

> [!sim] Alarme de erro
>
> Deu mais que 1 ou menos que 0? Pare. A conta está errada com certeza, e quase sempre é uma interseção contada duas vezes.

## Treine

**1.** $P(A) = 0{,}45$. Quanto é $P(\bar{A})$?

> [!resposta] Ver a resposta
>
> $0{,}55$.

**2.** $P(A) = 0{,}5$, $P(B) = 0{,}4$, $P(A \cup B) = 0{,}8$. Quanto é $P(A \cap B)$?

> [!resposta] Ver a resposta
>
> $0{,}5 + 0{,}4 - 0{,}8 = 0{,}1$.

**3.** É possível $P(A) = 0{,}7$, $P(B) = 0{,}6$ e os dois nunca juntos?

> [!resposta] Ver a resposta
>
> Não: somariam $1{,}3$. A interseção é de pelo menos $0{,}3$.
