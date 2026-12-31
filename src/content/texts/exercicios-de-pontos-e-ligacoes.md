> [!analogia] A foto da festa
>
> Alguém diz: “aqui na festa, cada um dos 9 convidados conhece exatamente 3 outros”. Você nem olha a foto e responde: “impossível”. Cara de espanto geral. Seu truque: $9 \cdot 3 = 27$, e apertos de mão contados pelas duas pontas nunca dão um número ímpar.

## Fácil

**1.** Um grafo tem graus 3, 3, 2, 2, 2. Quantas arestas?

> [!resposta] Ver a resolução
>
> $\frac{12}{2} = 6$

**2.** Quantas arestas tem $K_6$?

> [!resposta] Ver a resolução
>
> **15**

**3.** Quantas arestas tem $K_{4,5}$?

> [!resposta] Ver a resolução
>
> **20**

**4.** Um vértice de grau 0 se chama como?

> [!resposta] Ver a resolução
>
> **Isolado**.

**5.** Em um grafo dirigido, 12 setas. Quanto soma o grau de entrada de todos?

> [!resposta] Ver a resolução
>
> **12**

## Médio

**6.** Dá para 7 computadores terem, cada um, exatamente 5 ligações com os outros?

> [!resposta] Ver a resolução
>
> $35$ é ímpar: **não**.

**7.** Um grafo 3-regular tem 18 arestas. Quantos vértices?

> [!resposta] Ver a resolução
>
> $3n = 36$: **12**

**8.** Quantos grafos há com 4 vértices nomeados?

> [!resposta] Ver a resolução
>
> $2^6 = 64$

**9.** Os graus $(4, 1, 1, 1, 1)$ são de qual grafo?

> [!resposta] Ver a resolução
>
> A **estrela** com 4 pontas.

**10.** Os graus $(5, 3, 3, 2, 1)$ podem ser de um grafo simples?

> [!resposta] Ver a resolução
>
> São 5 vértices, e o grau máximo é 4: **não**.

## Difícil

**11.** Um grafo de 10 vértices tem 40 arestas. Quantas faltam para ser completo?

> [!resposta] Ver a resolução
>
> $45 - 40 = 5$

**12.** $C_6$ e $K_{3,3}$ são isomorfos?

> [!resposta] Ver a resolução
>
> **Não**: 6 arestas contra 9.

**13.** Quantas arestas tem o hipercubo de dimensão 5?

> [!resposta] Ver a resolução
>
> 32 vértices de grau 5: $\frac{160}{2} = 80$

**14.** Em um grafo com 15 vértices, 8 têm grau ímpar **pelo menos**. Podem ser exatamente 9?

> [!resposta] Ver a resolução
>
> **Não**: a quantidade de ímpares é par.

**15.** Existe um grafo simples com graus $(4, 4, 4, 2, 2)$?

> [!resposta] Ver a resolução
>
> Os três de grau 4 se ligam a **todos**.
>
> Então cada um dos outros tem ao menos 3 vizinhos.
>
> **Não** existe.

## Muito difícil

**16.** O **complemento** de $G$ tem as arestas que faltam em $G$. Ache um grafo de 5 vértices isomorfo ao próprio complemento.

> [!resposta] Ver a resolução
>
> As arestas teriam de ser metade de 10: 5.
>
> $C_5$: o complemento é a estrela de cinco pontas, que também é um ciclo de 5.

**17.** Prove que, se $G \cong \overline{G}$, então $n$ deixa resto 0 ou 1 na divisão por 4.

> [!resposta] Ver a resolução
>
> As arestas são metade de $\frac{n(n-1)}{2}$: $4$ divide $n(n - 1)$.
>
> $n$ e $n - 1$ não são ambos pares, então 4 divide **um** deles. $\blacksquare$

**18.** Prove que, em qualquer grupo de 6 pessoas, há 3 que se conhecem ou 3 que não se conhecem.

> [!resposta] Ver a resolução
>
> Escolha Ana. Dos outros 5, ao menos 3 estão no **mesmo caso** com ela; digamos, ela conhece os três.
>
> Se dois deles se conhecem, com Ana fazem um trio de conhecidos.
>
> Se não, os três são um trio de desconhecidos. $\blacksquare$ (É o número de Ramsey $R(3, 3) = 6$.)

**19.** Mostre que com 5 pessoas isso pode falhar.

> [!resposta] Ver a resolução
>
> Ponha as cinco em roda, cada uma conhecendo só as **vizinhas**: $C_5$.
>
> $C_5$ não tem triângulo, e o complemento, que também é $C_5$, não tem.

**20.** Em uma festa de 5 casais, ninguém cumprimenta o próprio par. O anfitrião pergunta aos outros 9 quantas mãos apertaram e ouve nove respostas **diferentes**. Quantas mãos a esposa dele apertou?

> [!resposta] Ver a resolução
>
> As respostas são 0 a 8. Quem deu 8 cumprimentou todos, menos o par: o par dele é o **0**.
>
> Tire esse casal: todos perdem 1, e o raciocínio se repete com 7 e 1, 6 e 2, 5 e 3.
>
> Sobra o **4**, que não tem par entre os nove: é a esposa. **4**

## Errou algum? Volte aqui

- **1, 6, 7 e 14:** [Teorema do aperto de mãos](/conceitos/teorema-do-aperto-de-maos)
- **2, 3, 9, 12 e 13:** [Grafos famosos](/conceitos/grafos-famosos)
- **4, 10, 15 e 20:** [Grau de um vértice](/conceitos/grau-de-um-vertice)
- **5:** [Grafos dirigidos](/conceitos/grafos-dirigidos)
- **8, 11, 18 e 19:** [O que é um grafo](/conceitos/o-que-e-um-grafo)
- **16 e 17:** [Grafos isomorfos](/conceitos/grafos-isomorfos)
