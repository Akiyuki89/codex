> [!definicao]
>
> O método tem três passos: **transforme** a equação, **isole** $Y(s)$ com álgebra comum, **volte** com a tabela.

> [!analogia] O túnel por baixo da montanha
>
> Atravessar a montanha das integrais a pé é possível, mas cansa. O túnel desce para outro nível, vai em linha reta e sobe do outro lado. Descer é a transformada. A linha reta é álgebra do ensino médio. Subir é a transformada inversa. Você sai no mesmo lugar em que chegaria escalando.

```figura
titulo: O caminho por baixo
plano: -3.4 3.4 -2.2 2.2
altura: igual
eixos: nenhum
retangulo lilas: -3 0.7 2.2 1 | equação em t
retangulo lilas: 0.8 0.7 2.2 1 | solução y(t)
passo: Direto: difícil.
tracejado erro: -0.8 1.2 0.8 1.2
texto erro: 0 1.6 | ???
passo: Desce: transforme.
seta verde: -1.9 0.65 -1.9 -0.65
texto verde: -1.4 0 | L
retangulo ambar: -3 -1.7 2.2 1 | equação em s
passo: Anda: isole Y, só álgebra.
seta verde: -1.9 0.65 -1.9 -0.65
retangulo ambar: -3 -1.7 2.2 1 | equação em s
seta verde: -0.75 -1.2 0.75 -1.2
retangulo ambar: 0.8 -1.7 2.2 1 | Y(s) = …
passo: Sobe: transforme de volta.
seta verde: -1.9 0.65 -1.9 -0.65
retangulo ambar: -3 -1.7 2.2 1 | equação em s
seta verde: -0.75 -1.2 0.75 -1.2
retangulo ambar: 0.8 -1.7 2.2 1 | Y(s) = …
seta verde: 1.9 -0.65 1.9 0.65
```

## O roteiro

**$y'' + 3y' + 2y = 0$, $y(0) = 1$, $y'(0) = 0$.**

### 1. Transforme

$(s^2Y - s) + 3(sY - 1) + 2Y = 0$

### 2. Junte Y

$(s^2 + 3s + 2)Y = s + 3$

### 3. Isole

$Y = \frac{s + 3}{(s + 1)(s + 2)}$

### 4. Frações parciais

$\frac{2}{s + 1} - \frac{1}{s + 2}$

### 5. Volte

$y = 2e^{-t} - e^{-2t}$

```conta
Transformar e isolar, linha a linha
\mathcal{L}\{y''\} = s^2Y - s \cdot 1 - 0 | $s^2Y - sy(0) - y'(0)$
3\mathcal{L}\{y'\} = 3(sY - 1) = 3sY - 3 | $sY - y(0)$, vezes 3
s^2Y - s + 3sY - 3 + 2Y = 0 | some tudo; à direita, zero vira zero
(s^2 + 3s + 2)Y = s + 3 | $Y$ em evidência, o resto do outro lado
Y = \frac{s + 3}{(s + 1)(s + 2)} | divida e fatore: soma 3, produto 2
```

```conta
Quebrar em frações
s + 3 = A(s + 2) + B(s + 1) | multiplique pelo denominador
s = -1: \; 2 = A \cdot 1 \Rightarrow A = 2 | zera o parêntese do $B$
s = -2: \; 1 = B \cdot (-1) \Rightarrow B = -1 | zera o do $A$
Y = \frac{2}{s + 1} - \frac{1}{s + 2} | cada uma está na tabela, com $a = -1$ e $a = -2$
y = 2e^{-t} - e^{-2t} | volte
```

```conta
A prova real
y' = -2e^{-t} + 2e^{-2t} \qquad y'' = 2e^{-t} - 4e^{-2t} | derive duas vezes
e^{-t}: \; 2 + 3 \cdot (-2) + 2 \cdot 2 = 0 | em $y'' + 3y' + 2y$
e^{-2t}: \; -4 + 3 \cdot 2 + 2 \cdot (-1) = 0 | a equação se cumpre
y(0) = 2 - 1 = 1 \qquad y'(0) = -2 + 2 = 0 | as condições também
```

Nenhuma constante para achar no fim. As condições iniciais já estavam dentro.

> [!sim] O denominador é velho conhecido
>
> $s^2 + 3s + 2$ é a [equação característica](/conceitos/equacoes-lineares-homogeneas-de-segunda-ordem). Aparece sempre.

## Com uma força

```conta
Resolver $y' + 2y = 6$, com $y(0) = 0$
(sY - 0) + 2Y = \frac{6}{s} | transforme os dois lados; o 6 vira $\frac{6}{s}$
Y = \frac{6}{s(s + 2)} | $Y$ em evidência e divida por $s + 2$
6 = A(s + 2) + Bs | frações parciais: $\frac{A}{s} + \frac{B}{s + 2}$
s = 0: \; A = 3 \qquad s = -2: \; B = -3 | $6 = 2A$ e $6 = -2B$
y = 3 - 3e^{-2t} | $\frac{3}{s}$ volta como 3, e $-\frac{3}{s + 2}$ como $-3e^{-2t}$
```

Homogênea e particular, juntas, em uma conta só.

## Onde ela brilha: ligar e desligar

**Um aquecedor é ligado em $t = 2$: $y' + y = u(t - 2)$, $y(0) = 0$.**

### 1. Transforme

$(s + 1)Y = \frac{e^{-2s}}{s}$

### 2. Isole

$Y = e^{-2s}\left(\frac{1}{s} - \frac{1}{s + 1}\right)$

### 3. Volte sem o atraso

$1 - e^{-t}$

### 4. Ponha o atraso

$y = u(t - 2)\left(1 - e^{-(t - 2)}\right)$

```conta
Os passos, abertos
sY - 0 + Y = \frac{e^{-2s}}{s} | o degrau em 2 vira $\frac{e^{-2s}}{s}$
Y = e^{-2s} \cdot \frac{1}{s(s + 1)} | isole e deixe o atraso separado
\frac{1}{s(s + 1)} = \frac{1}{s} - \frac{1}{s + 1} | confira: $(s + 1) - s = 1$ em cima
\frac{1}{s} - \frac{1}{s + 1} \to 1 - e^{-t} | volte como se não houvesse atraso
t \to t - 2 | o $e^{-2s}$ manda atrasar 2 e pôr o degrau
y = u(t - 2)\left(1 - e^{-(t - 2)}\right) | pronto
```

**Prova:** antes de 2, $y = 0$ e o lado direito também é 0. Depois de 2, $y' = e^{-(t-2)}$, e $y' + y = e^{-(t-2)} + 1 - e^{-(t-2)} = 1$. E em $t = 5$: $y = 1 - e^{-3} \approx 0,95$.

```figura
titulo: Mude a hora de ligar
plano: -0.4 8 -0.25 1.3
altura: 270
marcas: 1 0.5
controle: a 0 5 2 0.5
leitura: ligado em t = {a}
segmento ambar: 0 0 a 0
segmento ambar: a 1 8 1
tracejado ambar: a 0 a 1
segmento verde: 0 0 a 0
curva verde: 1-exp(-(x-a)) a 8
```

Pelos métodos antigos, seria resolver duas equações, antes e depois de 2, e **emendar**. Aqui, o $e^{-2s}$ carrega tudo.

> [!nao] Voltar com o atraso pela metade
>
> $e^{-2s}F(s)$ volta como $u(t - 2)f(t - 2)$: troque $t$ por $t - 2$ em **toda** a função, e ponha o degrau.

## Ler o futuro nos polos

**Polos** são os valores de $s$ que zeram o denominador. Cada um é um pedaço da solução:

| Polo | Pedaço |
| --- | --- |
| $-2$ | $e^{-2t}$: some |
| $0$ | constante: fica |
| $3$ | $e^{3t}$: explode |
| $\pm 4i$ | balança |
| $-1 \pm 4i$ | balança e some |

```figura
titulo: Arraste o polo e veja o som que ele faz
plano: -0.5 8 -2.2 2.2
altura: 290
controle: re -1 0.2 -0.3 0.1
controle: im 0 6 4 0.5
leitura: polo em {re} ± {im}i
curva verde: exp(re*x)*cos(im*x) 0 8
tracejado neutro: 0 0 8 0
```

```conta
Do polo ao pedaço: $Y = \frac{4}{s^2 + 2s + 17}$
s^2 + 2s + 17 = 0 | os polos zeram o denominador
s = \frac{-2 \pm \sqrt{4 - 68}}{2} = -1 \pm 4i | $\sqrt{-64} = 8i$
s^2 + 2s + 17 = (s + 1)^2 + 4^2 | complete o quadrado: os mesmos $-1$ e 4
y = e^{-t}\operatorname{sen} 4t | o $-1$ foi para a exponencial, o 4 para o balanço
```

**Regra dos engenheiros:** todos os polos à **esquerda** do zero, sistema estável. Um só à direita, e ele explode.

> [!atencao] Vale sempre a pena?
>
> Para uma equação simples, sem saltos, [chutar](/conceitos/coeficientes-a-determinar) é mais rápido. Laplace vale quando há **condições iniciais**, interruptores, pancadas ou sistemas.

## Indo mais fundo: o telegrafista que não pediu licença

Quem criou este jeito de calcular foi **Oliver Heaviside**, um ex-telegrafista inglês, sem diploma, quase surdo, no fim do século XIX. Ele tratava a derivada como um número $p$: multiplicava, dividia, passava para o outro lado. Resolvia em uma linha o que os professores levavam páginas para fazer. Os matemáticos ficaram horrorizados, porque não havia prova de que aquilo podia ser feito.

A resposta dele ficou famosa: “Devo recusar o meu jantar porque não entendo por completo o processo da digestão?” A justificativa rigorosa, por meio da integral que Laplace estudara cem anos antes, veio depois. O degrau $u(t)$ é chamado hoje de **função de Heaviside**. Com esses métodos, ele descobriu como transmitir telefonia a longa distância sem distorção. Morreu pobre. E toda pessoa que projeta um piloto automático, hoje, olha para polos no plano dele.

## Treine

**1.** $y' - y = 0$, $y(0) = 4$, por Laplace.

> [!resposta] Ver a resposta
>
> Transforme: $(sY - 4) - Y = 0$.
>
> Isole: $(s - 1)Y = 4$, então $Y = \frac{4}{s - 1}$.
>
> Volte, com $a = 1$: **$y = 4e^t$**.
>
> Prova: $y' = 4e^t = y$ e $y(0) = 4$.

**2.** $y'' + 4y = 0$, $y(0) = 0$, $y'(0) = 6$.

> [!resposta] Ver a resposta
>
> $(s^2Y - 0 - 6) + 4Y = 0$, então $Y = \frac{6}{s^2 + 4}$.
>
> O seno com $b = 2$ pede 2 em cima: $\frac{6}{s^2 + 4} = 3 \cdot \frac{2}{s^2 + 4}$.
>
> **$y = 3\operatorname{sen} 2t$**.
>
> Prova: $y'' = -12\operatorname{sen} 2t = -4y$ e $y'(0) = 6$.

**3.** Um sistema tem polos em $-5$ e $-1 \pm 2i$. É estável?

> [!resposta] Ver a resposta
>
> O polo $-5$ dá $e^{-5t}$, que some.
>
> O par $-1 \pm 2i$ dá $e^{-t}$ vezes um balanço, que também some.
>
> **Sim**: todas as partes reais são negativas.
