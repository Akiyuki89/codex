> [!definicao]
>
> O **mapa de Karnaugh** é a tabela-verdade arrumada em um quadro em que casas **vizinhas** diferem em **um só bit**. Grupos de 1 vizinhos viram pedaços simplificados da fórmula.

> [!analogia] O caça-palavras
>
> A tabela-verdade é o texto corrido: as repetições estão lá, mas ninguém vê. O mapa é o mesmo texto em quadradinhos, e você sai circulando blocos com o lápis. Quanto maior o círculo, mais letras somem.

```figura
titulo: Um grupo de 4 e um grupo de 2
plano: 0 10 0 5.4
altura: 240
eixos: nenhum
passo: O mapa: A nas linhas, B e C nas colunas.
texto neutro: 1.4 4.8 | A \ BC
texto neutro: 3.4 4.8 | 00
texto neutro: 5 4.8 | 01
texto neutro: 6.6 4.8 | 11
texto neutro: 8.2 4.8 | 10
texto neutro: 1.6 3.5 | 0
texto neutro: 1.6 1.8 | 1
retangulo neutro: 2.6 2.6 1.6 1.7
texto neutro: 3.4 3.45 | 0
retangulo neutro: 4.2 2.6 1.6 1.7
texto neutro: 5 3.45 | 1
retangulo neutro: 5.8 2.6 1.6 1.7
texto neutro: 6.6 3.45 | 1
retangulo neutro: 7.4 2.6 1.6 1.7
texto neutro: 8.2 3.45 | 0
retangulo neutro: 2.6 0.9 1.6 1.7
texto neutro: 3.4 1.75 | 1
retangulo neutro: 4.2 0.9 1.6 1.7
texto neutro: 5 1.75 | 1
retangulo neutro: 5.8 0.9 1.6 1.7
texto neutro: 6.6 1.75 | 1
retangulo neutro: 7.4 0.9 1.6 1.7
texto neutro: 8.2 1.75 | 0
passo: Grupo de 4: as colunas do meio. Só C fica igual. Dá C.
texto neutro: 1.4 4.8 | A \ BC
texto neutro: 3.4 4.8 | 00
texto neutro: 5 4.8 | 01
texto neutro: 6.6 4.8 | 11
texto neutro: 8.2 4.8 | 10
texto neutro: 1.6 3.5 | 0
texto neutro: 1.6 1.8 | 1
retangulo neutro: 2.6 2.6 1.6 1.7
texto neutro: 3.4 3.45 | 0
retangulo verde: 4.2 2.6 1.6 1.7
texto verde: 5 3.45 | 1
retangulo verde: 5.8 2.6 1.6 1.7
texto verde: 6.6 3.45 | 1
retangulo neutro: 7.4 2.6 1.6 1.7
texto neutro: 8.2 3.45 | 0
retangulo neutro: 2.6 0.9 1.6 1.7
texto neutro: 3.4 1.75 | 1
retangulo verde: 4.2 0.9 1.6 1.7
texto verde: 5 1.75 | 1
retangulo verde: 5.8 0.9 1.6 1.7
texto verde: 6.6 1.75 | 1
retangulo neutro: 7.4 0.9 1.6 1.7
texto neutro: 8.2 1.75 | 0
passo: Grupo de 2: embaixo, à esquerda. A = 1 e B = 0. Dá A e não B.
texto neutro: 1.4 4.8 | A \ BC
texto neutro: 3.4 4.8 | 00
texto neutro: 5 4.8 | 01
texto neutro: 6.6 4.8 | 11
texto neutro: 8.2 4.8 | 10
texto neutro: 1.6 3.5 | 0
texto neutro: 1.6 1.8 | 1
retangulo neutro: 2.6 2.6 1.6 1.7
texto neutro: 3.4 3.45 | 0
retangulo neutro: 4.2 2.6 1.6 1.7
texto neutro: 5 3.45 | 1
retangulo neutro: 5.8 2.6 1.6 1.7
texto neutro: 6.6 3.45 | 1
retangulo neutro: 7.4 2.6 1.6 1.7
texto neutro: 8.2 3.45 | 0
retangulo ambar: 2.6 0.9 1.6 1.7
texto ambar: 3.4 1.75 | 1
retangulo ambar: 4.2 0.9 1.6 1.7
texto ambar: 5 1.75 | 1
retangulo neutro: 5.8 0.9 1.6 1.7
texto neutro: 6.6 1.75 | 1
retangulo neutro: 7.4 0.9 1.6 1.7
texto neutro: 8.2 1.75 | 0
```

## A ordem estranha das colunas

Repare: $00, 01, \mathbf{11}, \mathbf{10}$. O 11 vem **antes** do 10 para que vizinhos mudem um bit só. De 01 a 10 mudariam dois. Essa ordem se chama **código Gray**.

## As regras do jogo

1. Só circule **uns**.
2. O grupo é um retângulo com 1, 2, 4, 8… casas.
3. Faça o **maior** grupo possível.
4. Pode repetir casa em mais de um grupo.
5. A borda direita **encosta** na esquerda, e a de cima na de baixo.
6. Pare quando todo 1 estiver em algum grupo.

## Ler um grupo

Olhe quais letras **não mudam** dentro do grupo. As que mudam somem.

- No grupo de 4: $A$ muda, $B$ muda, $C$ é sempre 1. Resultado: $C$.
- No grupo de 2: $C$ muda, $A = 1$, $B = 0$. Resultado: $A\overline{B}$.

$$
\text{saída} = C + A\overline{B}
$$

A receita da [forma normal](/conceitos/formas-normais) teria dado cinco pedaços de três letras. Ficaram dois.

## Por que funciona

Duas casas vizinhas diferem em uma letra: $AB\overline{C} + ABC = AB(\overline{C} + C) = AB$. Circular dois 1 vizinhos **é** pôr em evidência. Quatro é fazer isso duas vezes.

> [!nao] Até onde vai
>
> Com 4 letras, o mapa é $4 \times 4$ e ainda cabe no olho. Com 5 ou 6, já dói. Acima disso, quem faz é o computador, com outros métodos.

> [!sim] Tanto faz
>
> Às vezes uma combinação nunca acontece (um dado não dá 7). Marque com X e use como 1 se ajudar a aumentar um grupo.

## Treine

**1.** Um grupo de 8 casas em um mapa de 4 letras dá um pedaço com quantas letras?

> [!resposta] Ver a resposta
>
> **Uma**. Cada vez que o grupo dobra, some uma letra: 4, 3, 2, 1.

**2.** No mapa de $B$, $C$ (colunas 00, 01, 11, 10), as colunas 00 e 10 são vizinhas?

> [!resposta] Ver a resposta
>
> **Sim**, pela borda. O que não muda: $C = 0$. Dá $\overline{C}$.

**3.** Por que não vale um grupo de 3?

> [!resposta] Ver a resposta
>
> Porque só se some uma letra **inteira** de cada vez, e isso junta 2, 4, 8 casas.
