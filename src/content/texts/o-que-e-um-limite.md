> [!definicao]
>
> O **limite** de $f(x)$ quando $x$ tende a $a$ é o número de que $f(x)$ **se aproxima** quando $x$ chega cada vez mais perto de $a$, **sem ser** $a$.

$$
\lim_{\lilas{x \to a}} \verde{f(x)} = \ambar{L}
$$

> [!analogia] O trem e a estação fechada
>
> Você está em um trem que se aproxima da Estação Central. Pela janela, passam as placas: 3 km, 2 km, 1 km, 100 metros. Você sabe **para onde** o trem está indo. A estação pode estar fechada hoje, e o trem nem parar ali. Não importa: o destino da linha é aquele. O limite é o **destino**, e não a parada.

```figura
titulo: O mesmo limite, três situações no ponto
plano: -0.5 4.5 -0.5 4.5
altura: 260
passo: A função passa pelo ponto. Vale 3, e o limite é 3.
curva verde: x+1 0 4
ponto ambar: 2 3 | vale 3 @ 2.9 2.7
passo: Há um buraco. Não vale nada ali, e o limite ainda é 3.
curva verde: x+1 0 4
aberto ambar: 2 3 | buraco @ 2.9 2.7
passo: O ponto foi trocado de lugar: vale 1. O limite continua 3.
curva verde: x+1 0 4
aberto verde: 2 3
ponto ambar: 2 1 | vale 1 @ 2.9 1
```

Os vizinhos são os mesmos nos três desenhos. Por isso o limite é o **mesmo**.

## Ler no gráfico

Ponha um dedo de cada lado do ponto, sobre a curva. Ande com os dois em direção a ele. Se os dedos se **encontram** em uma altura, essa altura é o limite.

São duas perguntas diferentes, e você vai responder às duas o tempo todo:

| Pergunta | Onde olhar |
| --- | --- |
| quanto é $\lim_{x \to a} f(x)$? | na curva, **em volta** de $a$ |
| quanto é $f(a)$? | na **bolinha cheia** em $a$ |

## Ler na tabela

Quanto é $\lim_{x \to 1} \frac{x^2 - 1}{x - 1}$? Em $x = 1$ dá $\frac{0}{0}$, que não existe. Então chegue perto:

| $x$ | $0,9$ | $0,99$ | $1$ | $1,01$ | $1,1$ |
| --- | --- | --- | --- | --- | --- |
| $f(x)$ | $1,9$ | $1,99$ | ? | $2,01$ | $2,1$ |

```conta
Uma coluna da tabela: $x = 1,01$
1,01^2 - 1 = 1,0201 - 1 = 0,0201 | o de cima: quase zero
1,01 - 1 = 0,01 | o de baixo: também quase zero
\frac{0,0201}{0,01} = 2,01 | a divisão dos dois não é quase zero: é quase **2**
```

Dos dois lados, os resultados vão para **2**. A álgebra confirma o palpite:

```conta
Ter certeza
x^2 - 1 = (x - 1)(x + 1) | diferença de quadrados
\frac{(x - 1)(x + 1)}{x - 1} = x + 1 | $x$ está perto de 1, mas **não é** 1: pode cortar $x - 1$
\lim_{x \to 1} \frac{x^2 - 1}{x - 1} = 1 + 1 = 2 | agora dá para pôr 1 no lugar do $x$
```

> [!atencao] A tabela sugere, não prova
>
> Com $f(x) = \operatorname{sen}\frac{\pi}{x}$, testar $x = 0,1$, $0,01$ e $0,001$ dá sempre 0. Parece que o limite em 0 é zero. Mas, entre esses valores, a função sobe até 1 e desce até $-1$ sem parar, e o limite **não existe**. Use a tabela para ter um palpite, e a álgebra para ter certeza.

## O que quer dizer “se aproxima”

A distância entre $f(x)$ e $L$ fica **tão pequena quanto se queira**, bastando chegar perto o suficiente de $a$. Erro menor que $0,1$? Dá. Menor que um milionésimo? Também. No exemplo, a distância até o limite é $\lvert (x + 1) - 2 \rvert = \lvert x - 1 \rvert$: para errar menos de um milionésimo, fique a menos de um milionésimo de 1.

E “sem ser $a$” é parte da regra. É o que permite cortar $x - 1$ em cima e embaixo: se $x$ não é 1, então $x - 1$ não é zero.

> [!nao] “O limite quase chega em 2”
>
> O limite não se mexe e não chega a lugar nenhum. Quem se mexe é o $x$. O limite **é** 2, exatamente. É o endereço do destino, não a viagem.

## Quando ele não existe

São três jeitos de não haver destino:

- **Salto:** cada lado vai para um número diferente.
- **Explosão:** os valores crescem sem parar.
- **Indecisão:** os valores oscilam e não sossegam.

Em cada um, os dedos não se encontram. O primeiro caso é o assunto dos [limites laterais](/conceitos/limites-laterais).

## Indo mais fundo: para que serve olhar em volta

Parece estranho dar tanta importância a um ponto em que a função **não existe**. Mas é ali que estão as perguntas interessantes. A velocidade em um instante é:

$$
\frac{\text{distância percorrida}}{\text{tempo que passou}} = \frac{0}{0}
$$

Em um instante, nada anda, e nenhum tempo passa. A conta direta não faz sentido. **Em volta** do instante, faz. O limite é a única porta para esse número, e a derivada inteira é construída sobre ela.

## Treine

**1.** Uma função tem $f(5) = 10$, e, em volta de 5, os valores se aproximam de 7. Quanto é o limite em 5?

> [!resposta] Ver a resposta
>
> **7**. O limite olha só para os vizinhos: $4,99$, $5,01$… O valor no ponto, 10, não interfere.

**2.** Complete a tabela com calculadora e dê o palpite: $\lim_{x \to 0} \frac{\operatorname{sen} x}{x}$, em radianos, com $x = 0,1$ e $x = 0,01$.

> [!resposta] Ver a resposta
>
> $\operatorname{sen}(0,1) = 0,0998334$, e $\frac{0,0998334}{0,1} = 0,99833$.
>
> $\operatorname{sen}(0,01) = 0,00999983$, e $\frac{0,00999983}{0,01} = 0,99998$.
>
> Está indo para **1**.

**3.** Se $\lim_{x \to 3} f(x) = 8$, é certo que $f(3) = 8$?

> [!resposta] Ver a resposta
>
> Não. Veja $f(x) = \frac{(x - 3)(x + 5)}{x - 3}$. Perto de 3 ela vale $x + 5$, e o limite é 8.
>
> Mas em $x = 3$ dá $\frac{0}{0}$: $f(3)$ **nem existe**.
>
> Quando os dois são iguais, a função é **contínua** em 3.
