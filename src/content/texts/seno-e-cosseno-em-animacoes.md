> [!definicao]
>
> Muitos movimentos bonitos de tela, como flutuar, girar e pulsar, são o **seno** ou o **cosseno** do **tempo**. O tempo só cresce, e a posição vai e volta, suave.

> [!analogia] O balanço do parque
>
> No balanço, você acelera embaixo e quase para nas pontas antes de voltar. Ninguém freia de repente. Um movimento que vai e volta com velocidade constante parece um robô batendo na parede. O seno já vem com essa **freada natural** nas pontas.

```figura
titulo: O mesmo tempo, posições suaves
plano: 0 8 -2.2 2.2
altura: 220
marcas: 0 0
passo: Vai e volta em linha reta: nas pontas, o movimento bate e volta de repente.
segmento erro: 0 0 1 1
segmento erro: 1 1 3 -1
segmento erro: 3 -1 5 1
segmento erro: 5 1 7 -1
segmento erro: 7 -1 8 0
texto erro: 1.6 1.7 | tranco nas quinas
passo: Com o seno, as pontas são redondas: ele desacelera, para e volta.
curva verde: sen(pi*x/2) 0 8
texto verde: 2 1.7 | pontas suaves
ponto ambar: 1 1
ponto ambar: 3 -1
```

## A fórmula de tudo o que vai e volta

$$
\text{posição}(t) = \underbrace{\erro{c}}_{\text{centro}} + \underbrace{\verde{A}}_{\text{tamanho}} \cdot \operatorname{sen}(\underbrace{\lilas{\omega}}_{\text{ritmo}} \cdot t + \underbrace{\ambar{\varphi}}_{\text{atraso}})
$$

É a onda de [seno e cosseno](/conceitos/graficos-de-seno-e-cosseno), com o **tempo** no lugar do $x$. As letras gregas são costume: $\omega$ (ômega) para o ritmo e $\varphi$ (fi) para a fase, ou atraso.

Para o movimento durar $T$ segundos por ciclo:

$$
\omega = \frac{2\pi}{T}
$$

O motivo: em $T$ segundos o ângulo $\omega t$ precisa completar uma volta, $\omega T = 2\pi$.

**Exemplo.** Um ícone flutua 8 pixels para cima e para baixo, em torno da altura 100, com um ciclo de 3 segundos:

$$
y(t) = 100 + 8 \operatorname{sen}\left(\frac{2\pi}{3}t\right)
$$

```conta
O ícone, instante a instante
y(0) = 100 + 8\operatorname{sen} 0 = 100 | no centro
y(0,75) = 100 + 8\operatorname{sen}\frac{\pi}{2} = 108 | um quarto de ciclo: $\frac{2\pi}{3} \cdot 0,75 = \frac{\pi}{2}$
y(1,5) = 100 + 8\operatorname{sen}\pi = 100 | meio ciclo: de volta ao centro
y(2,25) = 100 + 8\operatorname{sen}\frac{3\pi}{2} = 92 | o outro extremo
y(3) = 100 + 8\operatorname{sen} 2\pi = 100 | fechou o ciclo, sem tranco
```

> [!atencao] Em telas, o y cresce para baixo
>
> No plano da matemática, subir aumenta o $y$. Em quase toda tela, o zero fica no **topo**, e descer aumenta. Se o seu giro sair ao contrário, é por isso. Troque o sinal do seno.

## Girar

Do [ciclo trigonométrico](/conceitos/ciclo-trigonometrico): o ponto do ângulo $\theta$ é $(\cos \theta, \operatorname{sen} \theta)$. Faça o ângulo crescer com o tempo, multiplique pelo raio e some o centro:

$$
\begin{aligned} x(t) &= c_x + r\cos(\omega t) \\ y(t) &= c_y + r\operatorname{sen}(\omega t) \end{aligned}
$$

```figura
titulo: Avance o tempo e veja as duas ondas girarem o ponto
plano: -1.8 1.8 -1.5 1.5
altura: igual
marcas: 0 0
controle: t 0 8 1 0.1
leitura: x = {1.2*cos(t)}   y = {1.2*sen(t)}
circulo neutro: 0 0 1.2
tracejado verde: 1.2*cos(t) 0 1.2*cos(t) 1.2*sen(t)
tracejado lilas: 0 1.2*sen(t) 1.2*cos(t) 1.2*sen(t)
ponto verde: 1.2*cos(t) 0
ponto lilas: 0 1.2*sen(t)
ponto ambar: 1.2*cos(t) 1.2*sen(t)
```

O ponto verde só vai e volta na horizontal. O lilás, só na vertical. Separados, balançam. Juntos, **giram**.

Para distribuir $n$ itens em volta de um centro, como os números de um relógio, reparta a volta:

$$
\theta_k = \frac{2\pi k}{n}, \quad k = 0, 1, \ldots, n - 1
$$

```conta
O número 2 do relógio, com raio 100
\theta_2 = \frac{2\pi \cdot 2}{12} = \frac{\pi}{3} = 60° | doze itens, e este é o de $k = 2$
\text{do topo, } 60° \text{ para a direita} | o relógio começa no topo: seno na horizontal, cosseno na vertical
x = 100\operatorname{sen} 60° \approx 86,6 | para a direita
y = 100\cos 60° = 50 | para cima
```

Com raios diferentes em cada eixo, o círculo vira **elipse**, a órbita achatada de um planeta em um desenho.

## Pulsar

Um coração que cresce e encolhe usa o seno no **tamanho**. Mas o seno chega a $-1$, e tamanho negativo não existe. Suba o centro:

$$
\text{escala}(t) = 1 + 0,1 \operatorname{sen}(\omega t)
$$

Vai de $1 - 0,1 = 0,9$ a $1 + 0,1 = 1,1$: dez por cento para cada lado.

Quando se quer algo entre **0 e 1**, como a transparência, ajuste a onda inteira:

$$
\frac{1 + \operatorname{sen}(\omega t)}{2}
$$

O menor valor é $\frac{1 - 1}{2} = 0$, e o maior, $\frac{1 + 1}{2} = 1$.

## Fazer uma onda com muitas peças

Dê a cada peça a **mesma** fórmula com um **atraso** diferente:

$$
y_k(t) = A \operatorname{sen}(\omega t - k\varphi)
$$

```figura
titulo: Avance o tempo: cada bolinha só sobe e desce
plano: -0.5 10.5 -2.2 2.2
altura: 200
marcas: 0 0
controle: t 0 12 0 0.2
curva neutro: 1.3*sen(t-0.7*x)
ponto verde: 0 1.3*sen(t)
ponto verde: 1 1.3*sen(t-0.7)
ponto verde: 2 1.3*sen(t-1.4)
ponto verde: 3 1.3*sen(t-2.1)
ponto verde: 4 1.3*sen(t-2.8)
ponto ambar: 5 1.3*sen(t-3.5)
ponto verde: 6 1.3*sen(t-4.2)
ponto verde: 7 1.3*sen(t-4.9)
ponto verde: 8 1.3*sen(t-5.6)
ponto verde: 9 1.3*sen(t-6.3)
ponto verde: 10 1.3*sen(t-7)
```

Siga a bolinha amarela com o dedo: ela não sai da coluna dela. O que anda é a **onda**. É a “ola” do estádio: cada pessoa só levanta e senta.

## Balançar até parar

Um pêndulo de verdade perde força. Multiplique a onda por uma [exponencial](/conceitos/funcao-exponencial) que encolhe:

$$
y(t) = A \cdot \verde{e^{-kt}} \cdot \lilas{\operatorname{sen}(\omega t)}
$$

```figura
titulo: O seno balança, a exponencial apaga
plano: 0 12 -2.3 2.3
altura: 220
marcas: 0 0
controle: k 0 0.8 0.25 0.05
curva neutro: 2*exp(-k*x)
curva neutro: -2*exp(-k*x)
curva verde: 2*exp(-k*x)*sen(3*x)
```

```conta
Os topos encolhendo, com $A = 2$ e $k = 0,25$
t = 0: \; 2 \cdot e^{0} = 2 | o limite começa em 2
t = 4: \; 2 \cdot e^{-1} \approx 0,74 | em 4 s, cerca de um terço
t = 8: \; 2 \cdot e^{-2} \approx 0,27 | mais 4 s, um terço do que restava
t = 12: \; 2 \cdot e^{-3} \approx 0,10 | quase parado
```

Esse é o efeito de **mola** dos aplicativos: o painel chega, passa um pouco do ponto e se ajeita.

> [!nao] Ritmo que muda dá salto
>
> Para acelerar um giro, não basta aumentar $\omega$ na fórmula $\operatorname{sen}(\omega t)$. Com $t$ já grande, uma pequena mudança em $\omega$ joga o ângulo para longe, e a peça pula. Com $t = 100$ s, passar $\omega$ de 2 para $2,1$ leva o ângulo de 200 para 210: um salto de 10 radianos, mais de uma volta e meia. O certo é ir **somando** ao ângulo um pedacinho por quadro: $\theta_{\text{novo}} = \theta + \omega \cdot \Delta t$.

## Indo mais fundo: dois vaivéns, um desenho

No giro, os dois eixos balançam no **mesmo** ritmo. E se cada um tiver o seu? Ritmos diferentes em cada eixo desenham as **figuras de Lissajous**:

```figura
titulo: x = sen(at) e y = sen(bt)
plano: -1.6 1.6 -1.3 1.3
altura: igual
marcas: 0 0
controle: a 1 5 3 1
controle: b 1 5 2 1
leitura: x = sen({a}t)   y = sen({b}t)
parametrica verde: 1.1*sen(a*t+pi/2) 1.1*sen(b*t) 0 2*pi
```

Se a razão entre os ritmos é uma fração, o desenho **fecha**. Se é irracional, ele nunca se repete.

## Treine

**1.** Escreva a fórmula de um botão que pulsa entre 95% e 105% do tamanho, com ciclo de 2 segundos.

> [!resposta] Ver a resposta
>
> Centro: $\frac{0,95 + 1,05}{2} = 1$. Tamanho: $\frac{1,05 - 0,95}{2} = 0,05$.
>
> Ritmo: $\omega = \frac{2\pi}{2} = \pi$.
>
> **$\text{escala}(t) = 1 + 0,05\operatorname{sen}(\pi t)$**.

**2.** Seis ícones em volta de um centro, com raio 80. Onde fica o ícone $k = 1$?

> [!resposta] Ver a resposta
>
> $\theta_1 = \frac{2\pi \cdot 1}{6} = \frac{\pi}{3} = 60°$.
>
> $x = 80\cos 60° = 80 \cdot 0,5 = 40$. $y = 80\operatorname{sen} 60° \approx 80 \cdot 0,866 \approx 69,3$.
>
> **$(40;\ 69,3)$**, a partir do centro.

**3.** Que fórmula leva de 0 a 1 e volta a 0, começando em 0 e **parada**?

> [!resposta] Ver a resposta
>
> **$\frac{1 - \cos(\omega t)}{2}$**.
>
> Em $t = 0$: $\frac{1 - 1}{2} = 0$. No meio do ciclo, $\cos\pi = -1$: $\frac{1 + 1}{2} = 1$. No fim, volta a 0.
>
> Em $t = 0$, o cosseno está no topo, onde a onda é achatada: começa parado.
