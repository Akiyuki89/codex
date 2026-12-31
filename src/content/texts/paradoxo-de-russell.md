> [!definicao]
>
> **Paradoxo de Russell:** seja $R$ o conjunto de todos os conjuntos que **não** são elementos de si mesmos. $R$ é elemento de $R$? Se é, não é. Se não é, é. Logo, **$R$ não pode existir**.

> [!analogia] O barbeiro da vila
>
> Em uma vila, o barbeiro faz a barba de **todos** os que não fazem a própria barba, e **só** deles. Quem faz a barba do barbeiro? Se ele faz, é alguém que faz a própria, então não pode fazer. Se não faz, então é um dos que ele **tem** de fazer. A vila tem um defeito: esse barbeiro não existe.

```figura
titulo: A resposta dá voltas
plano: 0 10 0 5
altura: 220
eixos: nenhum
retangulo verde: 0.4 1.6 3.4 1.6 | R está em R
retangulo erro: 6.2 1.6 3.4 1.6 | R não está
seta ambar: 2.1 3.4 7.9 3.4
seta ambar: 7.9 1.4 2.1 1.4
texto ambar: 5 4 | então não está
texto ambar: 5 0.8 | então está
```

## Passo a passo

Alguns conjuntos não estão dentro de si mesmos. O conjunto dos gatos não é um gato. Outros pareceriam estar: o “conjunto de todas as ideias” seria uma ideia.

$$
R = \{x \mid x \notin x\}
$$

- **Suponha $R \in R$.** Então $R$ cumpre a regra de entrada: $R \notin R$. Contradição.
- **Suponha $R \notin R$.** Então ele cumpre a regra, e deveria estar: $R \in R$. Contradição.

Não há terceira opção. O erro está antes: em achar que $R$ é um conjunto.

## O susto

Até 1901, acreditava-se que **qualquer descrição** formava um conjunto. Gottlob Frege tinha passado anos construindo a matemática inteira sobre essa ideia. O segundo volume da obra estava na gráfica quando chegou uma carta de Bertrand Russell com este paradoxo. Frege acrescentou um apêndice admitindo que a base tinha caído.

## O conserto

As regras de hoje (chamadas ZFC) não deixam dizer “o conjunto de tudo que…”. Só se pode **recortar** de um conjunto que já existe:

$$
\{x \in A \mid P(x)\}
$$

“Os $x$ **de dentro de $A$** com a propriedade $P$.” Com isso, o paradoxo vira um teorema tranquilo: **não existe o conjunto de todos os conjuntos**.

> [!sim] O mesmo truque, em outros lugares
>
> “Esta frase é falsa.” A [diagonal de Cantor](/conceitos/diagonal-de-cantor). A prova de Turing de que nenhum programa decide se todo programa para. Em todos, algo fala **de si mesmo** com um “não” no meio.

> [!nao] Paradoxo não é piada
>
> Ele mostrou que uma definição que parecia inocente era impossível. Definir bem é trabalho sério.

## Treine

**1.** “O catálogo de todos os catálogos que não citam a si mesmos” deve citar a si mesmo?

> [!resposta] Ver a resposta
>
> O mesmo paradoxo: se cita, não deveria; se não cita, deveria. Esse catálogo **não existe**.

**2.** $\{x \in \mathbb{N} \mid x > 5\}$ tem perigo de paradoxo?

> [!resposta] Ver a resposta
>
> **Não**: recorta de um conjunto que já existe.

**3.** Troque a vila: o barbeiro mora em **outra** cidade. Há paradoxo?

> [!resposta] Ver a resposta
>
> **Não**: a regra só fala dos moradores, e ele não é um.
