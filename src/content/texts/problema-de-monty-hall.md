> [!definicao]
>
> Há **3 portas**: uma tem um carro, duas têm bodes. Você escolhe uma. O apresentador, que **sabe** onde está o carro, abre outra e mostra um bode. Ele pergunta: quer trocar? **Trocar ganha em $\frac{2}{3}$ das vezes.**

> [!analogia] Mil portas
>
> Imagine 1000 portas. Você escolhe a 7. O apresentador abre **998** portas com bodes e deixa fechada só a sua e a 412. Você ainda acha que está meio a meio? Sua porta foi um chute de 1 em 1000. A 412 é a única que ele **se recusou** a abrir. Com 3 portas é a mesma história, só que menos escancarada.

```figura
titulo: O que acontece se você sempre troca
plano: 0 9 0 6.8
altura: 290
eixos: nenhum
passo: Você escolhe a porta 1. O carro está em cada uma com 1/3.
retangulo ambar: 1 4.6 1.6 1.7 | carro @ 1.8 5.4
retangulo neutro: 3.2 4.6 1.6 1.7 | bode @ 4 5.4
retangulo neutro: 5.4 4.6 1.6 1.7 | bode @ 6.2 5.4
retangulo ambar: 1 2.5 1.6 1.7 | bode @ 1.8 3.3
retangulo neutro: 3.2 2.5 1.6 1.7 | carro @ 4 3.3
retangulo neutro: 5.4 2.5 1.6 1.7 | bode @ 6.2 3.3
retangulo ambar: 1 0.4 1.6 1.7 | bode @ 1.8 1.2
retangulo neutro: 3.2 0.4 1.6 1.7 | bode @ 4 1.2
retangulo neutro: 5.4 0.4 1.6 1.7 | carro @ 6.2 1.2
passo: Ele abre um bode. Nos dois casos de baixo, só tem uma opção.
retangulo ambar: 1 4.6 1.6 1.7 | carro @ 1.8 5.4
retangulo neutro: 3.2 4.6 1.6 1.7 | bode @ 4 5.4
retangulo erro: 5.4 4.6 1.6 1.7 | aberta @ 6.2 5.4
retangulo ambar: 1 2.5 1.6 1.7 | bode @ 1.8 3.3
retangulo neutro: 3.2 2.5 1.6 1.7 | carro @ 4 3.3
retangulo erro: 5.4 2.5 1.6 1.7 | aberta @ 6.2 3.3
retangulo ambar: 1 0.4 1.6 1.7 | bode @ 1.8 1.2
retangulo erro: 3.2 0.4 1.6 1.7 | aberta @ 4 1.2
retangulo neutro: 5.4 0.4 1.6 1.7 | carro @ 6.2 1.2
passo: Trocando: perde no primeiro, ganha nos outros dois. 2/3.
retangulo neutro: 1 4.6 1.6 1.7 | carro @ 1.8 5.4
retangulo lilas: 3.2 4.6 1.6 1.7 | bode @ 4 5.4
retangulo neutro: 1 2.5 1.6 1.7 | bode @ 1.8 3.3
retangulo verde: 3.2 2.5 1.6 1.7 | carro @ 4 3.3
retangulo neutro: 1 0.4 1.6 1.7 | bode @ 1.8 1.2
retangulo verde: 5.4 0.4 1.6 1.7 | carro @ 6.2 1.2
texto erro: 8.2 5.4 | perde
texto verde: 8.2 3.3 | ganha
texto verde: 8.2 1.2 | ganha
```

## O argumento em duas linhas

- Se você **acertou** de primeira ($\frac{1}{3}$), trocar **perde**.
- Se você **errou** de primeira ($\frac{2}{3}$), trocar **ganha**, porque o outro bode já saiu.

Pronto. Trocar ganha com $\frac{2}{3}$.

## Com Bayes

Você escolheu a 1, e ele abriu a 3. Quão provável era ele abrir a 3 em cada caso?

| Carro na | Ele abre a 3 com | Peso |
| --- | --- | --- |
| 1 | $\frac{1}{2}$ (podia abrir 2 ou 3) | $\frac{1}{3} \cdot \frac{1}{2} = \frac{1}{6}$ |
| 2 | $1$ (não pode abrir a 2) | $\frac{1}{3} \cdot 1 = \frac{1}{3}$ |
| 3 | $0$ | $0$ |

$$
P(\text{carro na } 2) = \frac{1/3}{1/6 + 1/3} = \frac{2}{3}
$$

> [!atencao] “Sobraram duas, então é 50%”
>
> Duas opções só valem 50% se forem **iguais em informação**. A sua porta foi escolhida às cegas. A outra passou pelo filtro de alguém que sabe onde está o carro.

## E se ele não soubesse?

Se o apresentador abrisse uma porta **ao acaso** e, por sorte, saísse um bode, a chance seria mesmo de 50%. Peso do carro na 1: $\frac{1}{3} \cdot \frac{1}{2}$. Na 2: $\frac{1}{3} \cdot \frac{1}{2}$. Iguais. A mesma cena, com outra **regra por trás**, dá outra resposta.

> [!sim] Se você não acredita, está em boa companhia
>
> Quando a colunista Marilyn vos Savant publicou a resposta em 1990, recebeu milhares de cartas dizendo que errou, muitas de professores de matemática. Pegue três cartas de baralho e jogue 30 vezes com um amigo. Os números convencem.

## Treine

**1.** Com 4 portas, ele abre **uma** com bode e deixa você trocar para uma das outras duas. Chance ao trocar?

> [!resposta] Ver a resposta
>
> $\frac{3}{4} \cdot \frac{1}{2} = 37{,}5\%$, contra 25% de ficar.

**2.** Com 100 portas e 98 abertas, qual a chance ao trocar?

> [!resposta] Ver a resposta
>
> 99%.

**3.** Quem joga duas vezes e sempre troca ganha as duas com que chance?

> [!resposta] Ver a resposta
>
> $\left(\frac{2}{3}\right)^2 = \frac{4}{9}$.
