> [!definicao]
>
> O computador guarda cada número com uma quantidade fixa de algarismos (cerca de **16**, no formato mais usado). O que não cabe é arredondado. A diferença é o **erro de arredondamento**.

> [!analogia] A régua de pedreiro
>
> Medir a sala com uma régua que só tem centímetros é ótimo. Agora meça o Brasil inteiro com ela, duas vezes, de dois pontos quase iguais, e subtraia para saber a grossura de um **lápis**. A régua não piorou. A pergunta é que ficou impossível para ela.

```figura
titulo: A mesma conta, feita com 8 algarismos
plano: 0 9 0 0.8
altura: 280
eixos: xy
controle: k 1 8 4 1
leitura: x = 10^{k}: valor certo {10^k/(raiz(100^k+10^k)+10^k)}, conta direta {piso(raiz(100^k+10^k)*10^(7-k)+0.5)/10^(7-k)-10^k}
curva verde: 10^x/(raiz(100^x+10^x)+10^x) | certo @ 7.8 0.56
ponto verde: k 10^k/(raiz(100^k+10^k)+10^k)
ponto erro: k piso(raiz(100^k+10^k)*10^(7-k)+0.5)/10^(7-k)-10^k | direta @ k 0.12
```

## O exemplo que estraga tudo

**Calcule $\sqrt{x^2 + x} - x$ para $x = 10^4$, com 8 algarismos.** O valor certo é quase $0,5$.

### 1. A raiz

$\sqrt{100.010.000} = 10.000,49999$

### 2. Guardada com 8

$10.000,500$

### 3. Subtraia

$10.000,500 - 10.000,000 = 0,500$: dos 8 algarismos, sobraram **3**

### 4. Com x maior

em $x = 10^8$, a conta dá **0**

Isso é o **cancelamento**: os algarismos iguais da frente se anulam, e o que resta é o fim da fila, que já era lixo.

## A cura: reescrever

$$
\sqrt{x^2 + x} - x = \frac{x}{\sqrt{x^2 + x} + x}
$$

```conta
Por que as duas expressões são iguais
\sqrt{x^2 + x} - x = \frac{(\sqrt{x^2 + x} - x)(\sqrt{x^2 + x} + x)}{\sqrt{x^2 + x} + x} | multiplique e divida pelo **conjugado**: é multiplicar por 1
(\sqrt{x^2 + x})^2 - x^2 | em cima: $(a - b)(a + b) = a^2 - b^2$
= x^2 + x - x^2 = x | a subtração perigosa foi feita **no papel**, sem erro
\sqrt{x^2 + x} - x = \frac{x}{\sqrt{x^2 + x} + x} | embaixo só sobrou uma soma
```

```conta
Com $x = 10^4$ e 8 algarismos
\sqrt{100.010.000} \to 10.000,500 | a raiz guardada, com o mesmo arredondamento de antes
10.000,500 + 10.000 = 20.000,500 | somar não apaga algarismo nenhum
\frac{10.000}{20.000,500} = 0,49998750 | agora os **8** algarismos da resposta são bons
```

É a mesma expressão, e agora só há **somas**. A matemática não mudou. A **ordem das contas**, sim.

O mesmo vale para a fórmula do [segundo grau](/conceitos/equacoes-do-segundo-grau). Se $b$ é enorme, uma das raízes sofre cancelamento. Calcule a outra e use $x_1x_2 = \frac{c}{a}$.

```conta
$x^2 - 1000x + 1 = 0$, com 4 algarismos
\Delta = 1.000.000 - 4 = 999.996 | $b^2 - 4ac$
\sqrt{\Delta} = 999,998 \to 1.000 | com 4 algarismos, arredonda para 1.000
x_1 = \frac{1.000 + 1.000}{2} = 1.000 | a soma não tem perigo
x_2 = \frac{1.000 - 1.000}{2} = \erro{0} | a subtração apagou tudo: errado
x_2 = \frac{c}{a\,x_1} = \frac{1}{1.000} = 0,001 | pelo produto das raízes: certo
```

## No escalonamento: pivô pequeno

$$
\begin{cases} 0,0001x + y = 1 \\ x + y = 2 \end{cases}
$$

A resposta certa é quase $(1, 1)$. Com **3 algarismos** e sem trocar linhas:

```conta
Sem trocar linhas
\frac{1}{0,0001} = 10.000 | quantas vezes a linha 1 se tira da linha 2
(1 - 10.000)y = 2 - 10.000 | o $x$ some da segunda equação
-9.999\,y = -9.998 | até aqui, sem erro
-10.000\,y = -10.000 | com 3 algarismos, os dois lados arredondam para o **mesmo** número
y = 1 | quase certo
0,0001x + 1 = 1 \Rightarrow x = \erro{0} | de volta na primeira equação: **errado**, devia ser quase 1
```

```conta
Trocando as linhas antes
x + y = 2, \quad 0,0001x + y = 1 | o maior número da coluna fica no alto
(1 - 0,0001)y = 1 - 0,0002 | linha 2 menos $0,0001$ vezes a linha 1
1,00\,y = 1,00 \Rightarrow y = 1 | arredondou, mas quase nada se perdeu
x = 2 - 1 = 1 | de volta na equação de cima: **certo**
```

Por isso todo programa usa **pivoteamento**: põe o maior número da coluna no lugar do pivô.

> [!nao] Pivô pequeno não é o mesmo que matriz ruim
>
> A matriz acima é ótima. Quem era ruim era o **método**. Quando a culpa é da matriz, nenhum método salva: veja [número de condição](/conceitos/numero-de-condicao).

## Comparar números

$0,1 + 0,2$ no computador dá $0,30000000000000004$. É que $0,1$ em base 2 é uma dízima, como $\frac{1}{3}$ na nossa. Então:

- nunca pergunte se dois resultados são **iguais**; pergunte se a diferença é pequena;
- “pequena” é em relação ao **tamanho** deles;
- determinante $10^{-20}$ não prova que a matriz é singular: pode ser só a escala.

## Somar na ordem certa

Somar um número minúsculo a um enorme não muda nada: ele cai fora da régua. Um milhão de minúsculos, um por um, somem **todos**. Some primeiro os pequenos entre si.

```conta
Somar cem vezes $0,04$ a $1.000$, com 4 algarismos
1.000 + 0,04 = 1.000,04 \to 1.000 | só cabem 4 algarismos: o pedacinho cai fora
\dots \to \erro{1.000} | repetindo cem vezes, o total nem se mexe
100 \times 0,04 = 4 | agora some os pequenos entre si primeiro
1.000 + 4 = 1.004 | o valor certo
```

> [!sim] Um caso real
>
> Em 1991, um sistema de defesa antimísseis contava o tempo somando $0,1$ segundo, que não cabe exato em binário. Depois de 100 horas ligado, o relógio estava atrasado em um terço de segundo, e um míssil passou. O erro de cada soma era de um décimo de milionésimo.

## Treine

**1.** Reescreva $1 - \cos x$ para $x$ pequeno.

> [!resposta] Ver a resposta
>
> Da fórmula do arco duplo, $\cos x = 1 - 2\operatorname{sen}^2\frac{x}{2}$.
>
> Então $1 - \cos x =$ **$2\operatorname{sen}^2\frac{x}{2}$**, sem subtração.
>
> Com $x = 0,01$ e 4 algarismos: $\cos x$ vira $1,000$ e a conta direta dá 0. A nova dá $2 \cdot 0,005^2 = 0,00005$.

**2.** Com 4 algarismos: $1,234 - 1,233$. Quantos sobram?

> [!resposta] Ver a resposta
>
> **Um**: $0,001$.

**3.** Por que trocar linhas no escalonamento, mesmo quando o pivô não é zero?

> [!resposta] Ver a resposta
>
> Para não dividir por um número **pequeno**.
>
> O multiplicador é um número da coluna dividido pelo pivô. Com o maior da coluna como pivô, ele nunca passa de 1, e os erros não são aumentados.
