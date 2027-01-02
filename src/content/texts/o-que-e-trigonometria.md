> [!definicao]
>
> **Trigonometria** quer dizer “medida de triângulos”. Ela liga duas coisas que parecem diferentes: **ângulos** (quanto se abre) e **lados** (quanto se mede). Sabendo um ângulo e um lado, você descobre os outros lados **sem medir**.

> [!analogia] A escada e a parede
>
> Você tem uma escada de 5 metros. Deitada no chão, ela não sobe nada. Encostada na parede, quanto mais **em pé**, mais alto ela chega. A escada é a mesma: só o **ângulo** mudou. A trigonometria responde exatamente isto: “com este ângulo, até onde ela chega?”.

```figura
titulo: A mesma escada, três ângulos
plano: -1 9 -1 6
altura: igual
eixos: nenhum
segmento neutro: 0 0 6.4 0
passo: Quase deitada, a 20°: alcança pouco.
segmento verde: 0 0 5*cos(pi/9) 5*sen(pi/9) | 5 m @ 2.2 1.4
arco ambar: 0 0 1 0 20 | 20° @ 1.7 0.25
tracejado lilas: 5*cos(pi/9) 0 5*cos(pi/9) 5*sen(pi/9) | 1,7 m @ 5.6 0.8
passo: A 45°, alcança o dobro disso.
segmento verde: 0 0 5*cos(pi/4) 5*sen(pi/4) | 5 m @ 1.2 2.2
arco ambar: 0 0 1 0 45 | 45° @ 1.7 0.5
tracejado lilas: 5*cos(pi/4) 0 5*cos(pi/4) 5*sen(pi/4) | 3,5 m @ 4.5 1.7
passo: A 70°, quase em pé, alcança 4,7 m. Nunca passa de 5.
segmento verde: 0 0 5*cos(7*pi/18) 5*sen(7*pi/18) | 5 m @ 0.2 2.7
arco ambar: 0 0 0.7 0 70 | 70° @ 1.2 0.4
tracejado lilas: 5*cos(7*pi/18) 0 5*cos(7*pi/18) 5*sen(7*pi/18) | 4,7 m @ 2.7 2.4
```

## A ideia que sustenta tudo

Pegue um triângulo e tire uma foto. Depois amplie a foto. Os lados ficaram maiores, mas os **ângulos continuam iguais**. E tem mais uma coisa que não mudou: as **divisões** entre os lados. Se um lado era o dobro do outro, continua sendo o dobro.

$$
\text{mesmo ângulo} \;\Rightarrow\; \text{mesmo formato} \;\Rightarrow\; \text{mesmas divisões}
$$

```conta
Foto e ampliação, com um triângulo de lados 3, 4 e 5
\frac{3}{5} = 0,6 \qquad \frac{4}{5} = 0,8 | as divisões no triângulo original
3 \cdot 2 = 6 \quad 4 \cdot 2 = 8 \quad 5 \cdot 2 = 10 | amplie ao dobro: os lados mudaram
\frac{6}{10} = 0,6 \qquad \frac{8}{10} = 0,8 | as divisões, não
\frac{3k}{5k} = \frac{3}{5} | com qualquer zoom $k$: ele corta em cima e embaixo
```

Então, para cada ângulo, existe um número fixo que diz “este lado é tantas vezes aquele”. Alguém calculou esses números uma vez, e o mundo inteiro usa.

- **Seno**, **cosseno** e **tangente** são os **nomes** desses números.
- A tecla $\operatorname{sen}$ da calculadora é uma consulta a essa tabela.

> [!sim] Não há nada escondido no nome
>
> Ler “seno de 30 graus é 0,5” é ler: “em todo triângulo retângulo com um ângulo de 30 graus, uma certa divisão entre lados dá 0,5”. Só isso.

## Um exemplo sem fórmula nenhuma

Na sombra do meio da tarde, com o sol a $45°$, a altura de qualquer coisa é **igual** ao tamanho da sombra. Uma pessoa de 1,70 m faz sombra de 1,70 m. A sombra da árvore mede 9 m. Logo, a árvore mede **9 m**, e você nem encostou nela. O motivo: com $45°$ em baixo e $90°$ no pé da árvore, sobram $180° - 90° - 45° = 45°$ em cima. Dois ângulos iguais fazem dois lados iguais, a altura e a sombra.

Em outro horário, a sombra não é igual à altura, mas é sempre a **mesma proporção** para todo mundo. Essa proporção tem nome: é a **tangente** do ângulo do sol.

## Os três degraus do assunto

```figura
titulo: Do triângulo ao círculo, do círculo à onda
plano: -3.4 3.4 -1.6 1.6
altura: igual
eixos: nenhum
passo: Degrau 1, o triângulo: medir o que está parado.
poligono verde: -1.4 -0.9 1.4 -0.9 1.4 0.9
arco ambar: -1.4 -0.9 0.6 0 32.7
passo: Degrau 2, o círculo: medir o que gira.
circulo neutro: 0 0 1.2
segmento verde: 0 0 1.2*cos(0.8) 1.2*sen(0.8)
arco ambar: 0 0 0.35 0 45.8
ponto ambar: 1.2*cos(0.8) 1.2*sen(0.8)
passo: Degrau 3, a onda: medir o que se repete.
curva lilas: sen(2*x) -3.2 3.2
segmento neutro: -3.2 0 3.2 0
```

1. **O triângulo.** Alturas, distâncias, rampas, telhados. Ângulos entre $0°$ e $90°$.
2. **O círculo.** Um ângulo pode ser maior que $90°$, dar voltas inteiras e até ser negativo. O seno e o cosseno passam a valer para **qualquer** giro.
3. **A onda.** Se o giro não para, a altura do ponto sobe e desce para sempre. É o som, a luz, a maré.

Depois deles vêm as **identidades**, que são regras para trocar uma expressão por outra mais simples.

## Onde ela está escondida

| Situação | O que se mede |
| --- | --- |
| topografia | a altura de um morro sem subir nele |
| GPS e navegação | a posição a partir de ângulos e distâncias |
| construção | o caimento de um telhado ou de uma rampa |
| jogos | para que lado a nave anda quando gira |
| música | a forma de cada nota |

> [!nao] “Preciso decorar uma montanha de fórmulas”
>
> Precisa entender **três** divisões e **um** círculo. Quase todas as outras fórmulas saem deles, e cada tópico daqui para a frente mostra de onde a sua sai.

## Treine

**1.** Duas rampas têm $10°$ de inclinação. Uma tem 2 m, e a outra, 20 m. Elas têm o mesmo formato?

> [!resposta] Ver a resposta
>
> **Sim.** O ângulo é o mesmo, então uma é a ampliação da outra.
>
> O zoom é $\frac{20}{2} = 10$.
>
> A segunda sobe exatamente **10 vezes** mais.

**2.** Com o sol a $45°$, um prédio faz uma sombra de 32 m. Qual é a altura dele?

> [!resposta] Ver a resposta
>
> A $45°$, altura e sombra são iguais: **32 m**.
