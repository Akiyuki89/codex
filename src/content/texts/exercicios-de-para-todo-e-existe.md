> [!analogia] A chave mestra
>
> “Para toda porta existe uma chave” é um chaveiro cheio: cada porta com a sua. “Existe uma chave para toda porta” é **uma** chave só, que abre tudo: a mestra. As mesmas palavras, em outra ordem. Quem confunde as duas fica do lado de fora.

## Um exercício feito do começo ao fim

Uma frase que não está na lista: **nos inteiros, $\exists y\,\forall x\,(xy = y)$ é verdade? E $\forall x\,\exists y\,(xy = 1)$?**

```conta
Quem escolhe primeiro
\exists y\,\forall x\,(xy = y) | aqui o $y$ é escolhido **antes**, e tem de servir para todo $x$
y = 0:\quad x \cdot 0 = 0 | tente o zero: dá certo com qualquer $x$
\verde{\text{verdadeira}} | “existe” se prova mostrando **um**
\forall x\,\exists y\,(xy = 1) | agora o $x$ vem primeiro, e o $y$ pode mudar com ele
x = 2:\quad 2y = 1 | procure um $x$ que atrapalhe
y = \frac{1}{2} | não é inteiro: para $x = 2$ nenhum $y$ serve
\erro{\text{falsa}} | “para todo” se derruba com **um** contraexemplo
```

## Fácil

**1.** Nos naturais, $\exists x\,(x + 3 = 5)$ é verdade?

> [!resposta] Ver a resolução
>
> “Existe” pede um exemplo. Resolva: $x + 3 = 5$ dá $x = 2$, que é natural.
>
> **Sim**: $x = 2$ serve, e um já chega.

**2.** Nos reais, $\forall x\,(x^2 > 0)$ é verdade?

> [!resposta] Ver a resolução
>
> “Para todo” cai com um contraexemplo. Quase todo $x$ funciona: o quadrado é positivo. Teste o zero:
>
> $$
> 0^2 = 0
> $$
>
> Zero não é maior que zero: **não** é verdade. Com $\ge$ no lugar de $>$, seria.

**3.** Negue: “todo cisne é branco”.

> [!resposta] Ver a resolução
>
> Para desmentir “todos”, um que escape já serve. O $\forall$ vira $\exists$, e o que se diz é negado:
>
> “**Existe** um cisne que **não** é branco.”
>
> “Nenhum cisne é branco” exagera.

**4.** Negue: “existe aluno que tirou 10”.

> [!resposta] Ver a resolução
>
> Para desmentir “existe”, é preciso olhar todos. O $\exists$ vira $\forall$, e o que se diz é negado:
>
> “**Todo** aluno **não** tirou 10”. Em português comum: “ninguém tirou 10”.

**5.** $P(x)$: “$x$ é par e maior que 10”. Quanto vale $P(8)$? E $P(12)$?

> [!resposta] Ver a resolução
>
> Ponha o número no lugar do $x$ e confira as duas exigências.
>
> $P(8)$: é par, mas não é maior que 10: **F**.
>
> $P(12)$: é par e maior que 10: **V**.

## Médio

**6.** Escreva com símbolos: “todo número par ao quadrado é par”.

> [!resposta] Ver a resolução
>
> “Todo número par” quer dizer: para todo $n$, **se** ele é par, então algo vale.
>
> $$
> \forall n\,(\text{par}(n) \to \text{par}(n^2))
> $$
>
> Com “e” no lugar do “se”, a frase diria que todos os números são pares.

**7.** Escreva com símbolos: “algum gato é preto”. Use “e” ou “se”?

> [!resposta] Ver a resolução
>
> “Algum gato é preto” diz que há uma coisa que é gato **e** é preta:
>
> $$
> \exists x\,(\text{gato}(x) \land \text{preto}(x))
> $$
>
> Com “se”, a frase seria verdade só por existir um cachorro: começo falso. Com “existe”, use **e**.

**8.** Negue: “todo aluno que estuda passa”.

> [!resposta] Ver a resolução
>
> Em símbolos: $\forall x\,(E(x) \to P(x))$.
>
> O $\forall$ vira $\exists$. O “se” negado vira “começo e não fim”:
>
> $$
> \exists x\,(E(x) \land \neg P(x))
> $$
>
> “Existe um aluno que **estuda e não passa**.”

**9.** Nos inteiros: $\forall x\,\exists y\,(x + y = 0)$. Verdade?

> [!resposta] Ver a resolução
>
> O $y$ vem depois, e pode depender do $x$. Dado $x$, resolva $x + y = 0$: $y = -x$, que é inteiro.
>
> **Sim**. Para $x = 5$, $y = -5$; para $x = -2$, $y = 2$.

**10.** E $\exists y\,\forall x\,(x + y = 0)$?

> [!resposta] Ver a resolução
>
> Agora o $y$ vem primeiro: **um só**, para todos os $x$.
>
> Para $x = 1$, ele teria de ser $-1$. Para $x = 2$, teria de ser $-2$. Não pode ser os dois.
>
> **Não**. Trocar a ordem trocou a frase.

## Difícil

**11.** Nos reais: $\forall x\,\exists y\,(xy = 1)$. Verdade?

> [!resposta] Ver a resolução
>
> Dado $x$, resolva $xy = 1$: $y = \frac{1}{x}$. Isso funciona para quase todos.
>
> Para $x = 0$: $0 \cdot y = 0$, e nunca dá 1.
>
> **Não** é verdade. Com “para todo $x \ne 0$”, passaria a valer.

**12.** Negue $\forall x\,\exists y\,(y > x)$ e diga qual das duas vale nos naturais.

> [!resposta] Ver a resolução
>
> Passe a negação da esquerda para a direita, trocando cada símbolo; no fim, negue $y > x$, que vira $y \le x$:
>
> $$
> \exists x\,\forall y\,(y \le x)
> $$
>
> Ela diz que existe um número maior ou igual a todos.
>
> **Qual vale nos naturais?** Dado $x$, o $y = x + 1$ é maior. Vale a **original**: não há maior natural.

**13.** “Todos os meus elefantes sabem voar”, disse quem não tem elefante. É verdade?

> [!resposta] Ver a resolução
>
> Em símbolos: $\forall x\,(\text{meu elefante}(x) \to \text{voa}(x))$.
>
> Para ser falsa, seria preciso mostrar um elefante dele que não voa. Ele não tem nenhum.
>
> O começo do “se” é sempre falso, e o “se” é sempre V. **Sim**, é verdade, por falta de contraexemplo.
>
> E “todos os meus elefantes são cor-de-rosa” também é. Sobre o que não existe, qualquer “todos” vale.

**14.** $\forall x\,(P(x) \lor Q(x))$ é o mesmo que $\forall x\,P(x) \lor \forall x\,Q(x)$?

> [!resposta] Ver a resolução
>
> Procure um exemplo que separe as duas. Nos naturais, seja $P$ “é par” e $Q$ “é ímpar”.
>
> **A primeira:** todo natural é par ou ímpar. V.
>
> **A segunda:** todos são pares, ou todos são ímpares. Nenhuma das duas partes vale: F.
>
> **Não** são iguais. Na primeira, cada um escolhe o seu lado. Na segunda, todos têm de escolher o mesmo.

**15.** E com $\land$?

> [!resposta] Ver a resolução
>
> **Sim.** Mostre nos dois sentidos.
>
> Se cada $x$ tem $P$ e $Q$, então cada $x$ tem $P$, e cada $x$ tem $Q$.
>
> Se todos têm $P$, e todos têm $Q$, tome um $x$ qualquer: ele tem os dois.
>
> “Todos são altos e fortes” é “todos são altos, e todos são fortes”. O “e” não dá escolha, e por isso nada se perde.

## Muito difícil

**16.** Escreva com símbolos: “existe **exatamente um** $x$ com $P(x)$”.

> [!resposta] Ver a resolução
>
> São duas exigências.
>
> **Existe um:** $\exists x\,P(x)$.
>
> **Não há outro:** quem tiver $P$ é esse mesmo: $\forall y\,(P(y) \to y = x)$.
>
> Junte as duas sobre o mesmo $x$:
>
> $$
> \exists x\,\big(P(x) \land \forall y\,(P(y) \to y = x)\big)
> $$
>
> Há quem abrevie como $\exists! x\,P(x)$.

**17.** Escreva a frase “não existe maior número primo” com $\forall$ e $\exists$.

> [!resposta] Ver a resolução
>
> “Não existe maior primo” quer dizer: dado qualquer primo, há outro maior. O outro depende do primeiro, e vem depois.
>
> $$
> \forall p\,\big(\text{primo}(p) \to \exists q\,(\text{primo}(q) \land q > p)\big)
> $$
>
> Com “para todo” usou-se o “se”; com “existe”, o “e”. É a combinação de sempre.

**18.** Negue a definição de limite: $\forall \varepsilon > 0\;\exists \delta > 0\;\forall x\,(0 < |x - a| < \delta \to |f(x) - L| < \varepsilon)$.

> [!resposta] Ver a resolução
>
> Leve o $\neg$ da esquerda para a direita, uma casa por vez.
>
> $\forall \varepsilon$ vira $\exists \varepsilon$. $\exists \delta$ vira $\forall \delta$. $\forall x$ vira $\exists x$.
>
> O “se… então” vira “começo **e não** fim”. E não ser menor é ser maior ou igual:
>
> $$
> \exists \varepsilon > 0\;\forall \delta > 0\;\exists x
> $$
>
> $$
> 0 < \lvert x - a \rvert < \delta \;\land\; \lvert f(x) - L \rvert \ge \varepsilon
> $$
>
> “Há uma folga que nenhum aperto respeita”: por mais perto que se chegue de $a$, aparece um $x$ que foge.

**19.** Em um bar **com gente**, prove: existe alguém tal que, **se ele bebe, todos bebem**.

> [!resposta] Ver a resolução
>
> O “tal que” deixa **escolher** a pessoa, depois de olhar o bar. Há dois casos.
>
> **Todos bebem.** Escolha qualquer um. “Se ele bebe, todos bebem” tem fim verdadeiro: V. (É aqui que se usa que o bar tem gente.)
>
> **Alguém não bebe.** Escolha esse. O começo, “ele bebe”, é falso. Um “se” com começo falso é V.
>
> Nos dois casos há uma pessoa que serve. Provado.
>
> Parece dizer que alguém manda nos outros, e não diz: o “se” da lógica não fala de causa.

**20.** $A(x, y)$: “$x$ admira $y$”. Em um conjunto de 3 pessoas, quantas relações satisfazem $\forall x\,\exists y\,A(x, y)$?

> [!resposta] Ver a resolução
>
> **Uma pessoa por vez.** “Para todo $x$ existe $y$” diz que cada um admira pelo menos um.
>
> Uma pessoa pode admirar qualquer conjunto das 3: $2^3 = 8$. Tire o vazio:
>
> $$
> 8 - 1 = 7
> $$
>
> **As três pessoas** escolhem sem depender umas das outras: $7 \cdot 7 \cdot 7 = 343$.
>
> Conta também quem admira a si mesmo, porque a frase não proíbe.

## Errou algum? Volte aqui

- **1, 2, 6, 7, 13, 14 e 15:** [Para todo e existe](/conceitos/quantificadores)
- **3, 4 e 8:** [Negar para todo e existe](/conceitos/negar-quantificadores)
- **5:** [Predicados](/conceitos/predicados)
- **9, 10, 11, 12, 17, 18 e 20:** [Um quantificador dentro do outro](/conceitos/quantificadores-aninhados)
- **16:** [Existência e unicidade](/conceitos/existencia-e-unicidade)
- **19:** [Se… então](/conceitos/se-entao)
