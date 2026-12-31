> [!analogia] A chave mestra
>
> “Para toda porta existe uma chave” é um chaveiro cheio: cada porta com a sua. “Existe uma chave para toda porta” é **uma** chave só, que abre tudo: a mestra. As mesmas palavras, em outra ordem. Quem confunde as duas fica do lado de fora.

## Fácil

**1.** Nos naturais, $\exists x\,(x + 3 = 5)$ é verdade?

> [!resposta] Ver a resolução
>
> **Sim**: $x = 2$.

**2.** Nos reais, $\forall x\,(x^2 > 0)$ é verdade?

> [!resposta] Ver a resolução
>
> **Não**: $x = 0$ dá 0.

**3.** Negue: “todo cisne é branco”.

> [!resposta] Ver a resolução
>
> “**Existe** um cisne que **não** é branco.”

**4.** Negue: “existe aluno que tirou 10”.

> [!resposta] Ver a resolução
>
> “**Todo** aluno **não** tirou 10”, ou “ninguém tirou 10”.

**5.** $P(x)$: “$x$ é par e maior que 10”. Quanto vale $P(8)$? E $P(12)$?

> [!resposta] Ver a resolução
>
> **F** e **V**.

## Médio

**6.** Escreva com símbolos: “todo número par ao quadrado é par”.

> [!resposta] Ver a resolução
>
> $\forall n\,(\text{par}(n) \to \text{par}(n^2))$

**7.** Escreva com símbolos: “algum gato é preto”. Use “e” ou “se”?

> [!resposta] Ver a resolução
>
> $\exists x\,(\text{gato}(x) \land \text{preto}(x))$: com “existe”, use **e**.

**8.** Negue: “todo aluno que estuda passa”.

> [!resposta] Ver a resolução
>
> “Existe um aluno que **estuda e não passa**.”

**9.** Nos inteiros: $\forall x\,\exists y\,(x + y = 0)$. Verdade?

> [!resposta] Ver a resolução
>
> **Sim**: $y = -x$.

**10.** E $\exists y\,\forall x\,(x + y = 0)$?

> [!resposta] Ver a resolução
>
> **Não**: o mesmo $y$ teria de servir para $x = 1$ e $x = 2$.

## Difícil

**11.** Nos reais: $\forall x\,\exists y\,(xy = 1)$. Verdade?

> [!resposta] Ver a resolução
>
> **Não**: $x = 0$ não tem inverso.
>
> Com $x \ne 0$, passaria a valer.

**12.** Negue $\forall x\,\exists y\,(y > x)$ e diga qual das duas vale nos naturais.

> [!resposta] Ver a resolução
>
> $\exists x\,\forall y\,(y \le x)$: “existe um maior de todos”.
>
> Vale a **original**: não há maior natural.

**13.** “Todos os meus elefantes sabem voar”, disse quem não tem elefante. É verdade?

> [!resposta] Ver a resolução
>
> **Sim**, por falta de contraexemplo.
>
> $\forall x\,(\text{meu elefante}(x) \to \text{voa}(x))$ nunca tem o começo verdadeiro.

**14.** $\forall x\,(P(x) \lor Q(x))$ é o mesmo que $\forall x\,P(x) \lor \forall x\,Q(x)$?

> [!resposta] Ver a resolução
>
> **Não**.
>
> Todo natural é par **ou** ímpar; mas nem todos são pares, nem todos são ímpares.

**15.** E com $\land$?

> [!resposta] Ver a resolução
>
> **Sim**: “todos têm P e Q” é “todos têm P, e todos têm Q”.

## Muito difícil

**16.** Escreva com símbolos: “existe **exatamente um** $x$ com $P(x)$”.

> [!resposta] Ver a resolução
>
> $\exists x\,\big(P(x) \land \forall y\,(P(y) \to y = x)\big)$
>
> Há um, e quem mais tiver é ele mesmo.

**17.** Escreva a frase “não existe maior número primo” com $\forall$ e $\exists$.

> [!resposta] Ver a resolução
>
> $\forall p\,\big(\text{primo}(p) \to \exists q\,(\text{primo}(q) \land q > p)\big)$

**18.** Negue a definição de limite: $\forall \varepsilon > 0\;\exists \delta > 0\;\forall x\,(0 < |x - a| < \delta \to |f(x) - L| < \varepsilon)$.

> [!resposta] Ver a resolução
>
> Cada $\forall$ vira $\exists$, e o contrário; o “se” vira “e não”:
>
> $\exists \varepsilon > 0\;\forall \delta > 0\;\exists x\,(0 < |x - a| < \delta \;\land\; |f(x) - L| \ge \varepsilon)$
>
> “Há uma folga que nenhum aperto respeita.”

**19.** Em um bar **com gente**, prove: existe alguém tal que, **se ele bebe, todos bebem**.

> [!resposta] Ver a resolução
>
> Caso 1: todos bebem. Escolha qualquer um.
>
> Caso 2: alguém **não** bebe. Escolha esse: “se ele bebe…” tem começo falso, e é verdade.
>
> Parece mágica, e é só a tabela do “se”.

**20.** $A(x, y)$: “$x$ admira $y$”. Em um conjunto de 3 pessoas, quantas relações satisfazem $\forall x\,\exists y\,A(x, y)$?

> [!resposta] Ver a resolução
>
> Cada pessoa escolhe um conjunto **não vazio** de admirados: $2^3 - 1 = 7$.
>
> $7^3 = 343$

## Errou algum? Volte aqui

- **1, 2, 6, 7, 13, 14 e 15:** [Para todo e existe](/conceitos/quantificadores)
- **3, 4 e 8:** [Negar para todo e existe](/conceitos/negar-quantificadores)
- **5:** [Predicados](/conceitos/predicados)
- **9, 10, 11, 12, 17, 18 e 20:** [Um quantificador dentro do outro](/conceitos/quantificadores-aninhados)
- **16:** [Existência e unicidade](/conceitos/existencia-e-unicidade)
- **19:** [Se… então](/conceitos/se-entao)
