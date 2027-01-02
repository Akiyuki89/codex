> [!definicao]
>
> Em $y' = f(x, y)$, a equação **já é** a inclinação. O **campo de direções** desenha um tracinho com essa inclinação em cada ponto do plano. As soluções são as curvas que seguem os tracinhos.

> [!analogia] A plantação depois do vento
>
> O vento passou no trigal e deitou as espigas, cada uma em um ângulo. Olhando de cima, você **enxerga** o caminho do vento, sem ninguém ter desenhado uma linha. O campo de direções é o trigal. A solução é o caminho que os olhos completam.

```figura
titulo: Escolha a partida e siga os tracinhos
plano: -1 5 -3 4
altura: 310
controle: p -2.5 3.5 2 0.5
leitura: começa em y(0) = {p}
direcoes neutro: x-y 0.45
curva verde: x-1+(p+1)*exp(-x)
tracejado lilas: -1 -2 5 4
ponto ambar: 0 p
```

A equação é $y' = x - y$. Comece onde quiser: todas as curvas vão se juntar à reta tracejada, $y = x - 1$. Deu para ver o **futuro** sem resolver.

## Desenhar à mão

Para $y' = x - y$:

| Ponto | Inclinação |
| --- | --- |
| $(0, 0)$ | $0$: deitado |
| $(2, 0)$ | $2$: subindo forte |
| $(0, 2)$ | $-2$: descendo forte |
| $(3, 3)$ | $0$: deitado |

```conta
De onde vêm os números da tabela
y' = x - y | a equação dá a inclinação: ponha o ponto
(2, 0): \; 2 - 0 = 2 | anda 1 para a direita, sobe 2
(0, 2): \; 0 - 2 = -2 | anda 1, desce 2
(3, 3): \; 3 - 3 = 0 | tracinho deitado
```

E a reta tracejada? Dá para conferir que ela é mesmo uma solução:

```conta
A reta $y = x - 1$ resolve $y' = x - y$
y' = 1 | a derivada de $x - 1$
x - y = x - (x - 1) = 1 | o lado direito, com o $y$ trocado; menos com menos dá mais
1 = 1 | iguais em todo ponto: ela segue os tracinhos
y = x - 1 + Ce^{-x} | as outras soluções: a mesma reta mais um pedaço que some
y' = 1 - Ce^{-x} = x - y | prova real: $x - (x - 1 + Ce^{-x}) = 1 - Ce^{-x}$
```

> [!sim] Isóclinas
>
> Em vez de ir ponto a ponto, pergunte: onde a inclinação vale 0? Em $y = x$. Onde vale 1? Em $y = x - 1$. Em cada uma dessas linhas, todos os tracinhos são **paralelos**.

## Equações autônomas: só y manda

Se $x$ não aparece, como em $y' = y(3 - y)$, a inclinação é igual em toda a linha horizontal. Dá para saber tudo com uma tabela de sinais:

| $y$ | $y'$ | A solução |
| --- | --- | --- |
| $y > 3$ | negativo | desce até 3 |
| $y = 3$ | zero | fica parada |
| $0 < y < 3$ | positivo | sobe até 3 |
| $y = 0$ | zero | fica parada |
| $y < 0$ | negativo | desce sem parar |

```figura
titulo: Dois equilíbrios: um atrai, outro repele
plano: -0.4 5 -1.2 4.6
altura: 310
direcoes neutro: 0.6*y*(3-y) 0.4
segmento verde: 0 3 5 3
segmento erro: 0 0 5 0
texto verde: 4.3 3.35 | estável
texto erro: 4.2 0.35 | instável
passo: Perto de 3, tudo volta para 3.
curva lilas: 3/(1-0.3333*exp(-1.8*x)) 0 5
curva lilas: 3/(1+2*exp(-1.8*x)) 0 5
passo: Perto de 0, tudo foge.
curva lilas: 3/(1+20*exp(-1.8*x)) 0 5
curva lilas: 3/(1-20*exp(-1.8*x)) 0 0.66
```

## Equilíbrio

**Equilíbrio** é um valor em que $y' = 0$: quem está ali, fica. A pergunta importante é o que acontece com quem está **quase** ali:

- **Estável:** volta. É a bolinha no fundo da tigela.
- **Instável:** foge. É a bolinha no alto do morro.

**Teste rápido** para $y' = f(y)$: se $f'(\text{equilíbrio}) < 0$, é estável. Se $> 0$, instável.

```conta
Equilíbrios de $y' = y(3 - y)$
y(3 - y) = 0 | equilíbrio: ninguém se mexe, a derivada é zero
y = 0 \quad \text{ou} \quad y = 3 | produto zero: um dos fatores é zero
f(y) = 3y - y^2 \Rightarrow f'(y) = 3 - 2y | derive o lado direito em $y$
f'(3) = 3 - 6 = -3 < 0 | **estável**
f'(0) = 3 - 0 = 3 > 0 | **instável**
```

```conta
Por que o sinal de $f'$ decide
y = y_e + s | um pouco fora do equilíbrio $y_e$: $s$ é o desvio
s' = y' = f(y_e + s) | o desvio muda na mesma velocidade que $y$
\approx f(y_e) + f'(y_e)\, s = f'(y_e)\, s | reta tangente; $f(y_e)$ é zero no equilíbrio
f'(y_e) < 0 \Rightarrow s' \text{ oposto a } s | desvio para cima diminui, para baixo também: volta
f'(y_e) > 0 \Rightarrow s' \text{ com o sinal de } s | o desvio cresce: foge
```

Com números, perto do 3: em $y = 3,1$, $y' = 3,1 \cdot (-0,1) = -0,31$, desce. Em $y = 2,9$, $y' = 2,9 \cdot 0,1 = 0,29$, sobe. Os dois voltam.

> [!nao] Cruzar uma solução com outra
>
> Se duas curvas do seu desenho se cruzam, há erro. Em um ponto só há **um** tracinho, então só passa uma curva, como garante o [teorema de unicidade](/conceitos/teorema-de-existencia-e-unicidade).

> [!nao] Desenhar a solução ponto a ponto por cima
>
> Ela não precisa passar pelos tracinhos desenhados. Só precisa ser **paralela** aos que estão perto.

## Para que serve, se não dá a fórmula

A maioria das equações **não tem** fórmula. O campo de direções sempre existe. Ele responde ao que mais interessa: cresce? estabiliza? explode? E seguir os tracinhos com passos pequenos é o [método de Euler](/conceitos/metodo-de-euler), que dá os números.

## Indo mais fundo: o ponto de não retorno

Algumas espécies só sobrevivem em **bando**: juntas, caçam, se defendem e acham par. Se sobram poucas, o número cai até zero, mesmo sem caçador nenhum. Um modelo simples, com $y$ em milhares:

$$
y' = y\,(y - 1)(3 - y)
$$

Equilíbrios: 0, 1 e 3.

```conta
Dos dois lados da linha
y = 1,1: \; y' = 1,1 \cdot 0,1 \cdot 1,9 = 0,209 > 0 | três fatores positivos: **cresce**
y = 0,9: \; y' = 0,9 \cdot (-0,1) \cdot 2,1 = -0,189 < 0 | um fator negativo: **diminui**
y = 2,9: \; y' = 2,9 \cdot 1,9 \cdot 0,1 = 0,551 > 0 | abaixo de 3, sobe
y = 3,1: \; y' = 3,1 \cdot 2,1 \cdot (-0,1) = -0,651 < 0 | acima de 3, desce: o 3 é estável
```

O 0 e o 3 são estáveis. O **1** é instável, e é uma linha invisível. Com 1,1 mil animais, a população se recupera e vai a 3 mil. Com 0,9 mil, some.

A diferença entre salvar e extinguir são duzentos bichos, e nada na paisagem avisa.

É o **efeito Allee**. A mesma matemática aparece em lagos que ficam verdes de repente, florestas que viram savana e bancos que quebram em uma semana. Depois de cruzar a linha, **desfazer** o empurrão não basta: é preciso voltar para o outro lado dela. Toda vez que você ouvir “ponto de não retorno” no noticiário, pense em um equilíbrio instável.

## Treine

**1.** Em $y' = x + y$, qual é a inclinação em $(1, 2)$?

> [!resposta] Ver a resposta
>
> Ponha $x = 1$ e $y = 2$: $y' = 1 + 2$ = **3**.
>
> Um tracinho bem inclinado, subindo.

**2.** Equilíbrios de $y' = y^2 - 4$. Qual é estável?

> [!resposta] Ver a resposta
>
> $y^2 - 4 = 0$ dá $y^2 = 4$: **$y = 2$ e $y = -2$**.
>
> $f'(y) = 2y$. Em 2, dá 4, positivo: instável. Em $-2$, dá $-4$, negativo: **$-2$ é o estável**.

**3.** No modelo do bando, o que acontece com $y(0) = 5$?

> [!resposta] Ver a resposta
>
> $y' = 5 \cdot (5 - 1) \cdot (3 - 5) = 5 \cdot 4 \cdot (-2) = -40$.
>
> Negativo: a população cai.
>
> Ela **desce até 3** e para ali, porque em 3 a derivada é zero.
