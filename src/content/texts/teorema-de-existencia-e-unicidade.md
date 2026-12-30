> [!definicao]
>
> No problema $y' = f(x, y)$, $y(a) = b$: se $f$ e $\frac{\partial f}{\partial y}$ são **contínuas** perto de $(a, b)$, então existe **uma e só uma** solução passando por ali, ao menos em um trecho em volta de $a$.

> [!analogia] Os trilhos do trem
>
> Em trilhos comuns, um trem parado em um ponto da linha tem **um** caminho a seguir. Se há um **desvio** ali, o mesmo ponto leva a dois destinos, e saber onde o trem está não basta. O teorema é o fiscal da ferrovia: verifica se há desvios. Contínua a derivada em $y$, não há.

```figura
titulo: Sem a condição, o mesmo ponto tem várias saídas
plano: -0.6 3 -0.6 4
altura: 300
direcoes neutro: 3*raiz3(y)^2 0.35
controle: espera 0 1.4 0.6 0.1
leitura: parada até x = {espera}, depois sobe. Também é solução!
segmento verde: 0 0 3 0
curva ambar: (x-espera)^3 espera 3
segmento ambar: 0 0 espera 0
ponto lilas: 0 0
```

A equação é $y' = 3y^{2/3}$, com $y(0) = 0$. A função zero serve. $y = x^3$ também. E dá para ficar parado o tempo que quiser e subir depois. São **infinitas** soluções. O culpado: a derivada em $y$ é $2y^{-1/3}$, que explode em $y = 0$.

## As duas perguntas

| Pergunta | Quem garante |
| --- | --- |
| **existe** solução? | $f$ contínua |
| é **única**? | $\frac{\partial f}{\partial y}$ contínua |

## Usar

**$y' = x\operatorname{sen} y$, $y(0) = 1$.**

### 1. Olhe f

$x\operatorname{sen} y$: contínua em toda parte

### 2. Derive em y

$x\cos y$: contínua também

### 3. Conclua

Uma solução, e só uma

**$y' = \frac{y}{x}$, $y(0) = 1$:** $f$ não existe em $x = 0$. Sem garantia. E, de fato, as soluções são $y = Cx$, e nenhuma passa por $(0, 1)$.

## O que se ganha

- **Curvas não se cruzam.** Se cruzassem, o ponto de encontro teria duas saídas.
- **Achou uma, acabou.** Não importa como: chute, truque, sorte. Se satisfaz a equação e a partida, é **a** resposta.
- **Cercas naturais.** Se $y = 3$ é solução, quem começa abaixo de 3 fica abaixo para sempre.

> [!sim] O chute vale
>
> Com a unicidade garantida, adivinhar é um método honesto. Boa parte do que vem a seguir, dos [chutes exponenciais](/conceitos/equacoes-lineares-homogeneas-de-segunda-ordem) aos [coeficientes a determinar](/conceitos/coeficientes-a-determinar), depende disso.

## Garantia só por perto

**$y' = y^2$, $y(0) = 1$.** A função $y^2$ é a mais comportada possível. Solução: $y = \frac{1}{1 - x}$. Em $x = 1$, ela **explode**.

```figura
titulo: A equação é mansa, e a solução explode
plano: -2 2 -0.8 6
altura: 300
direcoes neutro: y^2 0.4
curva verde: 1/(1-x) -2 0.84
tracejado erro: 1 -0.8 1 6 | x = 1
ponto ambar: 0 1
```

O teorema promete um **trecho**, não a vida toda. Nas equações [lineares](/conceitos/equacoes-lineares-de-primeira-ordem), porém, a solução vale em todo o intervalo em que os coeficientes são contínuos.

> [!nao] Achar que sem garantia não há solução
>
> Se as condições falham, o teorema se **cala**. Pode haver uma, nenhuma ou infinitas.

## De onde vem a prova

A ideia de **Picard** é uma máquina de melhorar palpites. Escreva a equação como integral e comece com um chute qualquer, $y_0 = b$:

$$
y_{n+1}(x) = b + \int_a^x f\big(t, y_n(t)\big)\, dt
$$

Para $y' = y$, $y(0) = 1$: $1$, depois $1 + x$, depois $1 + x + \frac{x^2}{2}$… É a [série de Taylor](/conceitos/series-de-taylor-e-maclaurin) de $e^x$, nascendo sozinha.

## Indo mais fundo: o balde vazio e o demônio de Laplace

Você encontra um balde furado, **vazio**. Quando ele esvaziou? Há dez minutos? Ontem? Impossível saber. A altura da água segue $h' = -k\sqrt{h}$, e a derivada de $\sqrt{h}$ explode em $h = 0$: no zero, a unicidade falha **para trás**. Muitos passados levam ao mesmo presente. O teorema que falhou descreve exatamente a sua ignorância.

Em 1814, **Laplace** imaginou uma inteligência que soubesse a posição e a velocidade de tudo no universo, agora. Para ela, o futuro e o passado estariam escritos. É a unicidade levada ao extremo: uma condição inicial, uma única história. O determinismo da física clássica se apoia em uma hipótese matemática, a de que as leis são funções “bem comportadas”. Filósofos da física já montaram exemplos no papel, como uma bolinha no topo de um morro de formato especial, em que a hipótese falha e as leis de Newton permitem que ela comece a rolar **sem motivo**, a qualquer hora.

## Treine

**1.** $y' = x^2 + y^2$, $y(0) = 0$ tem solução única?

> [!resposta] Ver a resposta
>
> Sim: $f$ e $2y$ são contínuas.

**2.** E $y' = \sqrt{y}$, $y(0) = 0$?

> [!resposta] Ver a resposta
>
> Sem garantia. De fato, $y = 0$ e $y = \frac{x^2}{4}$ servem.

**3.** $y = 2$ é solução de uma equação bem comportada. Se $y(0) = 1$, pode ser $y(5) = 3$?

> [!resposta] Ver a resposta
>
> Não: teria de cruzar a curva $y = 2$.
