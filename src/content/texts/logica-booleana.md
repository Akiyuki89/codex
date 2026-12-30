> [!definicao]
>
> **Lógica booleana** é a matemática das frases que só podem ser **verdadeiras** (V) ou **falsas** (F). Ela diz como juntar essas frases e como negá-las sem mudar o sentido.

> [!analogia] A porta com duas trancas
>
> Uma porta com duas trancas só abre se a primeira **e** a segunda estiverem destrancadas. Uma casa com duas portas é diferente: você entra se a da frente **ou** a dos fundos abrir. O **e** exige tudo. O **ou** aceita qualquer uma.

```figura
titulo: E, OU e NÃO em dois círculos
plano: 0 10 0 6
altura: igual
eixos: nenhum
passo: Dentro do círculo A, a frase A é verdadeira. Dentro do B, a frase B é.
circulo verde: 3.7 3 2.3
circulo lilas: 6.3 3 2.3
texto verde: 2.6 3 | A
texto lilas: 7.4 3 | B
passo: A e B: só a parte do meio, onde as duas valem.
circulo neutro: 3.7 3 2.3
circulo neutro: 6.3 3 2.3
poligono ambar: 5.00 1.10 5.38 1.42 5.67 1.82 5.88 2.27 5.99 2.75 5.99 3.25 5.88 3.73 5.67 4.18 5.38 4.58 5.00 4.90 4.62 4.58 4.33 4.18 4.12 3.73 4.01 3.25 4.01 2.75 4.12 2.27 4.33 1.82 4.62 1.42
texto ambar: 5 3 | A e B
passo: A ou B: tudo o que está em pelo menos um dos círculos.
disco ambar: 3.7 3 2.3
disco ambar: 6.3 3 2.3
texto ambar: 5 3 | A ou B
passo: Não A: tudo o que ficou fora do círculo A.
retangulo ambar: 0.1 0.1 9.8 5.8
circulo erro: 3.7 3 2.3
texto erro: 3.7 3 | A
texto ambar: 8.3 0.8 | não A
```

## Os símbolos

Cada operação tem um sinal próprio, que você vai encontrar em qualquer livro:

| Nome | Sinal | Lê-se | É verdadeira quando |
| --- | --- | --- | --- |
| conjunção | $A \land B$ | A **e** B | as duas são |
| disjunção | $A \lor B$ | A **ou** B | pelo menos uma é |
| negação | $\lnot A$ | **não** A | $A$ é falsa |

O “ou” da matemática é generoso: se as duas forem verdadeiras, também vale. É o “leite ou açúcar?” do café, em que dá para pedir os dois.

## A tabela-verdade

Com duas frases, só existem quatro situações possíveis. A **tabela-verdade** lista todas:

| $A$ | $B$ | $A \land B$ | $A \lor B$ |
| --- | --- | --- | --- |
| V | V | V | V |
| V | F | F | V |
| F | V | F | V |
| F | F | F | F |

Com três frases, são $2 \cdot 2 \cdot 2 = 8$ linhas. Com $n$ frases, são $2^n$.

## Negar é onde todo mundo erra

A mãe pergunta: “você arrumou a cama **e** lavou a louça?”. Você responde “não”. O que falta fazer? Talvez a cama, talvez a louça, talvez as duas. **Pelo menos uma** não foi feita.

Essa ideia tem nome: **leis de De Morgan**. Ao negar, negue cada parte e **troque o conector**.

$$
\lnot(A \land B) = \lnot A \lor \lnot B
$$

$$
\lnot(A \lor B) = \lnot A \land \lnot B
$$

Dá para provar a primeira pela tabela. Se as duas colunas são iguais em todas as linhas, e não existe outra linha, a igualdade está provada:

| $A$ | $B$ | $\lnot(A \land B)$ | $\lnot A \lor \lnot B$ |
| --- | --- | --- | --- |
| V | V | F | F |
| V | F | V | V |
| F | V | V | V |
| F | F | V | V |

> [!nao] Negar pela metade
>
> O contrário de “ter **mais** de 18 anos” não é “ter **menos** de 18”. Quem tem exatamente 18 ficou de fora. A negação de $x > 18$ é $x \le 18$.

## Se… então

“**Se** chove, **então** a rua molha” se escreve $A \Rightarrow B$. Essa promessa só é quebrada de um jeito: **choveu e a rua não molhou**.

| $A$ | $B$ | $A \Rightarrow B$ |
| --- | --- | --- |
| V | V | V |
| V | F | **F** |
| F | V | V |
| F | F | V |

A terceira linha costuma incomodar. Se não choveu e a rua está molhada, alguém pode ter lavado a calçada. A promessa falava só dos dias de chuva, então continua de pé.

> [!atencao] A volta não vem de graça
>
> De “se chove, molha” **não** dá para concluir “se molhou, choveu”. Dá para concluir “se **não** molhou, então **não** choveu”. Essa última forma se chama **contrapositiva** e vale sempre: $A \Rightarrow B$ é o mesmo que $\lnot B \Rightarrow \lnot A$.

Quando a ida e a volta valem, escreve-se $A \Leftrightarrow B$ e se lê “A **se, e somente se**, B”.

## Para todo e existe

Frases sobre muitas coisas ao mesmo tempo usam dois sinais:

- **$\forall$ (para todo):** “todo aluno passou”. Um único reprovado derruba a frase.
- **$\exists$ (existe):** “existe um aluno que passou”. Um único aprovado basta.

Negar um troca pelo outro: o contrário de “**todos** passaram” é “**existe** alguém que não passou”.

$$
\lnot(\forall x,\ P(x)) = \exists x,\ \lnot P(x)
$$

## Treine

**1.** Negue a frase: “o pastel é de queijo ou a bebida é gelada”.

> [!resposta] Ver a resposta
>
> O “ou” vira “e”, e cada parte é negada: “o pastel **não** é de queijo **e** a bebida **não** é gelada”.

**2.** Uma placa diz: “se for menor de idade, precisa de acompanhante”. Uma adulta entrou sozinha. Ela descumpriu a regra?

> [!resposta] Ver a resposta
>
> Não. A primeira parte é falsa, porque ela não é menor. Nesse caso, a frase $A \Rightarrow B$ é verdadeira, e a regra foi respeitada.

**3.** Qual é a contrapositiva de “se é gato, então tem bigode”?

> [!resposta] Ver a resposta
>
> “Se **não** tem bigode, então **não** é gato.” Inverta a ordem e negue as duas partes.
