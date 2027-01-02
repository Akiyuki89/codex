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

## Um exercício feito do começo ao fim

Ler uma onda é achar os quatro botões, um de cada vez. O topo e o fundo dão dois deles. A distância entre dois topos dá o terceiro. O lugar do topo dá o quarto.

Uma onda tem topo de altura 7 em $x = 1$ e o topo seguinte em $x = 9$. O fundo tem altura 3. Escreva a fórmula com cosseno.

```conta
Da onda para a fórmula
\frac{7 + 3}{2} = 5 | **linha do meio**: a média entre o topo e o fundo
\frac{7 - 3}{2} = 2 | **amplitude**: metade da distância entre os dois
9 - 1 = 8 | **período**: distância de um topo ao topo seguinte
\frac{2\pi}{8} = \frac{\pi}{4} | o número que multiplica o $x$ é $2\pi$ dividido pelo período
x - 1 | **fase**: o cosseno começa no topo, e o topo está em $x = 1$, 1 para a direita
y = 2\cos\left(\frac{\pi}{4}(x - 1)\right) + 5 | junte: amplitude, rapidez, fase e linha do meio
```

Confira em dois lugares. No topo, $x = 1$: $2\cos 0 + 5 = 7$. No meio do caminho entre os topos, $x = 5$: $\frac{\pi}{4} \cdot 4 = \pi$, e $2\cos \pi + 5 = -2 + 5 = 3$, que é o fundo.

## Fácil

**1.** Qual é a amplitude e a imagem de $y = 5\cos x$?

> [!resposta] Ver a resolução
>
> O cosseno sozinho nunca sai do intervalo de $-1$ a $1$. Multiplique as duas pontas por 5:
>
> $$
> 5 \cdot (-1) = -5 \qquad 5 \cdot 1 = 5
> $$
>
> A imagem é $[-5, 5]$.
>
> A amplitude é metade da distância entre o topo e o fundo:
>
> $$
> \frac{5 - (-5)}{2} = \frac{10}{2} = 5
> $$
>
> Por isso a amplitude é o próprio número que multiplica o cosseno.

**2.** Qual é o período de $y = \operatorname{sen}(2x)$?

> [!resposta] Ver a resolução
>
> O seno completa uma volta quando o que está dentro dele anda $2\pi$. Aqui dentro está $2x$:
>
> $$
> 2x = 2\pi
> $$
>
> Divida os dois lados por 2:
>
> $$
> x = \pi
> $$
>
> O período é **$\pi$**, metade do normal. Com $2x$, a onda corre o dobro e se repete na metade do espaço.
>
> Confira: em $x = 0,5$ o valor é $\sen 1$. Em $x = 0,5 + \pi$, é $\sen(1 + 2\pi)$, que é o mesmo.

**3.** Em $y = \operatorname{sen} x + 4$, qual é o maior e o menor valor?

> [!resposta] Ver a resolução
>
> O seno vai de $-1$ a $1$. O $+4$ está **fora** do seno, então soma 4 em cada altura: a onda inteira sobe.
>
> $$
> \text{maior: } 1 + 4 = 5
> $$
>
> $$
> \text{menor: } -1 + 4 = 3
> $$
>
> A onda vai de **3 a 5**. A linha do meio, que era 0, agora é 4.

**4.** Onde $y = \cos x$ corta o eixo horizontal entre $0$ e $2\pi$?

> [!resposta] Ver a resolução
>
> Cortar o eixo horizontal é ter altura zero: $\cos x = 0$.
>
> O cosseno é a posição para o lado na roda-gigante. Ele é zero quando a cabine está exatamente em cima ou exatamente embaixo do centro.
>
> Em cima: um quarto de volta, $x = \frac{\pi}{2}$.
>
> Embaixo: três quartos de volta:
>
> $$
> x = \frac{3}{4} \cdot 2\pi = \frac{3\pi}{2}
> $$
>
> Corta em **$\frac{\pi}{2}$ e $\frac{3\pi}{2}$**. Nas pontas não corta: $\cos 0 = \cos 2\pi = 1$.

**5.** Uma onda tem o topo em 9 e o fundo em 1. Qual é a amplitude e a linha do meio?

> [!resposta] Ver a resolução
>
> **Amplitude:** metade da distância entre o topo e o fundo.
>
> $$
> \frac{9 - 1}{2} = \frac{8}{2} = 4
> $$
>
> **Linha do meio:** a média dos dois.
>
> $$
> \frac{9 + 1}{2} = \frac{10}{2} = 5
> $$
>
> Confira: saindo do meio, $5 + 4 = 9$ é o topo e $5 - 4 = 1$ é o fundo.

## Médio

**6.** Diga amplitude, período e imagem de $y = -2\cos\left(\dfrac{x}{3}\right) + 1$.

> [!resposta] Ver a resolução
>
> **Amplitude.** O número na frente é $-2$. O tamanho é 2. O sinal de menos só vira a onda de cabeça para baixo.
>
> **Período.** Uma volta se completa quando o que está dentro anda $2\pi$:
>
> $$
> \frac{x}{3} = 2\pi \quad \Rightarrow \quad x = 6\pi
> $$
>
> Dividir o $x$ por 3 deixou a onda 3 vezes mais longa.
>
> **Imagem.** A parte $-2\cos(\ldots)$ vai de $-2$ a $2$. Some o 1:
>
> $$
> -2 + 1 = -1 \qquad 2 + 1 = 3
> $$
>
> Imagem: $[-1, 3]$.
>
> Confira em $x = 0$: $-2 \cdot 1 + 1 = -1$. Ela começa no **fundo**, como se espera de uma onda virada.

**7.** Para que lado andou $y = \operatorname{sen}\left(x - \dfrac{\pi}{4}\right)$? Onde ela começa a subir do zero?

> [!resposta] Ver a resolução
>
> O seno começa a subir do zero quando o que está **dentro** dele vale zero. Aqui dentro está $x - \frac{\pi}{4}$:
>
> $$
> x - \frac{\pi}{4} = 0 \quad \Rightarrow \quad x = \frac{\pi}{4}
> $$
>
> Antes, essa subida ficava em $x = 0$. Agora fica em $\frac{\pi}{4}$, que é maior. A onda andou $\frac{\pi}{4}$ para a **direita**.
>
> É o contrário do que o sinal sugere, e a conta mostra o motivo: o $x$ precisa ser maior para compensar o que foi tirado.
>
> Confira: em $x = \frac{\pi}{4}$, $\sen 0 = 0$, e um pouco depois, em $x = 1$, $\sen 0,21 \approx 0,21$, já positivo.

**8.** Uma maré vai de 0,5 m a 3,5 m e se repete a cada 12 horas. No instante $t = 0$ está no máximo. Escreva a altura.

> [!resposta] Ver a resolução
>
> Em $t = 0$ a maré está no topo. O cosseno também começa no topo, então use cosseno, e não será preciso deslocar.
>
> **Amplitude:** metade da distância entre o máximo e o mínimo.
>
> $$
> \frac{3,5 - 0,5}{2} = \frac{3}{2} = 1,5
> $$
>
> **Linha do meio:** a média.
>
> $$
> \frac{3,5 + 0,5}{2} = \frac{4}{2} = 2
> $$
>
> **Número que multiplica o $t$:** $2\pi$ dividido pelo período de 12 horas.
>
> $$
> \frac{2\pi}{12} = \frac{\pi}{6}
> $$
>
> Junte tudo:
>
> $$
> h(t) = 2 + 1,5\cos\left(\frac{\pi t}{6}\right)
> $$
>
> Confira: em $t = 0$, $2 + 1,5 = 3,5$ m. Em $t = 6$, $\cos \pi = -1$ e $2 - 1,5 = 0,5$ m, o mínimo.

**9.** Com a maré do exercício 8, qual é a altura 2 horas depois do máximo?

> [!resposta] Ver a resolução
>
> Troque $t$ por 2 na fórmula do exercício 8:
>
> $$
> h(2) = 2 + 1,5\cos\left(\frac{\pi \cdot 2}{6}\right)
> $$
>
> Simplifique o ângulo: $\frac{2\pi}{6} = \frac{\pi}{3}$, que são $60°$. E $\cos 60° = 0,5$.
>
> $$
> h(2) = 2 + 1,5 \cdot 0,5 = 2 + 0,75 = 2,75 \text{ m}
> $$
>
> Confira: a maré desceu de $3,5$ para $2,75$ em 2 horas, e só chega ao meio, $2$ m, em 3 horas. Faz sentido.

**10.** Ache o período e uma parede (assíntota) de $y = \tg(2x)$.

> [!resposta] Ver a resolução
>
> **Período.** A tangente se repete quando o que está dentro anda $\pi$ (e não $2\pi$, como o seno):
>
> $$
> 2x = \pi \quad \Rightarrow \quad x = \frac{\pi}{2}
> $$
>
> O período é **$\frac{\pi}{2}$**.
>
> **Parede.** Tangente é seno dividido por cosseno. Ela explode onde o cosseno é zero, e a primeira vez é quando o de dentro vale $\frac{\pi}{2}$:
>
> $$
> 2x = \frac{\pi}{2} \quad \Rightarrow \quad x = \frac{\pi}{4}
> $$
>
> Uma parede é **$x = \frac{\pi}{4}$**. As outras vêm de período em período: $\frac{\pi}{4} + \frac{\pi}{2} = \frac{3\pi}{4}$, e assim por diante.
>
> Confira chegando perto: em $x = 0,78$, pouco antes de $\frac{\pi}{4} \approx 0,785$, a tangente já passa de 90.

## Difícil

**11.** Quantas vezes $y = \operatorname{sen}(5x)$ corta o eixo horizontal no intervalo $[0, 2\pi]$, contando as pontas?

> [!resposta] Ver a resolução
>
> Cortar o eixo é ter altura zero. O seno é zero quando o que está dentro é múltiplo de $\pi$: $0, \pi, 2\pi, 3\pi$ e assim por diante. Chame esse múltiplo de $k\pi$:
>
> $$
> 5x = k\pi \quad \Rightarrow \quad x = \frac{k\pi}{5}
> $$
>
> Agora veja que $k$ cabem no intervalo. O $x$ vai até $2\pi$:
>
> $$
> \frac{k\pi}{5} \le 2\pi \quad \Rightarrow \quad k \le 10
> $$
>
> Os $k$ vão de 0 a 10. De 0 a 10 são **11** números, porque o zero conta.
>
> Confira pelas ondas: com $5x$, cabem 5 ondas inteiras no intervalo. Cada uma corta 2 vezes, contando o seu começo: $5 \cdot 2 = 10$, mais a ponta do fim, 11.

**12.** Um ícone gira em volta de $(200, 150)$, com raio 50, uma volta a cada 4 segundos, começando à direita. Onde ele está em $t = 1$? Na tela, o $y$ cresce para baixo.

> [!resposta] Ver a resolução
>
> **O ângulo em $t = 1$.** Uma volta, $2\pi$, leva 4 segundos. Em 1 segundo:
>
> $$
> \frac{2\pi}{4} \cdot 1 = \frac{\pi}{2}
> $$
>
> É um quarto de volta.
>
> **A posição.** Parta do centro. Para o lado vai o raio vezes o cosseno, e na vertical, o raio vezes o seno.
>
> $$
> x = 200 + 50\cos\frac{\pi}{2} = 200 + 50 \cdot 0 = 200
> $$
>
> $$
> y = 150 + 50\sen\frac{\pi}{2} = 150 + 50 \cdot 1 = 200
> $$
>
> O ícone está em **$(200, 200)$**.
>
> Na tela o $y$ cresce para **baixo**. Como $200$ é maior que $150$, ele está **embaixo** do centro. Então ele girou no sentido do relógio: da direita para baixo.
>
> Confira a distância ao centro: $200 - 150 = 50$, que é o raio.

**13.** Escreva $\cos x$ como um seno deslocado.

> [!resposta] Ver a resolução
>
> Compare onde cada onda tem o topo. O cosseno tem topo em $x = 0$. O seno só chega ao topo em $x = \frac{\pi}{2}$.
>
> Para o topo do seno cair em $x = 0$, a onda precisa andar $\frac{\pi}{2}$ para a **esquerda**. Andar para a esquerda é somar dentro do parêntese:
>
> $$
> \cos x = \sen\left(x + \frac{\pi}{2}\right)
> $$
>
> Confira pela fórmula do seno da soma, com $\cos\frac{\pi}{2} = 0$ e $\sen\frac{\pi}{2} = 1$:
>
> $$
> \sen x \cdot 0 + \cos x \cdot 1 = \cos x
> $$
>
> Bateu para qualquer $x$.

**14.** Dois faróis piscam como ondas de período 6 s e 8 s. Os dois estão no máximo agora. Quando isso se repete?

> [!resposta] Ver a resolução
>
> O primeiro farol está no máximo nos instantes $6, 12, 18, 24, \ldots$. O segundo, em $8, 16, 24, \ldots$.
>
> O primeiro número que aparece nas duas listas é o 24. Ele é o **MMC**, o menor múltiplo comum.
>
> Pelos fatores: $6 = 2 \cdot 3$ e $8 = 2^3$. Pegue o maior de cada:
>
> $$
> 2^3 \cdot 3 = 24
> $$
>
> Eles voltam a brilhar juntos em **24 segundos**.
>
> Confira: $\frac{24}{6} = 4$ piscadas de um e $\frac{24}{8} = 3$ do outro, números inteiros.

**15.** Qual é o maior valor de $y = 3\operatorname{sen} x + 4\cos x$?

> [!resposta] Ver a resolução
>
> O palpite $3 + 4 = 7$ falha porque o seno e o cosseno não chegam ao topo juntos. Quando um vale 1, o outro vale 0.
>
> A soma de duas ondas de mesmo período é **uma onda só**. Para ver o tamanho dela, ponha em evidência a raiz de $3^2 + 4^2$, que é 5:
>
> $$
> 3\sen x + 4\cos x = 5\left(\frac{3}{5}\sen x + \frac{4}{5}\cos x\right)
> $$
>
> Como $\left(\frac{3}{5}\right)^2 + \left(\frac{4}{5}\right)^2 = 1$, existe um ângulo $\alpha$ com $\cos \alpha = \frac{3}{5}$ e $\sen \alpha = \frac{4}{5}$. O parêntese vira o seno da soma:
>
> $$
> 5\big(\cos \alpha \sen x + \sen \alpha \cos x\big) = 5\sen(x + \alpha)
> $$
>
> Um seno chega no máximo a 1. O maior valor é $5 \cdot 1 = 5$.
>
> Confira: no topo, $\sen x = \frac{3}{5}$ e $\cos x = \frac{4}{5}$, e $3 \cdot \frac{3}{5} + 4 \cdot \frac{4}{5} = \frac{9 + 16}{5} = 5$.

## Muito difícil

**16.** Quantas vezes $\operatorname{sen} x = \frac{x}{10}$?

> [!resposta] Ver a resolução
>
> A pergunta é quantas vezes a onda $y = \sen x$ encontra a reta $y = \frac{x}{10}$. Não há conta que isole o $x$, então pense no desenho.
>
> **Até onde procurar.** O seno nunca passa de 1. A reta chega a 1 em $x = 10$. Depois disso ela está acima da onda. Do lado negativo é igual. Só há encontros entre $-10$ e $10$.
>
> **No zero.** $\sen 0 = 0$ e $\frac{0}{10} = 0$: um encontro.
>
> **Lado positivo.** A reta é positiva, então só encontra a onda onde ela também é positiva: nos morros.
>
> Morro de $0$ a $\pi$: a onda sai por cima da reta e volta a zero em $\pi$, enquanto a reta está em $0,31$. Ela teve de cruzar **1** vez.
>
> Morro de $2\pi$ a $3\pi$: começa em zero, abaixo da reta. No topo, em $x \approx 7,85$, a onda vale 1 e a reta, $0,785$: passou por cima. Depois volta a zero. Cruzou **2** vezes.
>
> O morro seguinte começa em $4\pi \approx 12,6$, depois do 10. Não conta. São 3 do lado positivo.
>
> **Lado negativo.** As duas funções são ímpares, então o desenho se repete virado: mais 3.
>
> $$
> 3 + 3 + 1 = 7
> $$
>
> Há **7** soluções.

**17.** O dia mais longo de uma cidade tem 14 h, em 21 de dezembro, e o mais curto, 10 h, em 21 de junho. Escreva a duração do dia. Quanto dura em 21 de fevereiro, 62 dias depois do pico?

> [!resposta] Ver a resolução
>
> Use cosseno, porque em $d = 0$ (21 de dezembro) o dia está no máximo.
>
> **Linha do meio:** $\frac{14 + 10}{2} = 12$ horas. **Amplitude:** $\frac{14 - 10}{2} = 2$ horas. **Período:** 1 ano, 365 dias.
>
> $$
> D(d) = 12 + 2\cos\left(\frac{2\pi d}{365}\right)
> $$
>
> Para $d = 62$, ache o ângulo. Em graus, $2\pi$ é $360°$:
>
> $$
> \frac{360° \cdot 62}{365} \approx 61,2°
> $$
>
> O cosseno dele é aproximadamente $0,482$:
>
> $$
> D \approx 12 + 2 \cdot 0,482 \approx 12,96 \text{ horas}
> $$
>
> Passe a parte quebrada para minutos: $0,96 \cdot 60 \approx 58$. Resposta: cerca de **12h58**.
>
> Confira: o dia encurtou pouco mais de 1 hora em 2 meses, e em 3 meses, no equinócio, chega a 12 horas. Faz sentido.

**18.** Escreva $y = \operatorname{sen} x + \sqrt{3}\cos x$ como uma onda só. Onde fica o primeiro topo positivo?

> [!resposta] Ver a resolução
>
> A soma de duas ondas de mesmo período é uma onda só. O tamanho dela é:
>
> $$
> \sqrt{1^2 + (\sqrt{3})^2} = \sqrt{1 + 3} = 2
> $$
>
> Ponha o 2 em evidência. Cada número da frente fica dividido por 2:
>
> $$
> 2\left(\frac{1}{2}\sen x + \frac{\sqrt{3}}{2}\cos x\right)
> $$
>
> Reconheça os números: $\frac{1}{2} = \cos 60°$ e $\frac{\sqrt{3}}{2} = \sen 60°$. O parêntese é o seno da soma:
>
> $$
> \sen x\cos 60° + \cos x\sen 60° = \sen(x + 60°)
> $$
>
> $$
> y = 2\sen(x + 60°)
> $$
>
> O seno tem topo quando o de dentro é $90°$:
>
> $$
> x + 60° = 90° \quad \Rightarrow \quad x = 30°
> $$
>
> O primeiro topo positivo fica em $x = 30°$, com altura 2.
>
> Confira: $\sen 30° + \sqrt{3}\cos 30° = 0,5 + \sqrt{3} \cdot \frac{\sqrt{3}}{2} = 0,5 + 1,5 = 2$.

**19.** Qual é o período de $y = \operatorname{sen} 4x + \operatorname{sen} 6x$?

> [!resposta] Ver a resolução
>
> Ache o período de cada uma. Uma volta se fecha quando o de dentro anda $2\pi$.
>
> $$
> 4x = 2\pi \quad \Rightarrow \quad x = \frac{\pi}{2}
> $$
>
> $$
> 6x = 2\pi \quad \Rightarrow \quad x = \frac{\pi}{3}
> $$
>
> A soma só se repete quando **as duas** completam um número inteiro de voltas ao mesmo tempo. Liste os múltiplos:
>
> A primeira: $\frac{\pi}{2}$, **$\pi$**, $\frac{3\pi}{2}$
>
> A segunda: $\frac{\pi}{3}$, $\frac{2\pi}{3}$, **$\pi$**
>
> O primeiro valor comum é $\pi$. O período é **$\pi$**: 2 voltas de uma e 3 da outra.
>
> Confira: trocando $x$ por $x + \pi$, os ângulos ficam $4x + 4\pi$ e $6x + 6\pi$. Somar voltas inteiras não muda o seno.

**20.** Uma câmera grava 24 quadros por segundo. Uma hélice dá 23 voltas por segundo. O que se vê no vídeo?

> [!resposta] Ver a resolução
>
> A câmera só vê a hélice em instantes separados. Entre um quadro e o próximo passa $\frac{1}{24}$ de segundo. Com 23 voltas por segundo, a hélice gira nesse tempo:
>
> $$
> 23 \cdot \frac{1}{24} = \frac{23}{24} \text{ de volta}
> $$
>
> Falta só $\frac{1}{24}$ para a volta inteira. No quadro seguinte, ela aparece um pouquinho **antes** de onde estava. O olho entende o caminho mais curto:
>
> $$
> \frac{23}{24} - 1 = -\frac{1}{24} \text{ de volta}
> $$
>
> O sinal de menos quer dizer para trás. Em 1 segundo há 24 quadros:
>
> $$
> 24 \cdot \left(-\frac{1}{24}\right) = -1 \text{ volta}
> $$
>
> A hélice parece girar **devagar, para trás**, 1 volta por segundo.
>
> Confira com outro número: a 24 voltas por segundo, cada quadro a pegaria no mesmo lugar, e ela pareceria parada. É o motivo de as rodas de carro girarem ao contrário nos filmes.

## Errou algum? Volte aqui

- **1, 4, 11 e 16:** [Gráficos de seno e cosseno](/conceitos/graficos-de-seno-e-cosseno)
- **2, 3, 5, 6, 7, 8, 9, 17 e 19:** [Amplitude, período e fase](/conceitos/amplitude-periodo-e-fase)
- **10:** [Gráfico da tangente](/conceitos/grafico-da-tangente)
- **12 e 20:** [Seno e cosseno em animações](/conceitos/seno-e-cosseno-em-animacoes)
- **13, 15 e 18:** [Soma e diferença de ângulos](/conceitos/soma-e-diferenca-de-angulos)
- **14:** [Números primos e MDC](/conceitos/numeros-primos-e-mdc)
