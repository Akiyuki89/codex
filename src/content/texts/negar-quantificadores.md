> [!definicao]
>
> $\neg\,\forall x\, P(x) \equiv \exists x\, \neg P(x)$ $\quad$ e $\quad$ $\neg\,\exists x\, P(x) \equiv \forall x\, \neg P(x)$. O “não” atravessa o quantificador e o **troca**.

> [!analogia] O irmão mentiroso
>
> “**Todo mundo** da minha sala tem celular!” Para provar que é exagero, a mãe não precisa achar uma sala inteira sem celular. Basta **uma** criança sem. O contrário de “todos têm” é “alguém não tem”. Já “**ninguém** tem” é outra história, bem mais forte.

```figura
titulo: Todos, alguém não, nenhum
plano: 0 10 0 6
altura: 250
eixos: nenhum
retangulo verde: 3.8 4.5 1.1 1
texto verde: 4.35 5 | V
retangulo verde: 4.9 4.5 1.1 1
texto verde: 5.45 5 | V
retangulo verde: 6 4.5 1.1 1
texto verde: 6.55 5 | V
retangulo verde: 7.1 4.5 1.1 1
texto verde: 7.65 5 | V
retangulo verde: 8.2 4.5 1.1 1
texto verde: 8.75 5 | V
retangulo verde: 3.8 2.7 1.1 1
texto verde: 4.35 3.2 | V
retangulo verde: 4.9 2.7 1.1 1
texto verde: 5.45 3.2 | V
retangulo erro: 6 2.7 1.1 1
texto erro: 6.55 3.2 | F
retangulo verde: 7.1 2.7 1.1 1
texto verde: 7.65 3.2 | V
retangulo verde: 8.2 2.7 1.1 1
texto verde: 8.75 3.2 | V
retangulo erro: 3.8 0.9 1.1 1
texto erro: 4.35 1.4 | F
retangulo erro: 4.9 0.9 1.1 1
texto erro: 5.45 1.4 | F
retangulo erro: 6 0.9 1.1 1
texto erro: 6.55 1.4 | F
retangulo erro: 7.1 0.9 1.1 1
texto erro: 7.65 1.4 | F
retangulo erro: 8.2 0.9 1.1 1
texto erro: 8.75 1.4 | F
texto verde: 1.8 5 | todos
texto ambar: 1.8 3.2 | alguém não
texto erro: 1.8 1.4 | nenhum
```

A segunda linha já desmente “todos”. A terceira também, mas ela é só **um** dos jeitos.

## A receita

Troque o quantificador e negue o miolo.

| Frase | Negação |
| --- | --- |
| Todo aluno passou | Algum aluno **não** passou |
| Algum ônibus atrasou | **Nenhum** ônibus atrasou |
| Todo número é par | Existe número ímpar |

## Por que troca

O “para todo” é um “e” gigante, e o “existe” é um “ou” gigante. É [De Morgan](/conceitos/leis-de-de-morgan) em fila:

$$
\neg\big(P(1) \land P(2) \land P(3)\big) \equiv \neg P(1) \lor \neg P(2) \lor \neg P(3)
$$

```conta
Com números: “todo $x$ em $\{1, 2, 3\}$ tem $x^2 < 9$”
P(1) = V, \quad P(2) = V, \quad P(3) = F | $1 < 9$, $4 < 9$, mas $9 < 9$ é falso
\forall x\, P(x) = V \land V \land F = F | a frase é falsa
\exists x\, \neg P(x) = F \lor F \lor V = V | a negação é verdadeira: achamos o 3
\forall x\, \neg P(x) = F \land F \land V = F | “ninguém cumpre” também é falsa: **não** é a negação
```

## Com o “se” no meio

Negue “todo cachorro late”:

### 1. Escreva

$\neg\,\forall x\,(C(x) \to L(x))$

### 2. Troque o quantificador

$\exists x\,\neg(C(x) \to L(x))$

### 3. Negue o “se”

$C \to L$ só é falsa com $C$ verdadeira e $L$ falsa, então $\neg(C \to L) \equiv C \land \neg L$:

$\exists x\,(C(x) \land \neg L(x))$

“Existe um cachorro que não late.” Isso mesmo: bastava um.

> [!atencao] “Nem todos” e “todos não”
>
> “**Nem todos** os alunos vieram”: alguém faltou. “Todos os alunos **não** vieram”: ninguém apareceu. A posição do “não” muda tudo.

> [!sim] Um teste rápido
>
> Uma frase e a sua negação nunca são verdadeiras juntas **nem falsas juntas**. “Todos passaram” e “ninguém passou” podem ser falsas juntas (metade passou). Então uma não é a negação da outra.

## Treine

**1.** Negue “todo político mente”.

> [!resposta] Ver a resposta
>
> $\neg\,\forall x\,(P(x) \to M(x)) \equiv \exists x\,(P(x) \land \neg M(x))$.
>
> Existe um político que **não** mente.

**2.** Negue “existe um número real cujo quadrado é negativo”.

> [!resposta] Ver a resposta
>
> $\neg\,\exists x\,(x^2 < 0) \equiv \forall x\,(x^2 \ge 0)$.
>
> Para todo real $x$, $x^2 \ge 0$. E é esta que é verdadeira.

**3.** Negue “nenhum aluno colou”.

> [!resposta] Ver a resposta
>
> “Nenhum colou” é $\forall x\,\neg C(x)$.
>
> Negue: $\exists x\,\neg\neg C(x) \equiv \exists x\, C(x)$. **Algum** aluno colou.
