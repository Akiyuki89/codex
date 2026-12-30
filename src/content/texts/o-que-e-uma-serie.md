> [!definicao]
>
> Uma **série** é a soma de infinitos termos. O seu valor é o limite das **somas parciais**, as somas dos $n$ primeiros:

$$
\sum_{k=1}^{\infty} a_k = \lim_{n \to \infty} \underbrace{(a_1 + a_2 + \ldots + a_n)}_{\verde{S_n}}
$$

> [!analogia] Atravessar a sala
>
> Ande metade do caminho até a parede. Depois, metade do que falta. De novo, e de novo. São **infinitos** passos, e a soma deles não passa do tamanho da sala. Na conta $\frac{1}{2} + \frac{1}{4} + \frac{1}{8} + \ldots$, o total é exatamente **1**: uma sala.

```figura
titulo: Um quadrado de área 1, preenchido pela metade sempre
plano: -0.05 1.05 -0.05 1.05
altura: igual
eixos: nenhum
retangulo neutro: 0 0 1 1
passo: 1/2
retangulo verde: 0 0 0.5 1 | 1/2
passo: 1/2 + 1/4
retangulo verde: 0 0 0.5 1 | 1/2
retangulo lilas: 0.5 0 0.5 0.5 | 1/4
passo: 1/2 + 1/4 + 1/8
retangulo verde: 0 0 0.5 1 | 1/2
retangulo lilas: 0.5 0 0.5 0.5 | 1/4
retangulo ambar: 0.5 0.5 0.25 0.5 | 1/8
passo: Continua para sempre, e nunca passa de 1.
retangulo verde: 0 0 0.5 1 | 1/2
retangulo lilas: 0.5 0 0.5 0.5 | 1/4
retangulo ambar: 0.5 0.5 0.25 0.5 | 1/8
retangulo verde: 0.75 0.5 0.25 0.25 | 1/16
retangulo lilas: 0.75 0.75 0.125 0.25
retangulo ambar: 0.875 0.75 0.125 0.125
```

## Duas listas diferentes

Toda série tem duas sequências. Confundi-las é a origem de quase todos os erros.

| $n$ | Termo $a_n$ | Soma $S_n$ |
| --- | --- | --- |
| 1 | $0,5$ | $0,5$ |
| 2 | $0,25$ | $0,75$ |
| 3 | $0,125$ | $0,875$ |
| 4 | $0,0625$ | $0,9375$ |

- Os **termos** vão a **0**.
- As **somas** vão a **1**.

O valor da série é o limite das **somas**.

```figura
titulo: Termos e somas da mesma série
plano: 0 11 -0.15 1.25
altura: 230
marcas: 2 0.5
tracejado lilas: 0 1 11 1
pontos ambar: 0.5^k 1 10
pontos verde: 1-0.5^k 1 10
texto verde: 8 0.82 | somas
texto ambar: 8 0.17 | termos
```

## Converge ou diverge

- **Converge:** as somas se aproximam de um **número**. Só aí o $\sum$ vale alguma coisa.
- **Diverge:** crescem sem parar, ou não se decidem.

| Série | Somas | Resultado |
| --- | --- | --- |
| $1 + 1 + \ldots$ | crescem | diverge |
| $1 - 1 + \ldots$ | pulam: 1, 0, 1, 0 | diverge |
| $\frac{1}{2} + \frac{1}{4} + \ldots$ | vão a 1 | converge |

## A condição mínima

Se a soma se estabiliza, é porque se está somando cada vez menos. Então:

$$
\sum a_n \text{ converge} \quad\Rightarrow\quad a_n \to 0
$$

> [!nao] A volta é falsa
>
> Termos indo a zero **não garantem** nada. $1 + \frac{1}{2} + \frac{1}{3} + \frac{1}{4} + \ldots$ tem termos que somem e soma **infinita**. É a [série harmônica](/conceitos/serie-harmonica-e-series-p), o contraexemplo mais famoso do Cálculo.

## O começo não importa

Tirar, trocar ou acrescentar um número **finito** de termos muda o **valor**, mas nunca muda se converge. Quem decide é a **cauda**, o que acontece lá longe.

## As duas perguntas

1. **Converge?** Para isso existem os [testes](/conceitos/qual-teste-de-convergencia-usar). Funcionam quase sempre.
2. **Para quanto?** Só algumas famílias têm resposta exata: as [geométricas](/conceitos/serie-geometrica), as [telescópicas](/conceitos/series-telescopicas) e as que vêm de [funções conhecidas](/conceitos/series-de-taylor-e-maclaurin).

## Dízimas são séries

$$
0,333\ldots = \frac{3}{10} + \frac{3}{100} + \frac{3}{1000} + \ldots = \frac{1}{3}
$$

Você usa séries desde a primeira dízima. Todo número com infinitas casas é uma soma infinita que converge.

## Indo mais fundo: Aquiles, a tartaruga e o que é “somar infinitas coisas”

Há 2500 anos, **Zenão de Eleia** disse que o corredor Aquiles nunca alcança uma tartaruga que saiu na frente. Quando chega aonde ela estava, ela já andou um pouco. Quando chega ao novo lugar, ela andou mais um pouco. Infinitas etapas: nunca termina. O erro está em achar que infinitas etapas levam **tempo infinito**. Os tempos formam uma série que converge.

Mas note o truque da definição. Ninguém **soma** infinitas coisas: não daria tempo. O que se faz é olhar para onde as somas **finitas** vão, e dar a esse limite o nome de soma. Por isso as regras comuns podem falhar. Em $1 - 1 + 1 - 1 + \ldots$, agrupar em pares dá 0. Agrupar deixando o primeiro de fora dá 1. Não há contradição: a série não converge, e “a soma dela” não quer dizer nada. No século XVIII, gente séria brigou por causa disso. A definição com limite encerrou a discussão.

## Treine

**1.** As somas parciais são $S_n = \frac{2n}{n + 1}$. Quanto vale a série?

> [!resposta] Ver a resposta
>
> $\lim S_n = 2$.

**2.** Na mesma série, quanto vale $a_3$?

> [!resposta] Ver a resposta
>
> $S_3 - S_2 = \frac{6}{4} - \frac{4}{3} = \frac{1}{6}$.

**3.** $\sum \frac{n}{n + 1}$ converge?

> [!resposta] Ver a resposta
>
> Não: os termos vão a 1, e não a 0.
