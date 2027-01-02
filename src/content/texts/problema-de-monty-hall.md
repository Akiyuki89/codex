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

```conta
Listar os três casos, com você na porta 1
\text{carro na 1: trocar } \erro{\text{perde}} | você tinha acertado, e largou o carro
\text{carro na 2: trocar } \verde{\text{ganha}} | ele foi obrigado a abrir a 3; sobra a 2
\text{carro na 3: trocar } \verde{\text{ganha}} | ele foi obrigado a abrir a 2; sobra a 3
P = \frac{1}{3} + \frac{1}{3} = \frac{2}{3} | dois dos três casos iguais ganham
```

## Com Bayes

Você escolheu a 1, e ele abriu a 3. Quão provável era ele abrir a 3 em cada caso?

| Carro na | Ele abre a 3 com | Peso |
| --- | --- | --- |
| 1 | $\frac{1}{2}$ (podia abrir 2 ou 3) | $\frac{1}{3} \cdot \frac{1}{2} = \frac{1}{6}$ |
| 2 | $1$ (não pode abrir a 2) | $\frac{1}{3} \cdot 1 = \frac{1}{3}$ |
| 3 | $0$ | $0$ |

```conta
Peso da porta 2 sobre o peso total
\frac{1}{6} + \frac{1}{3} + 0 = \frac{1}{6} + \frac{2}{6} = \frac{3}{6} | a chance de ele abrir a 3, somando os casos
P(\text{carro na } 2) = \frac{1/3}{3/6} | o peso da porta 2 dividido pelo total
= \frac{1}{3} \cdot \frac{6}{3} = \frac{6}{9} = \frac{2}{3} | dividir é multiplicar pela inversa
P(\text{carro na } 1) = \frac{1/6}{3/6} = \frac{1}{3} | a sua porta continua com um terço
```

> [!atencao] “Sobraram duas, então é 50%”
>
> Duas opções só valem 50% se forem **iguais em informação**. A sua porta foi escolhida às cegas. A outra passou pelo filtro de alguém que sabe onde está o carro.

## E se ele não soubesse?

Se o apresentador abrisse uma porta **ao acaso** e, por sorte, saísse um bode, a chance seria mesmo de 50%.

```conta
O apresentador distraído
\text{carro na 1: } \frac{1}{3} \cdot \frac{1}{2} = \frac{1}{6} | abriu a 3 por sorteio, e saiu bode
\text{carro na 2: } \frac{1}{3} \cdot \frac{1}{2} = \frac{1}{6} | também por sorteio: ele podia ter aberto a 2
P(\text{carro na } 2) = \frac{1/6}{1/6 + 1/6} = \frac{1}{2} | pesos iguais: meio a meio
```

A mesma cena, com outra **regra por trás**, dá outra resposta.

> [!sim] Se você não acredita, está em boa companhia
>
> Quando a colunista Marilyn vos Savant publicou a resposta em 1990, recebeu milhares de cartas dizendo que errou, muitas de professores de matemática. Pegue três cartas de baralho e jogue 30 vezes com um amigo. Os números convencem.

## Treine

**1.** Com 4 portas, ele abre **uma** com bode e deixa você trocar para uma das outras duas. Chance ao trocar?

> [!resposta] Ver a resposta
>
> Trocar só pode ganhar se você errou de primeira: $\frac{3}{4}$.
>
> Nesse caso, o carro está em uma das 2 portas fechadas que sobraram, e você escolhe uma: $\frac{1}{2}$.
>
> $$
> \frac{3}{4} \cdot \frac{1}{2} = \frac{3}{8} = 37{,}5\%
> $$
>
> Ficar dá 25%. Trocar ainda é melhor.

**2.** Com 100 portas e 98 abertas, qual a chance ao trocar?

> [!resposta] Ver a resposta
>
> Você acerta de primeira em 1 de cada 100. Nas outras, a porta que sobrou tem o carro.
>
> $$
> 1 - \frac{1}{100} = \frac{99}{100} = 99\%
> $$

**3.** Quem joga duas vezes e sempre troca ganha as duas com que chance?

> [!resposta] Ver a resposta
>
> Uma partida não influi na outra: multiplique.
>
> $$
> \frac{2}{3} \cdot \frac{2}{3} = \frac{4}{9} \approx 44,4\%
> $$
