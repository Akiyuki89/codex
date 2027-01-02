> [!definicao]
>
> Um corpo de massa $m$, em uma mola de rigidez $k$, com um freio $c$, obedece a:

$$
m x'' + c x' + k x = 0
$$

> [!analogia] A porta com braço hidráulico
>
> Porta com mola e **sem** freio: bate e volta, vai e vem. Com freio **demais**: leva um minuto para fechar. Bem regulada: fecha rápido e encosta **sem bater**. A mola, o peso e o óleo do braço são o $k$, o $m$ e o $c$. O técnico que gira o parafusinho está resolvendo esta equação com a mão.

```figura
titulo: Solte a mola e mexa no freio
plano: -4 4 -1.5 1.7
altura: igual
eixos: nenhum
controle: tempo 0 8 0 0.1
controle: freio 0 1 0.2 0.1
leitura: posição: {1.6*exp(-freio*tempo)*cos(2*tempo)}
segmento neutro: -3.6 -1 -3.6 1.2
segmento neutro: -3.6 -0.55 3.8 -0.55
parametrica verde: -3.6+(3.1+1.6*exp(-freio*tempo)*cos(2*tempo))*t 0.28*sen(16*pi*t) 0 1
retangulo lilas: -0.5+1.6*exp(-freio*tempo)*cos(2*tempo) -0.55 1.1 1.1 | m
tracejado neutro: 0.05 -1 0.05 1.2
```

## De onde vem

Segunda lei de Newton: massa vezes aceleração é a soma das forças.

| Força | Fórmula | Faz |
| --- | --- | --- |
| mola | $-kx$ | puxa de volta |
| freio | $-cx'$ | contra a velocidade |

$$
m x'' = -kx - cx'
$$

Passe as duas forças para a esquerda, trocando os sinais: $mx'' + cx' + kx = 0$.

## Sem freio: balança para sempre

$$
x'' + \omega_0^2\, x = 0 \qquad\qquad \omega_0 = \sqrt{\frac{k}{m}}
$$

```conta
De onde saem $\omega_0$ e o período
mx'' + kx = 0 | sem freio, $c = 0$
x'' + \frac{k}{m}x = 0 | divida por $m$
r^2 + \frac{k}{m} = 0 \Rightarrow r = \pm i\sqrt{\frac{k}{m}} | a característica tem raízes imaginárias
\omega_0 = \sqrt{\frac{k}{m}} | o número ao lado do $i$ é a velocidade do balanço
x = C_1\cos\omega_0t + C_2\operatorname{sen}\omega_0t | o caso complexo, com $\alpha = 0$
\omega_0T = 2\pi \Rightarrow T = \frac{2\pi}{\omega_0} | uma volta completa do cosseno é $2\pi$
```

A solução é uma [onda só](/conceitos/amplitude-periodo-e-fase), $A\cos(\omega_0 t - \varphi)$, com $A = \sqrt{C_1^2 + C_2^2}$.

**Mola com $k = 200$ N/m e massa de 2 kg:**

### 1. Frequência angular

$\omega_0 = \sqrt{\frac{200}{2}} = 10$ rad/s

### 2. Período

$T = \frac{2\pi}{10} \approx 0,63$ s

### 3. Soltando de 5 cm

$x = 5\cos 10t$

```conta
Por que não sobrou o seno
x = C_1\cos 10t + C_2\operatorname{sen} 10t | a solução geral
x(0) = C_1 \cdot 1 + C_2 \cdot 0 = C_1 = 5 | em $t = 0$, ela está em 5 cm
x' = -10C_1\operatorname{sen} 10t + 10C_2\cos 10t | a velocidade
x'(0) = 10C_2 = 0 \Rightarrow C_2 = 0 | **soltar** é começar com velocidade zero
x = 5\cos 10t | prova: $x'' = -500\cos 10t = -100x$
```

> [!atencao] O período não depende da amplitude
>
> Puxe 5 cm ou 10 cm: o tempo de ida e volta é o mesmo. Mais longe, mas mais rápido, na medida certa. É o que faz um relógio funcionar.

## Com freio: três finais

Equação característica: $mr^2 + cr + k = 0$. Tudo depende de $c^2 - 4mk$.

| $c^2 - 4mk$ | Nome | Movimento |
| --- | --- | --- |
| $< 0$ | subamortecido | balança e some |
| $= 0$ | **crítico** | volta sem passar, rápido |
| $> 0$ | superamortecido | volta sem passar, lento |

```figura
titulo: O mesmo puxão, três freios
plano: -0.5 7 -1 1.3
altura: 290
marcas: 1 0.5
passo: Pouco freio: passa do ponto e balança.
curva lilas: exp(-0.3*x)*(cos(1.977*x)+0.1517*sen(1.977*x)) 0 7
passo: Freio demais: não balança, mas demora.
curva lilas: exp(-0.3*x)*(cos(1.977*x)+0.1517*sen(1.977*x)) 0 7
curva erro: 1.0774*exp(-0.5359*x)-0.0774*exp(-7.4641*x) 0 7
passo: Crítico: o mais rápido sem passar do ponto.
curva lilas: exp(-0.3*x)*(cos(1.977*x)+0.1517*sen(1.977*x)) 0 7
curva erro: 1.0774*exp(-0.5359*x)-0.0774*exp(-7.4641*x) 0 7
curva verde: (1+2*x)*exp(-2*x) 0 7
```

Na figura, $m = 1$ e $k = 4$.

```conta
O freio crítico
c^2 - 4mk = 0 | o limite entre balançar e não balançar
c = \sqrt{4mk} = 2\sqrt{mk} | isole o $c$
c = 2\sqrt{1 \cdot 4} = 4 | com os números da figura
```

As três curvas saem da mesma partida, $x(0) = 1$ e $x'(0) = 0$. Veja as raízes de cada uma:

```conta
Os três freios, em números
c = 0,6: \; r = \frac{-0,6 \pm \sqrt{0,36 - 16}}{2} \approx -0,3 \pm 1,98i | complexas: balança e some
c = 4: \; r = \frac{-4 \pm \sqrt{16 - 16}}{2} = -2 | dupla: crítico
c = 8: \; r = \frac{-8 \pm \sqrt{64 - 16}}{2} \approx -0,54 \text{ e } -7,46 | a raiz $-0,54$ é lenta: por isso demora
```

```conta
Resolver o crítico
x = (C_1 + C_2t)e^{-2t} | raiz dupla $-2$
x(0) = C_1 = 1 | a posição de partida
x' = C_2e^{-2t} - 2(C_1 + C_2t)e^{-2t} | regra do produto
x'(0) = C_2 - 2 = 0 \Rightarrow C_2 = 2 | parte parado
x = (1 + 2t)e^{-2t} | a curva verde: nunca fica negativa, então não passa do ponto
```

## Balanço com freio

$$
x = A e^{-\frac{c}{2m}t}\cos(\omega t - \varphi) \qquad\qquad \omega = \sqrt{\frac{k}{m} - \frac{c^2}{4m^2}}
$$

```conta
De onde vem
mr^2 + cr + k = 0 | a característica
r = \frac{-c \pm \sqrt{c^2 - 4mk}}{2m} | Bhaskara
r = -\frac{c}{2m} \pm i\sqrt{\frac{4mk - c^2}{4m^2}} | separe; a raiz é negativa, sai um $i$, e o $2m$ entra como $4m^2$
\omega = \sqrt{\frac{k}{m} - \frac{c^2}{4m^2}} | quebre a fração: $\frac{4mk}{4m^2} = \frac{k}{m}$
```

O freio faz duas coisas: a amplitude **encolhe**, e o balanço fica um pouco **mais lento**. Com $m = 1$, $k = 4$ e $c = 0,6$: sem freio seria $\omega_0 = 2$, e com ele é $\sqrt{4 - 0,09} \approx 1,98$.

> [!nao] Confundir ω com frequência
>
> $\omega$ é em radianos por segundo. Voltas por segundo, em hertz: $f = \frac{\omega}{2\pi}$.

> [!nao] Esquecer a posição de equilíbrio
>
> Em uma mola pendurada, $x$ é medido a partir de onde o corpo fica **parado**, e não da ponta da mola solta. Aí o peso some da equação.

## O pêndulo é uma mola

Para balanços pequenos, $\operatorname{sen}\theta \approx \theta$, e o pêndulo obedece a $\theta'' + \frac{g}{L}\theta = 0$:

$$
T = 2\pi\sqrt{\frac{L}{g}}
$$

```conta
Da força ao período
mL\,\theta'' = -mg\operatorname{sen}\theta | a aceleração no arco é $L\theta''$; só parte do peso puxa de volta
\theta'' = -\frac{g}{L}\operatorname{sen}\theta | divida por $mL$: a **massa some**
\theta'' + \frac{g}{L}\theta = 0 | ângulo pequeno: $\operatorname{sen}\theta \approx \theta$
\omega_0 = \sqrt{\frac{g}{L}} \Rightarrow T = \frac{2\pi}{\omega_0} = 2\pi\sqrt{\frac{L}{g}} | é a mola, com $\frac{g}{L}$ no lugar de $\frac{k}{m}$
T = 2\pi\sqrt{\frac{1}{9,8}} \approx 6,283 \cdot 0,319 \approx 2,0 | com 1 metro: 2 segundos, ida e volta
```

## O circuito também

| Mola | Circuito |
| --- | --- |
| massa $m$ | indutor $L$ |
| freio $c$ | resistor $R$ |
| rigidez $k$ | $\frac{1}{C}$ |
| posição | carga |

Mesma equação, mesmas respostas. Já se projetaram suspensões de carro montando **circuitos** na bancada, para testar no osciloscópio.

## Indo mais fundo: a bola de 660 toneladas

No alto do Taipei 101, em Taiwan, perto do 90º andar, há uma esfera de aço dourada de **660 toneladas**, pendurada por cabos. É um pêndulo. Quando um tufão ou terremoto empurra o prédio para um lado, a esfera, por inércia, fica para trás, e puxa o prédio de volta. Embaixo dela, amortecedores a óleo transformam o balanço em calor.

O comprimento dos cabos foi escolhido para que o pêndulo balance no **mesmo ritmo** do prédio. Assim ele absorve justamente o movimento mais perigoso. É um $m$, um $c$ e um $k$ regulados por esta equação, em escala de arranha-céu. Quem visita pode vê-la de um mirante e, em dias de tufão, assistir a ela se mexer. A mesma ideia, em miniatura, está nos halterezinhos presos aos fios de alta tensão, que acalmam o balanço causado pelo vento.

## Treine

**1.** $x'' + 25x = 0$. Qual é o período?

> [!resposta] Ver a resposta
>
> $\omega_0^2 = 25$, então $\omega_0 = 5$ rad/s.
>
> $T = \frac{2\pi}{5} \approx \frac{6,283}{5} \approx$ **1,26 s**.

**2.** $m = 1$, $k = 9$. Que freio é o crítico?

> [!resposta] Ver a resposta
>
> O crítico pede $c^2 - 4mk = 0$.
>
> $c^2 = 4 \cdot 1 \cdot 9 = 36$, então **$c = 6$**.
>
> Confira: $r^2 + 6r + 9 = (r + 3)^2$, raiz dupla.

**3.** Quadruplicando a massa, o que acontece com o período?

> [!resposta] Ver a resposta
>
> $T = \frac{2\pi}{\omega_0} = 2\pi\sqrt{\frac{m}{k}}$.
>
> Com $4m$: $2\pi\sqrt{\frac{4m}{k}} = 2 \cdot 2\pi\sqrt{\frac{m}{k}} = 2T$.
>
> **Dobra**, porque $\sqrt{4} = 2$.
