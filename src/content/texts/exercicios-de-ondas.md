> [!analogia] Os botões do som
>
> Uma onda tem quatro botões. **Volume** (amplitude): a altura. **Rapidez** (período): de quanto em quanto se repete. **Atraso** (fase): começa antes ou depois. **Prateleira** (linha do meio): sobe ou desce a onda inteira. Cada exercício mexe em um deles.

```figura
titulo: Mexa em um botão por vez
plano: -0.4 6.6 -2.4 2.4
altura: 250
controle: a 0.5 2 1 0.25
controle: b 1 4 2 1
leitura: amplitude {a}, período {6.2832/b}
curva verde: a*sen(b*x)
```

## Fácil

**1.** Qual é a amplitude e a imagem de $y = 5\cos x$?

> [!resposta] Ver a resolução
>
> O cosseno vai de $-1$ a $1$. Vezes 5: de $-5$ a $5$.
>
> Amplitude 5, imagem $[-5, 5]$.

**2.** Qual é o período de $y = \operatorname{sen}(2x)$?

> [!resposta] Ver a resolução
>
> $\frac{2\pi}{2} = \pi$. Com $2x$, a onda corre o dobro e se repete na metade do espaço.

**3.** Em $y = \operatorname{sen} x + 4$, qual é o maior e o menor valor?

> [!resposta] Ver a resolução
>
> A onda inteira subiu 4.
>
> Vai de $4 - 1 = 3$ até $4 + 1 = 5$.

**4.** Onde $y = \cos x$ corta o eixo horizontal entre $0$ e $2\pi$?

> [!resposta] Ver a resolução
>
> Onde a cabine está em cima ou embaixo do centro: $x = \frac{\pi}{2}$ e $x = \frac{3\pi}{2}$.

**5.** Uma onda tem o topo em 9 e o fundo em 1. Qual é a amplitude e a linha do meio?

> [!resposta] Ver a resolução
>
> Amplitude: metade da distância, $\frac{9 - 1}{2} = 4$.
>
> Linha do meio: a média, $\frac{9 + 1}{2} = 5$.

## Médio

**6.** Diga amplitude, período e imagem de $y = -2\cos\left(\dfrac{x}{3}\right) + 1$.

> [!resposta] Ver a resolução
>
> Amplitude: 2. O sinal de menos só vira a onda de cabeça para baixo.
>
> Período: $\frac{2\pi}{1/3} = 6\pi$.
>
> Imagem: de $1 - 2$ a $1 + 2$, ou $[-1, 3]$.

**7.** Para que lado andou $y = \operatorname{sen}\left(x - \dfrac{\pi}{4}\right)$? Onde ela começa a subir do zero?

> [!resposta] Ver a resolução
>
> Menos dentro do parêntese anda para a **direita**.
>
> A subida que ficava em $x = 0$ foi para $x = \frac{\pi}{4}$.

**8.** Uma maré vai de 0,5 m a 3,5 m e se repete a cada 12 horas. No instante $t = 0$ está no máximo. Escreva a altura.

> [!resposta] Ver a resolução
>
> Começa no **topo**: use cosseno.
>
> Amplitude $\frac{3,5 - 0,5}{2} = 1,5$ e linha do meio $2$.
>
> Período 12: $\frac{2\pi}{12} = \frac{\pi}{6}$.
>
> $$
> h(t) = 2 + 1,5\cos\left(\frac{\pi t}{6}\right)
> $$

**9.** Com a maré do exercício 8, qual é a altura 2 horas depois do máximo?

> [!resposta] Ver a resolução
>
> $\cos\left(\frac{2\pi}{6}\right) = \cos 60° = 0,5$
>
> $h = 2 + 1,5 \cdot 0,5 = 2,75$ m

**10.** Ache o período e uma parede (assíntota) de $y = \tg(2x)$.

> [!resposta] Ver a resolução
>
> A tangente se repete a cada $\pi$. Com $2x$: período $\frac{\pi}{2}$.
>
> Parede: onde $2x = \frac{\pi}{2}$, ou seja, $x = \frac{\pi}{4}$.

## Difícil

**11.** Quantas vezes $y = \operatorname{sen}(5x)$ corta o eixo horizontal no intervalo $[0, 2\pi]$, contando as pontas?

> [!resposta] Ver a resolução
>
> O seno zera quando $5x$ é múltiplo de $\pi$: $x = \frac{k\pi}{5}$.
>
> De $k = 0$ até $k = 10$: são **11** vezes.

**12.** Um ícone gira em volta de $(200, 150)$, com raio 50, uma volta a cada 4 segundos, começando à direita. Onde ele está em $t = 1$? Na tela, o $y$ cresce para baixo.

> [!resposta] Ver a resolução
>
> Ângulo: $\frac{2\pi}{4} \cdot 1 = \frac{\pi}{2}$, um quarto de volta.
>
> $x = 200 + 50\cos\frac{\pi}{2} = 200$ e $y = 150 + 50\operatorname{sen}\frac{\pi}{2} = 200$.
>
> Está em $(200, 200)$: **embaixo** do centro, porque na tela o $y$ é virado.

**13.** Escreva $\cos x$ como um seno deslocado.

> [!resposta] Ver a resolução
>
> O cosseno começa no topo. O seno só chega ao topo em $\frac{\pi}{2}$.
>
> Adiante o seno em $\frac{\pi}{2}$, andando para a esquerda:
>
> $$
> \cos x = \operatorname{sen}\left(x + \frac{\pi}{2}\right)
> $$

**14.** Dois faróis piscam como ondas de período 6 s e 8 s. Os dois estão no máximo agora. Quando isso se repete?

> [!resposta] Ver a resolução
>
> O tempo precisa ser múltiplo de 6 **e** de 8. O menor é o MMC.
>
> $\text{MMC}(6, 8) = 24$ segundos.

**15.** Qual é o maior valor de $y = 3\operatorname{sen} x + 4\cos x$?

> [!resposta] Ver a resolução
>
> Não é $3 + 4 = 7$: o seno e o cosseno não chegam ao topo juntos.
>
> A soma de duas ondas de mesmo período é outra onda, com amplitude $\sqrt{3^2 + 4^2}$.
>
> Maior valor: **5**.

## Muito difícil

**16.** Quantas vezes $\operatorname{sen} x = \frac{x}{10}$?

> [!resposta] Ver a resolução
>
> Desenhe a onda e a reta. A reta passa de 1 em $x = 10$: só há cruzamentos entre $-10$ e $10$.
>
> Do lado positivo: a onda tem morros em $[0, \pi]$ e $[2\pi, 3\pi]$. O primeiro cruza 1 vez além do zero, e o segundo, 2 vezes.
>
> Com o lado negativo e o zero: $3 + 3 + 1 = 7$.

**17.** O dia mais longo de uma cidade tem 14 h, em 21 de dezembro, e o mais curto, 10 h, em 21 de junho. Escreva a duração do dia. Quanto dura em 21 de fevereiro, 62 dias depois do pico?

> [!resposta] Ver a resolução
>
> Média 12, amplitude 2, período 365, com pico em $d = 0$.
>
> $D = 12 + 2\cos\left(\frac{2\pi d}{365}\right)$
>
> $d = 62$: $\cos(61,2°) \approx 0,48$, então cerca de **12h58**.

**18.** Escreva $y = \operatorname{sen} x + \sqrt{3}\cos x$ como uma onda só. Onde fica o primeiro topo positivo?

> [!resposta] Ver a resolução
>
> Amplitude $\sqrt{1 + 3} = 2$.
>
> $2\left(\frac{1}{2}\operatorname{sen} x + \frac{\sqrt{3}}{2}\cos x\right) = 2\operatorname{sen}(x + 60°)$
>
> Topo em $x + 60° = 90°$: $x = 30°$, com altura 2.

**19.** Qual é o período de $y = \operatorname{sen} 4x + \operatorname{sen} 6x$?

> [!resposta] Ver a resolução
>
> Períodos: $\frac{\pi}{2}$ e $\frac{\pi}{3}$.
>
> O menor tempo que é múltiplo dos dois: $\pi$ (2 voltas de um e 3 do outro).
>
> Período **$\pi$**.

**20.** Uma câmera grava 24 quadros por segundo. Uma hélice dá 23 voltas por segundo. O que se vê no vídeo?

> [!resposta] Ver a resolução
>
> Entre dois quadros, a hélice gira $\frac{23}{24}$ de volta. O olho entende o caminho mais curto: $-\frac{1}{24}$.
>
> Em 1 segundo: $-1$ volta. A hélice parece girar **devagar, para trás**.
>
> É o motivo das rodas de carro girarem ao contrário nos filmes.

## Errou algum? Volte aqui

- **1, 4, 11 e 16:** [Gráficos de seno e cosseno](/conceitos/graficos-de-seno-e-cosseno)
- **2, 3, 5, 6, 7, 8, 9, 17 e 19:** [Amplitude, período e fase](/conceitos/amplitude-periodo-e-fase)
- **10:** [Gráfico da tangente](/conceitos/grafico-da-tangente)
- **12 e 20:** [Seno e cosseno em animações](/conceitos/seno-e-cosseno-em-animacoes)
- **13, 15 e 18:** [Soma e diferença de ângulos](/conceitos/soma-e-diferenca-de-angulos)
- **14:** [Números primos e MDC](/conceitos/numeros-primos-e-mdc)
