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

A equação é $y' = 3y^{2/3}$, com $y(0) = 0$.

```conta
Duas soluções para o mesmo começo
y = 0: \; y' = 0 \quad \text{e} \quad 3 \cdot 0^{2/3} = 0 | a função zero satisfaz, e vale 0 em $x = 0$
y = x^3: \; y' = 3x^2 | agora teste esta: derive
3y^{2/3} = 3(x^3)^{2/3} = 3x^2 | o lado direito: $3 \cdot \frac{2}{3} = 2$ no expoente. Também satisfaz
\frac{\partial f}{\partial y} = 3 \cdot \frac{2}{3}\, y^{-1/3} = \frac{2}{\sqrt[3]{y}} | a derivada em $y$, que o teorema manda olhar
y \to 0 \Rightarrow \frac{2}{\sqrt[3]{y}} \to \infty | ela explode em zero: a condição falha, e a unicidade também
```

E dá para ficar parado o tempo que quiser e subir depois. São **infinitas** soluções.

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

**$y' = \frac{y}{x}$, $y(0) = 1$:** $f$ não existe em $x = 0$. Sem garantia.

```conta
E de fato não há solução
y = Cx \Rightarrow y' = C | uma reta pela origem, derivada
\frac{y}{x} = \frac{Cx}{x} = C | o lado direito dá o mesmo: as retas resolvem a equação
y(0) = C \cdot 0 = 0 | mas todas passam pelo zero
0 \ne 1 | nenhuma passa por $(0, 1)$
```

## O que se ganha

- **Curvas não se cruzam.** Se cruzassem, o ponto de encontro teria duas saídas.
- **Achou uma, acabou.** Não importa como: chute, truque, sorte. Se satisfaz a equação e a partida, é **a** resposta.
- **Cercas naturais.** Se $y = 3$ é solução, quem começa abaixo de 3 fica abaixo para sempre.

> [!sim] O chute vale
>
> Com a unicidade garantida, adivinhar é um método honesto. Boa parte do que vem a seguir, dos [chutes exponenciais](/conceitos/equacoes-lineares-homogeneas-de-segunda-ordem) aos [coeficientes a determinar](/conceitos/coeficientes-a-determinar), depende disso.

## Garantia só por perto

**$y' = y^2$, $y(0) = 1$.** A função $y^2$ é a mais comportada possível.

```conta
Resolver, e ver a explosão
\frac{dy}{y^2} = dx | passe o $y^2$ dividindo: cada letra de um lado
-\frac{1}{y} = x + C | integre: a antiderivada de $y^{-2}$ é $-y^{-1}$
-1 = 0 + C \Rightarrow C = -1 | use $y(0) = 1$
\frac{1}{y} = 1 - x \Rightarrow y = \frac{1}{1 - x} | troque o sinal dos dois lados e inverta
y' = \frac{1}{(1 - x)^2} = y^2 | prova real, pela cadeia
x = 0,99: \; y = \frac{1}{0,01} = 100 | perto de $x = 1$, ela **explode**
```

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

```conta
A máquina de Picard em $y' = y$, com $y(0) = 1$
y_0 = 1 | o primeiro palpite: a constante da condição inicial
y_1 = 1 + \int_0^x 1\, dt = 1 + x | ponha $y_0$ dentro da integral
y_2 = 1 + \int_0^x (1 + t)\, dt = 1 + x + \frac{x^2}{2} | agora ponha $y_1$
y_3 = 1 + \int_0^x \left(1 + t + \frac{t^2}{2}\right) dt = 1 + x + \frac{x^2}{2} + \frac{x^3}{6} | e $y_2$: cada volta ganha um termo
y_3(1) = 1 + 1 + 0,5 + 0,167 = 2,667 | a resposta certa é $e \approx 2,718$: já está perto
```

É a [série de Taylor](/conceitos/series-de-taylor-e-maclaurin) de $e^x$, nascendo sozinha.

## Indo mais fundo: o balde vazio e o demônio de Laplace

Você encontra um balde furado, **vazio**. Quando ele esvaziou? Há dez minutos? Ontem? Impossível saber. A altura da água segue $h' = -k\sqrt{h}$, e a derivada de $\sqrt{h}$ explode em $h = 0$: no zero, a unicidade falha **para trás**. Muitos passados levam ao mesmo presente. O teorema que falhou descreve exatamente a sua ignorância.

Em 1814, **Laplace** imaginou uma inteligência que soubesse a posição e a velocidade de tudo no universo, agora. Para ela, o futuro e o passado estariam escritos. É a unicidade levada ao extremo: uma condição inicial, uma única história. O determinismo da física clássica se apoia em uma hipótese matemática, a de que as leis são funções “bem comportadas”. Filósofos da física já montaram exemplos no papel, como uma bolinha no topo de um morro de formato especial, em que a hipótese falha e as leis de Newton permitem que ela comece a rolar **sem motivo**, a qualquer hora.

## Treine

**1.** $y' = x^2 + y^2$, $y(0) = 0$ tem solução única?

> [!resposta] Ver a resposta
>
> $f = x^2 + y^2$ é contínua em toda parte: existe solução.
>
> $\frac{\partial f}{\partial y} = 2y$ também é contínua: a solução é **única**.
>
> **Sim**.

**2.** E $y' = \sqrt{y}$, $y(0) = 0$?

> [!resposta] Ver a resposta
>
> $\frac{\partial f}{\partial y} = \frac{1}{2\sqrt{y}}$, que explode em $y = 0$. **Sem garantia.**
>
> De fato, há duas. $y = 0$: $0 = \sqrt{0}$.
>
> $y = \frac{x^2}{4}$, para $x \ge 0$: $y' = \frac{x}{2}$ e $\sqrt{y} = \frac{x}{2}$. Também serve.

**3.** $y = 2$ é solução de uma equação bem comportada. Se $y(0) = 1$, pode ser $y(5) = 3$?

> [!resposta] Ver a resposta
>
> Para ir de 1 a 3, a curva teria de passar pela altura 2 em algum momento.
>
> Ali ela encontraria a solução $y = 2$, e um mesmo ponto teria duas saídas. A unicidade proíbe.
>
> **Não**.
