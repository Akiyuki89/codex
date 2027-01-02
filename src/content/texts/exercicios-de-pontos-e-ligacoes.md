> [!analogia] A foto da festa
>
> Alguém diz: “aqui na festa, cada um dos 9 convidados conhece exatamente 3 outros”. Você nem olha a foto e responde: “impossível”. Cara de espanto geral. Seu truque: $9 \cdot 3 = 27$, e apertos de mão contados pelas duas pontas nunca dão um número ímpar.

## Um exercício feito do começo ao fim

Uma lista que não está nos exercícios: **existe um grafo simples com graus $(4, 3, 3, 2, 2, 2)$?**

```conta
Tirar o maior e ver o que sobra
4+3+3+2+2+2 = 16 | primeiro teste: soma par, e seriam 8 arestas; passou, mas isso ainda não garante
(\ambar{4}, 3, 3, 2, 2, 2) | tire o vértice de grau 4, ligado aos 4 seguintes
(2, 2, 1, 1, 2) | cada um desses 4 perde uma ligação; o último fica como estava
(\ambar{2}, 2, 2, 1, 1) | ponha em ordem e repita: o maior agora é 2
(1, 1, 1, 1) | os dois seguintes perderam uma ligação
\text{duas arestas soltas} | quatro graus 1 são dois pares: isso existe, e o grafo **existe**
4 + 2 + 2 = 8 | prova real: arestas tiradas em cada passo, no total previsto
```

## Fácil

**1.** Um grafo tem graus 3, 3, 2, 2, 2. Quantas arestas?

> [!resposta] Ver a resolução
>
> Cada aresta tem duas pontas, e é contada no grau de duas pessoas. Some e divida por 2:
>
> $$
> \frac{3 + 3 + 2 + 2 + 2}{2} = \frac{12}{2} = 6
> $$

**2.** Quantas arestas tem $K_6$?

> [!resposta] Ver a resolução
>
> Em $K_6$ cada um dos 6 vértices se liga aos outros 5. Cada aresta foi contada duas vezes:
>
> $$
> \frac{6 \cdot 5}{2} = 15
> $$

**3.** Quantas arestas tem $K_{4,5}$?

> [!resposta] Ver a resolução
>
> São dois lados, um com 4 e outro com 5. Cada um dos 4 se liga a todos os 5:
>
> $$
> 4 \cdot 5 = 20
> $$
>
> Aqui não se divide por 2: cada aresta foi contada só pelo lado do 4.

**4.** Um vértice de grau 0 se chama como?

> [!resposta] Ver a resolução
>
> Grau 0 é não ter nenhuma ligação: vértice **isolado**. Ele faz parte do grafo, mesmo sem aresta.

**5.** Em um grafo dirigido, 12 setas. Quanto soma o grau de entrada de todos?

> [!resposta] Ver a resolução
>
> Cada seta chega em um vértice, e só em um. Então ela conta 1 no grau de entrada de alguém.
>
> 12 setas: **12**. O grau de saída também soma 12.

## Médio

**6.** Dá para 7 computadores terem, cada um, exatamente 5 ligações com os outros?

> [!resposta] Ver a resolução
>
> Somariam $7 \cdot 5 = 35$. A soma dos graus é o dobro das ligações, e tem de ser par.
>
> 35 é ímpar: **não** dá. Haveria 17 ligações e meia.

**7.** Um grafo 3-regular tem 18 arestas. Quantos vértices?

> [!resposta] Ver a resolução
>
> Todos têm grau 3, e a soma dos graus é $3n$. Ela é o dobro das arestas:
>
> $$
> 3n = 2 \cdot 18 = 36
> $$
>
> $n = 12$.

**8.** Quantos grafos há com 4 vértices nomeados?

> [!resposta] Ver a resolução
>
> Entre 4 vértices há $\binom{4}{2} = 6$ pares. Cada par pode ter aresta ou não:
>
> $$
> 2^6 = 64
> $$

**9.** Os graus $(4, 1, 1, 1, 1)$ são de qual grafo?

> [!resposta] Ver a resolução
>
> A soma é 8, e são 4 arestas. Há 5 vértices, e o de grau 4 se liga a todos os outros quatro. Já são as 4 arestas.
>
> É a **estrela** com 4 pontas: um no centro, e quatro com só uma ligação.

**10.** Os graus $(5, 3, 3, 2, 1)$ podem ser de um grafo simples?

> [!resposta] Ver a resolução
>
> São 5 vértices. Em um grafo simples, um vértice se liga no máximo aos outros 4, uma vez cada.
>
> Um deles pede grau 5: **não** existe. (A soma, 14, é par, e não avisava.)

## Difícil

**11.** Um grafo de 10 vértices tem 40 arestas. Quantas faltam para ser completo?

> [!resposta] Ver a resolução
>
> Completo, com 10 vértices: $\frac{10 \cdot 9}{2} = 45$ arestas.
>
> $$
> 45 - 40 = 5
> $$

**12.** $C_6$ e $K_{3,3}$ são isomorfos?

> [!resposta] Ver a resolução
>
> Isomorfos têm de ter tudo igual: vértices, arestas, graus.
>
> Os dois têm 6 vértices. Mas $C_6$ tem 6 arestas, e $K_{3,3}$, $3 \cdot 3 = 9$.
>
> **Não** são.

**13.** Quantas arestas tem o hipercubo de dimensão 5?

> [!resposta] Ver a resolução
>
> Os vértices são as palavras de 5 bits: $2^5 = 32$. Os vizinhos de uma palavra são as que mudam um bit: 5 vizinhos.
>
> $$
> \frac{32 \cdot 5}{2} = \frac{160}{2} = 80
> $$
>
> Confira no cubo comum: $\frac{8 \cdot 3}{2} = 12$.

**14.** Em um grafo com 15 vértices, 8 têm grau ímpar **pelo menos**. Podem ser exatamente 9?

> [!resposta] Ver a resolução
>
> A soma dos graus é par. Os de grau par somam par. Então os de grau ímpar também têm de somar par.
>
> Uma soma de números ímpares só é par se a **quantidade** deles é par. 9 é ímpar: **não** podem ser exatamente 9.
>
> Podem ser 8, 10, 12 ou 14.

**15.** Existe um grafo simples com graus $(4, 4, 4, 2, 2)$?

> [!resposta] Ver a resolução
>
> São 5 vértices. Grau 4 é estar ligado a **todos** os outros.
>
> Há três assim. Então cada um dos dois restantes tem esses três como vizinhos: grau pelo menos 3.
>
> Mas a lista pede grau 2 para eles. **Não** existe.
>
> A soma, 16, é par. Passar no teste da soma é preciso, e não garante.

## Muito difícil

**16.** O **complemento** de $G$ tem as arestas que faltam em $G$. Ache um grafo de 5 vértices isomorfo ao próprio complemento.

> [!resposta] Ver a resolução
>
> **Quantas arestas?** $K_5$ tem 10. O grafo e o complemento dividem as 10, e são iguais em tudo: 5 cada um.
>
> **Tente o ciclo de 5**, $C_5$: os vizinhos de cada um são os do lado. No complemento, cada um se liga aos dois que **não** são do lado: 1–3, 3–5, 5–2, 2–4, 4–1.
>
> Siga: $1 \to 3 \to 5 \to 2 \to 4 \to 1$. É outro ciclo de 5.
>
> Resposta: **$C_5$**. No desenho, o pentágono vira a estrela de cinco pontas.

**17.** Prove que, se $G \cong \overline{G}$, então $n$ deixa resto 0 ou 1 na divisão por 4.

> [!resposta] Ver a resolução
>
> **Conte as arestas.** O completo tem $\frac{n(n - 1)}{2}$. $G$ e o complemento têm a mesma quantidade, e dividem esse total ao meio:
>
> $$
> \text{arestas de } G = \frac{n(n - 1)}{4}
> $$
>
> Isso é inteiro: 4 divide $n(n - 1)$.
>
> **Um dos dois leva o 4 inteiro.** $n$ e $n - 1$ são vizinhos: um é par e o outro é ímpar. O ímpar não ajuda com fatores 2. Então o par é múltiplo de 4.
>
> Se é $n$, o resto de $n$ por 4 é **0**. Se é $n - 1$, o resto de $n$ é **1**. $\blacksquare$
>
> Confira: $n = 5$ deixa 1, e o $C_5$ existe. Com $n = 6$ não há nenhum.

**18.** Prove que, em qualquer grupo de 6 pessoas, há 3 que se conhecem ou 3 que não se conhecem.

> [!resposta] Ver a resolução
>
> **Escolha uma pessoa**, Ana. Com cada um dos outros 5, ou ela se conhece, ou não se conhece. São 5 pessoas em 2 casos: pelo menos 3 caem no **mesmo**.
>
> Digamos que Ana conhece Beto, Caio e Duda. Olhe entre eles.
>
> **Algum par se conhece**, por exemplo Beto e Caio: Ana, Beto e Caio são um trio de conhecidos.
>
> **Nenhum par se conhece:** Beto, Caio e Duda são um trio de desconhecidos.
>
> Se Ana **não** conhecesse os três, o argumento seria o mesmo, trocando “conhece” por “não conhece”. $\blacksquare$
>
> É o número de Ramsey $R(3, 3) = 6$.

**19.** Mostre que com 5 pessoas isso pode falhar.

> [!resposta] Ver a resolução
>
> Um exemplo em que falha já mostra. Ponha cinco pessoas em roda, e cada uma conhece só as duas **vizinhas**: $C_5$.
>
> **Três que se conhecem?** Seria um triângulo dentro do ciclo de 5. Os dois vizinhos de alguém não são vizinhos entre si: não há.
>
> **Três que não se conhecem?** Seria um triângulo no complemento. Mas o complemento de $C_5$ é outro $C_5$ (exercício 16): também não há.
>
> Com 5 pode falhar; com 6, nunca.

**20.** Em uma festa de 5 casais, ninguém cumprimenta o próprio par. O anfitrião pergunta aos outros 9 quantas mãos apertaram e ouve nove respostas **diferentes**. Quantas mãos a esposa dele apertou?

> [!resposta] Ver a resolução
>
> **Que respostas são possíveis?** São 10 pessoas. Ninguém cumprimenta a si nem ao par: no máximo 8. Nove respostas diferentes: **0, 1, 2, …, 8**.
>
> **Quem disse 8** cumprimentou todos, menos o próprio par. Então todos os outros têm pelo menos 1, e quem disse **0** só pode ser o par dele. 8 e 0 são um casal.
>
> **Tire esse casal.** O do 8 apertou a mão de todos os que ficaram, e o do 0, de ninguém. Cada um que ficou perde 1: agora são 0 a 6, com 4 casais. É o mesmo problema.
>
> **Repita:** o antigo 7 com o antigo 1; 6 com 2; 5 com 3.
>
> Entre os nove que responderam, sobra o **4**, sem par. O par que falta é o do anfitrião, que não respondeu. Logo, é a esposa.
>
> $$
> 8{-}0,\quad 7{-}1,\quad 6{-}2,\quad 5{-}3,\quad \mathbf{4}
> $$
>
> Ela apertou **4** mãos.

## Errou algum? Volte aqui

- **1, 6, 7 e 14:** [Teorema do aperto de mãos](/conceitos/teorema-do-aperto-de-maos)
- **2, 3, 9, 12 e 13:** [Grafos famosos](/conceitos/grafos-famosos)
- **4, 10, 15 e 20:** [Grau de um vértice](/conceitos/grau-de-um-vertice)
- **5:** [Grafos dirigidos](/conceitos/grafos-dirigidos)
- **8, 11, 18 e 19:** [O que é um grafo](/conceitos/o-que-e-um-grafo)
- **16 e 17:** [Grafos isomorfos](/conceitos/grafos-isomorfos)
