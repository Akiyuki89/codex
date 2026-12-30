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

$0,500$: dos 8 algarismos, sobraram **3**

### 4. Com x maior

em $x = 10^8$, a conta dá **0**

Isso é o **cancelamento**: os algarismos iguais da frente se anulam, e o que resta é o fim da fila, que já era lixo.

## A cura: reescrever

$$
\sqrt{x^2 + x} - x = \frac{x}{\sqrt{x^2 + x} + x}
$$

É a mesma expressão, e agora só há **somas**. Com 8 algarismos, dá $0,50000$ em qualquer tamanho. A matemática não mudou. A **ordem das contas**, sim.

O mesmo vale para a fórmula do [segundo grau](/conceitos/equacoes-do-segundo-grau). Se $b$ é enorme, uma das raízes sofre cancelamento. Calcule a outra e use $x_1x_2 = \frac{c}{a}$.

## No escalonamento: pivô pequeno

$$
\begin{cases} 0,0001x + y = 1 \\ x + y = 2 \end{cases}
$$

A resposta certa é quase $(1, 1)$. Com **3 algarismos** e sem trocar linhas:

- multiplicador $10.000$: a segunda vira $-9.999y = -9.998$, que se arredonda para $-10.000y = -10.000$;
- $y = 1$, e então $0,0001x = 0$: $x = 0$. **Errado**.

Trocando as linhas antes: $y = 1$ e $x = 1$. Certo. Por isso todo programa usa **pivoteamento**: põe o maior número da coluna no lugar do pivô.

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

> [!sim] Um caso real
>
> Em 1991, um sistema de defesa antimísseis contava o tempo somando $0,1$ segundo, que não cabe exato em binário. Depois de 100 horas ligado, o relógio estava atrasado em um terço de segundo, e um míssil passou. O erro de cada soma era de um décimo de milionésimo.

## Treine

**1.** Reescreva $1 - \cos x$ para $x$ pequeno.

> [!resposta] Ver a resposta
>
> $2\operatorname{sen}^2\frac{x}{2}$: sem subtração.

**2.** Com 4 algarismos: $1,234 - 1,233$. Quantos sobram?

> [!resposta] Ver a resposta
>
> **Um**: $0,001$.

**3.** Por que trocar linhas no escalonamento, mesmo quando o pivô não é zero?

> [!resposta] Ver a resposta
>
> Para não dividir por um número **pequeno**.
