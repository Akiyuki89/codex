> [!definicao]
>
> A **falácia do apostador** é achar que, em lançamentos independentes, um resultado que saiu muito vai sair menos em seguida, para “compensar”.

$$
P(\text{cara} \mid \text{cinco caras antes}) = \frac{1}{2}
$$

> [!analogia] A moeda sem caderno
>
> Para compensar, a moeda teria de **anotar** o que saiu e depois cumprir a dívida no ar. Ela não tem caderno. Cada vez que sobe, é a primeira vez da vida dela. Quem anota é você.

```figura
titulo: O excesso não some, ele fica pequeno perto do total
plano: -12 212 0.38 1.06
altura: 260
marcas: 50 0.1
controle: n 5 200 20 5
leitura: 5 caras seguidas e depois meio a meio: em {n} lançamentos, {100*(5+(n-5)/2)/n}% de caras
curva verde: (5+(x-5)/2)/x 5 200
segmento neutro: 0 0.5 200 0.5 | 50% @ 180 0.45
ponto ambar: n (5+(n-5)/2)/n
```

## Monte Carlo, 1913

Em agosto de 1913, no cassino de Monte Carlo, a bolinha caiu no **preto 26 vezes seguidas**. A partir da 15ª, as pessoas se amontoaram apostando no vermelho, “que estava atrasado”. Perderam milhões. A chance do vermelho na 27ª rodada era a mesma de sempre: $\frac{18}{37}$.

## Duas perguntas diferentes

| Pergunta | Resposta |
| --- | --- |
| Lançar 6 vezes: chance de 6 caras? | $\frac{1}{64}$ |
| Já saíram 5 caras: chance da sexta? | $\frac{1}{2}$ |

A primeira olha para a frente. Na segunda, os cinco já **aconteceram**: a parte difícil já passou.

E veja: CCCCCC e CCCCCK têm a **mesma** chance, $\frac{1}{64}$. A segunda só parece mais normal.

## Mas a média não vai para 50%?

Vai, e sem compensar nada. Comece com 5 caras. Depois, 100 lançamentos com 50 e 50. Total: 55 caras em 105, ou 52,4%. O excesso de 5 **continua lá**. Ele só ficou pequeno perto do total.

É isso que diz a [lei dos grandes números](/conceitos/lei-dos-grandes-numeros): a porcentagem se aproxima por **diluição**.

## Sequências são normais

**Em 100 lançamentos, qual a chance de aparecer em algum lugar uma sequência de 6 ou mais iguais?** Cerca de **80%**. Peça a alguém para inventar 100 lançamentos de cabeça, e quase nunca haverá uma sequência dessas. É assim que professores descobrem quem não lançou a moeda.

> [!atencao] O contrário também é falácia
>
> “Saiu cinco vezes, está quente, aposta nela.” Se há independência, o passado não ajuda **nem** atrapalha. Não há número quente nem atrasado na loteria.

> [!nao] Quando o passado importa
>
> Cartas que não voltam ao baralho têm memória. Um dado que deu 6 vinte vezes seguidas quase certamente está viciado: aí a informação útil é sobre o **dado**. A pergunta certa é sempre: são mesmo independentes?

## Treine

**1.** Um casal teve 3 meninas. Chance de a próxima criança ser menino?

> [!resposta] Ver a resposta
>
> Cerca de 50%, como sempre.

**2.** Os números da Mega-Sena 1, 2, 3, 4, 5, 6 têm menos chance que 7, 13, 28, 35, 44, 59?

> [!resposta] Ver a resposta
>
> Não: a mesma. Mas muita gente joga 1 a 6, então o prêmio seria dividido por mais pessoas.

**3.** De um baralho já saíram 3 ases, sem devolver, em 20 cartas. A chance de ás na próxima mudou?

> [!resposta] Ver a resposta
>
> Sim: $\frac{1}{32}$. Aqui há memória.
