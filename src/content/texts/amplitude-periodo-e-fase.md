> [!definicao]
>
> Toda onda simples é a onda do seno com quatro ajustes: a **amplitude** (altura), o **período** (tamanho da repetição), a **fase** (onde começa) e o **nível médio** (a altura do meio).

$$
y = \verde{A} \cdot \operatorname{sen}\big(\lilas{B}(x - \ambar{C})\big) + \erro{D}
$$

> [!analogia] A mesa de som
>
> Uma nota gravada tem botões. **Volume**: a onda fica mais alta ou mais baixa. **Velocidade**: as ondas se apertam ou se espaçam. **Início**: a música entra antes ou depois. E o **nível** sobe ou desce tudo junto. A música é a mesma. Só mexeram nos botões.

```figura
titulo: Mexa em cada botão, um por vez
plano: -pi 3*pi -5 5
altura: 270
marcas: pi 1
controle: A 0.5 3 1 0.5
controle: B 0.5 3 1 0.5
controle: C -3 3 0 0.5
controle: D -2 2 0 0.5
leitura: vai de {D-A} a {D+A}, período {2*pi/B}
curva neutro: sen(x)
curva verde: A*sen(B*(x-C))+D
tracejado erro: -pi D 3*pi D
```

A curva cinza é o seno sem ajustes, para comparar.

## Amplitude: quanto sobe

$$
\text{amplitude} = \lvert \verde{A} \rvert
$$

É a distância do **meio** até o topo. Em $y = 3\operatorname{sen} x$, a onda vai de $-3$ a $3$.

> [!nao] Não é do fundo ao topo
>
> Essa distância é o **dobro** da amplitude. Uma onda que vai de 2 a 10 tem amplitude 4, e não 8.

Se $A$ é negativo, a onda vira de cabeça para baixo: começa descendo. A amplitude continua positiva, por isso o módulo.

## Período: quanto demora para repetir

$$
\text{período} = \frac{2\pi}{\lvert \lilas{B} \rvert}
$$

O $B$ diz **quantas ondas cabem** em $2\pi$. Em $\operatorname{sen}(3x)$, cabem três, então cada uma ficou com um terço do tamanho.

> [!nao] B grande encurta
>
> Parece que $3x$ “aumenta” algo. Mas mexer **dentro** da função tem efeito [ao contrário](/conceitos/deslocar-esticar-e-refletir-graficos): o ângulo corre três vezes mais rápido, e a volta termina antes.

**Frequência** é o contrário do período: quantas ondas por unidade de tempo.

$$
\text{frequência} = \frac{1}{\text{período}}
$$

Se uma onda leva meio segundo, cabem 2 por segundo: 2 **hertz**. A nota lá do diapasão tem 440 hertz, 440 idas e voltas por segundo.

## Fase: onde começa

O $\ambar{C}$ empurra a onda para a **direita**. Com $C = 2$, tudo o que acontecia em 0 agora acontece em 2.

> [!atencao] Ponha o B em evidência antes
>
> Em $\operatorname{sen}(2x - 6)$, a onda **não** anda 6. Escreva $\operatorname{sen}(2(x - 3))$: anda **3**.

## Nível médio: a altura do meio

O $\erro{D}$ levanta ou abaixa a onda inteira. A linha do meio, que era o eixo $x$, passa a ser $y = D$. A onda vai de $D - \lvert A \rvert$ a $D + \lvert A \rvert$.

## Ler uma fórmula

**$y = 4\operatorname{sen}(2x - \pi) + 1$**

### 1. Arrume

$y = 4\operatorname{sen}\left(2\left(x - \frac{\pi}{2}\right)\right) + 1$

### 2. Altura

Amplitude 4, meio em 1: vai de $-3$ a $5$.

### 3. Ritmo

Período $\frac{2\pi}{2} = \pi$

### 4. Início

Começa em $x = \frac{\pi}{2}$, no meio e subindo.

## Escrever a fórmula de algo real

**Em um porto, a maré chega a 5 m às 3 h e a 1 m às 9 h. Qual é a fórmula da altura?**

### 1. Meio

A média do topo e do fundo: $D = \frac{5 + 1}{2} = 3$

### 2. Amplitude

Metade da distância: $A = \frac{5 - 1}{2} = 2$

### 3. Período

Do topo ao fundo são 6 h, **meia** onda. A onda toda tem 12 h: $B = \frac{2\pi}{12} = \frac{\pi}{6}$

### 4. Início

O topo está às 3 h. O **cosseno** começa no topo, então use cosseno com $C = 3$.

$$
h(t) = 3 + 2\cos\left(\frac{\pi}{6}(t - 3)\right)
$$

Confira às 9 h: $\cos\left(\frac{\pi}{6} \cdot 6\right) = \cos \pi = -1$, e a altura é $3 - 2 = 1$. Certo.

```figura
titulo: A maré, hora a hora
plano: 0 24 0 6
altura: 220
marcas: 3 1
curva verde: 3+2*cos(pi/6*(x-3))
tracejado erro: 0 3 24 3
ponto ambar: 3 5 | 3 h @ 3 5.6
ponto lilas: 9 1 | 9 h @ 9 0.4
ponto ambar: 15 5
```

> [!sim] Seno ou cosseno?
>
> Tanto faz, porque são a mesma onda. Se o primeiro momento importante é o **topo**, o cosseno poupa a conta da fase. Se é o **meio**, subindo, use o seno.

## Indo mais fundo: somar duas ondas

Toque duas notas quase iguais ao mesmo tempo. Ora os topos coincidem, e o som **reforça**. Ora o topo de uma cai no fundo da outra, e elas se **anulam**. O resultado é um “uá-uá-uá”, o **batimento**, que serve para afinar instrumentos.

```figura
titulo: Duas ondas quase iguais, somadas
plano: 0 34 -2.4 2.4
altura: 200
marcas: 0 0
curva ambar: sen(2*x)+sen(1.8*x)
curva neutro: 2*cos(0.1*x)
curva neutro: -2*cos(0.1*x)
```

Fones com cancelamento de ruído usam a anulação de propósito: ouvem o barulho e tocam a onda **oposta**, com o topo no lugar do fundo. As duas somadas dão quase silêncio.

## Treine

**1.** Ache a amplitude, o período e a imagem de $y = 3\operatorname{sen}(4x) - 1$.

> [!resposta] Ver a resposta
>
> Amplitude 3, período $\frac{2\pi}{4} = \frac{\pi}{2}$ e imagem $[-4, 2]$.

**2.** Uma onda vai de 2 a 10 e se repete a cada 8 unidades. Escreva-a com seno, começando no meio e subindo em $x = 0$.

> [!resposta] Ver a resposta
>
> $D = 6$, $A = 4$ e $B = \frac{2\pi}{8} = \frac{\pi}{4}$. Então $y = 4\operatorname{sen}\left(\frac{\pi}{4}x\right) + 6$.

**3.** Em $y = \operatorname{sen}(3x + 6)$, para que lado e quanto a onda andou?

> [!resposta] Ver a resposta
>
> $3x + 6 = 3(x + 2)$, ou $3(x - (-2))$: **2 para a esquerda**.
