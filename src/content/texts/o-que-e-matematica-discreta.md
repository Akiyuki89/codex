> [!definicao]
>
> A **matemática discreta** estuda coisas **separadas umas das outras**, que dá para contar: números inteiros, pessoas, passos, ligações, frases verdadeiras ou falsas.

> [!analogia] A escada e a rampa
>
> Em uma **rampa**, você para onde quiser: em 1 metro, em 1,37, em qualquer ponto. Em uma **escada**, você está no degrau 3 ou no 4, e nunca no meio. O Cálculo é a matemática da rampa. A matemática discreta é a matemática da escada.

```figura
titulo: Contínuo e discreto
plano: -0.5 9 -0.5 4.8
altura: 210
eixos: nenhum
segmento verde: 0 0.4 3.6 3.6
texto verde: 1.8 4.3 | rampa: contínuo
segmento ambar: 5 0.4 5.9 0.4
segmento ambar: 5.9 0.4 5.9 1.4
segmento ambar: 5.9 1.4 6.8 1.4
segmento ambar: 6.8 1.4 6.8 2.4
segmento ambar: 6.8 2.4 7.7 2.4
segmento ambar: 7.7 2.4 7.7 3.4
segmento ambar: 7.7 3.4 8.6 3.4
texto ambar: 6.8 4.3 | escada: discreto
```

## Contar ou medir?

| Discreto | Contínuo |
| --- | --- |
| Quantos alunos vieram | Quanto cada um pesa |
| Quantos cliques | Quanto tempo na página |
| O número de um ônibus | A distância que ele anda |

O teste: **existe algo no meio?** Entre 1,70 m e 1,71 m cabe 1,705 m, então altura é contínua. Entre 3 e 4 filhos não cabe nada: discreto.

## O que tem neste módulo

- **Lógica:** quando uma frase é verdadeira e o que dá para concluir dela.
- **Demonstrações:** como ter certeza de algo para infinitos casos.
- **Conjuntos, relações e funções:** como agrupar e ligar coisas.
- **Recursão:** definir o grande usando o pequeno.
- **Grafos e árvores:** pontos e ligações, de mapas a redes sociais.

> [!sim] Por que a computação ama este assunto
>
> Um computador só guarda zeros e uns, anda de instrução em instrução e nunca está “entre” duas. Tudo nele é escada. Quem entende matemática discreta entende o que um programa pode, e o que não pode, fazer.

> [!nao] Discreto aqui não é “quem fala baixo”
>
> “Discreto” vem de **separado**. Não confunda com a pessoa discreta.

## Um gostinho

Em uma festa com 5 pessoas, todas se cumprimentam uma vez. Quantos apertos de mão?

```conta
Contar os apertos de mão
4 | quantas pessoas cada uma cumprimenta: todas menos ela mesma
5 \cdot 4 = 20 | cinco pessoas, quatro apertos cada
\frac{20}{2} = 10 | cada aperto foi contado **duas** vezes, uma por pessoa
```

```conta
Conferindo por outro caminho
4 | a primeira pessoa cumprimenta as outras quatro
3 | a segunda já cumprimentou a primeira: faltam três
2, \quad 1, \quad 0 | a terceira, a quarta e a quinta
4 + 3 + 2 + 1 + 0 = 10 | deu o mesmo número
```

Com $n$ pessoas, a primeira conta vira $\frac{n(n - 1)}{2}$. Repare que não existe “7,5 apertos de mão”: a resposta é sempre um número inteiro.

Você acabou de contar as ligações de um [grafo](/conceitos/o-que-e-um-grafo).

## Treine

**1.** A temperatura da sala é discreta ou contínua? E o número de cadeiras?

> [!resposta] Ver a resposta
>
> Temperatura: **contínua**. Cadeiras: **discreto**.

**2.** Um relógio digital que só mostra horas e minutos mostra o tempo de um jeito discreto ou contínuo?

> [!resposta] Ver a resposta
>
> **Discreto**: pula de 10:41 para 10:42. O tempo de verdade é contínuo; o que o relógio mostra, não.

**3.** E se fossem 8 pessoas na festa?

> [!resposta] Ver a resposta
>
> Cada uma cumprimenta 7, e são 8 pessoas: $8 \cdot 7 = 56$.
>
> Cada aperto foi contado duas vezes: $\frac{56}{2} =$ **$28$**.
