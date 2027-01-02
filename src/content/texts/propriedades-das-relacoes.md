> [!definicao]
>
> Uma relação $R$ em $A$ é **reflexiva** se $a\,R\,a$ para todo $a$; **simétrica** se $a\,R\,b$ obriga $b\,R\,a$; **transitiva** se $a\,R\,b$ e $b\,R\,c$ obrigam $a\,R\,c$.

> [!analogia] Três perguntas em uma festa
>
> “Você se **conhece**?” Claro: reflexiva. “Se eu te conheço, você me conhece?” Em geral, sim: simétrica. “Se eu conheço a Ana e a Ana conhece o Beto, eu conheço o Beto?” Nem sempre! Conhecer **não** é transitivo. Já “ser mais alto” é: se eu passo a Ana e ela passa o Beto, eu passo o Beto.

```figura
titulo: O que cada uma exige
plano: 0 10 0 5
altura: 220
eixos: nenhum
passo: Simétrica: toda seta tem a volta.
seta verde: 3.5 2.53 6.45 2.53
seta ambar: 6.5 2.27 3.55 2.27
disco verde: 3 2.4 0.5 | a
disco verde: 7 2.4 0.5 | b
passo: Transitiva: dois passos pedem o atalho.
seta verde: 3.37 2.73 4.59 3.83
seta verde: 5.37 3.87 6.59 2.77
seta ambar: 3.5 2.4 6.45 2.4
disco verde: 3 2.4 0.5 | a
disco verde: 7 2.4 0.5 | c
disco verde: 5 4.2 0.5 | b
```

## A quarta: antissimétrica

Se $a\,R\,b$ e $b\,R\,a$, então $a = b$. Em outras palavras: ida e volta **só** consigo mesmo. É o caso de $\le$: se $a \le b$ e $b \le a$, são iguais.

> [!atencao] Antissimétrica não é “não simétrica”
>
> A igualdade é as duas coisas ao mesmo tempo! E “gosta de” costuma não ser nem uma nem outra.

## Teste em relações conhecidas

| Relação | Refl. | Sim. | Trans. |
| --- | --- | --- | --- |
| $=$ | sim | sim | sim |
| $<$ | não | não | sim |
| $\le$ | sim | não | sim |
| divide | sim | não | sim |
| irmão de | não | sim | não |

“Irmão de” não é transitiva? Eu sou irmão da Ana, a Ana é irmã **minha**. Pela regra, eu seria irmão de mim.

E a linha “divide”, demonstrada para números positivos:

```conta
“Divide” é transitiva
b = a \cdot m | $a$ divide $b$
c = b \cdot n | $b$ divide $c$
c = a \cdot (mn) | troque $b$: $a$ divide $c$
3 \mid 6 \;\text{ e }\; 6 \mid 24 \Rightarrow 3 \mid 24 | com números: $24 = 3 \cdot 8$
```

```conta
“Divide” é antissimétrica
b = a \cdot m, \quad a = b \cdot n | ida e volta: um divide o outro
a = a \cdot m \cdot n | troque $b$ na segunda
mn = 1 | divida por $a$, que não é zero
m = n = 1 \Rightarrow a = b | entre inteiros positivos, só $1 \cdot 1$ dá 1
```

Não é simétrica: 2 divide 6, e 6 não divide 2.

## Ver na tabela de 0 e 1

- **Reflexiva:** a diagonal é toda de 1.
- **Simétrica:** a tabela é igual ao seu reflexo na diagonal.
- **Transitiva:** esta não salta aos olhos; confira os caminhos de dois passos.

## Como derrubar

Todas começam com “para todo”. Então **um** [contraexemplo](/conceitos/contraexemplo) basta. “Mora a menos de 1 km de” é transitiva? Três casas em fila, a 800 m uma da outra: a primeira está perto da segunda, a segunda da terceira, e a primeira a 1,6 km da terceira. **Não.**

> [!sim] Relação vazia
>
> Em um conjunto não vazio, a relação sem nenhum par é simétrica e transitiva (nada a desmente), mas não é reflexiva.

## Treine

**1.** “Tem a mesma altura que” tem quais propriedades?

> [!resposta] Ver a resposta
>
> Ana tem a altura de Ana. Se Ana tem a de Beto, Beto tem a de Ana. Se Ana $=$ Beto e Beto $=$ Caio, Ana $=$ Caio.
>
> **Reflexiva, simétrica e transitiva**.

**2.** “É pai de” é transitiva?

> [!resposta] Ver a resposta
>
> **Não**: o pai do meu pai é meu avô.

**3.** $R = \{(1, 1), (2, 2), (1, 2)\}$ em $\{1, 2, 3\}$ é reflexiva?

> [!resposta] Ver a resposta
>
> Seria preciso ter $(1, 1)$, $(2, 2)$ e $(3, 3)$.
>
> Falta $(3, 3)$: **não** é.
