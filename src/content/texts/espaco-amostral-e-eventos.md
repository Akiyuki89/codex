> [!definicao]
>
> O **espaço amostral** $\Omega$ é o conjunto de **todos** os resultados possíveis de um experimento. Um **evento** é qualquer parte dele.

> [!analogia] O cardápio e o pedido
>
> O espaço amostral é o cardápio inteiro: tudo o que a cozinha pode servir. O evento é a sua condição: “algo com queijo”. Para saber a chance de um prato sorteado ter queijo, olhe o cardápio, marque os que têm queijo e conte. Quem erra aqui quase sempre esqueceu uma página do cardápio.

```figura
titulo: Dois dados: 36 resultados
plano: 0.2 7 0.2 7
altura: igual
eixos: nenhum
controle: s 2 12 7 1
leitura: soma {s}: {6-abs(s-7)} casos em 36, ou {100*(6-abs(s-7))/36}%
pontos neutro: 1 1 6
pontos neutro: 2 1 6
pontos neutro: 3 1 6
pontos neutro: 4 1 6
pontos neutro: 5 1 6
pontos neutro: 6 1 6
pontos ambar: s-k (abs(s-7)+s-7)/2+1 6-(abs(7-s)+7-s)/2
texto neutro: 6.7 0.5 | dado 1
texto neutro: 0.75 6.7 | dado 2
```

## As palavras

| Nome | O que é | No dado |
| --- | --- | --- |
| Experimento | o que se faz | lançar |
| Resultado | uma ponta | saiu 4 |
| Espaço $\Omega$ | todos | $\{1, 2, 3, 4, 5, 6\}$ |
| Evento | um pedaço | par: $\{2, 4, 6\}$ |

O evento **certo** é o próprio $\Omega$. O **impossível** é o conjunto vazio $\varnothing$.

## Operações com eventos

São as mesmas dos [conjuntos](/conceitos/conjuntos-e-operacoes):

| Escreve | Lê |
| --- | --- |
| $A \cup B$ | A **ou** B (ou os dois) |
| $A \cap B$ | A **e** B |
| $\bar{A}$ | A **não** acontece |

Quando $A \cap B = \varnothing$, os dois não acontecem juntos: são **mutuamente exclusivos**.

## A armadilha das duas moedas

**Lançando duas moedas, qual a chance de sair uma cara e uma coroa?**

Lista ingênua: “duas caras, duas coroas, uma de cada”. Três casos, então $\frac{1}{3}$? **Errado.**

Pinte uma moeda de azul e a outra de vermelho:

$$
\Omega = \{CC, CK, KC, KK\}
$$

“Uma de cada” acontece de **dois** jeitos. A chance é $\frac{2}{4} = 50\%$.

> [!sim] O truque da cor
>
> Imagine os objetos com cores diferentes, mesmo que sejam idênticos. As cores não mudam o sorteio e fazem cada linha da lista ter a mesma chance.

## Dois dados

**Qual soma sai mais?** A soma vai de 2 a 12, mas as chances são diferentes. Para somar 7: (1, 6), (2, 5), (3, 4), (4, 3), (5, 2), (6, 1). São 6 casos em 36.

$$
P(\text{soma } 7) = \frac{6}{36} = \frac{1}{6} \qquad P(\text{soma } 2) = \frac{1}{36}
$$

> [!atencao] A lista precisa ser justa
>
> “Somas de 2 a 12” é uma lista correta, mas os 11 itens **não** têm a mesma chance. Aí não se pode dividir por 11. A lista dos 36 pares é a que serve.

> [!nao] Nem todo espaço dá para listar
>
> O tempo até o ônibus chegar pode ser qualquer número. Não há como contar casos: mede-se comprimento ou área, como na [probabilidade geométrica](/conceitos/probabilidade-geometrica).

## Treine

**1.** Uma moeda e um dado: quantos resultados em $\Omega$?

> [!resposta] Ver a resposta
>
> $2 \cdot 6 = 12$.

**2.** Três filhos: chance de exatamente duas meninas (meio a meio)?

> [!resposta] Ver a resposta
>
> MMH, MHM, HMM em 8: $37{,}5\%$.

**3.** Dois dados: chance de soma 10 ou mais?

> [!resposta] Ver a resposta
>
> $3 + 2 + 1 = 6$ casos: $\frac{1}{6}$.
