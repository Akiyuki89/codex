> [!analogia] O atalho da montanha
>
> A recorrência é a trilha: degrau por degrau, chega-se ao topo. A forma fechada é o teleférico: diga o número do degrau e pronto. Estes exercícios são sobre construir teleféricos. E, ao construir um, sempre teste com um saco de batatas antes: $n = 0$, 1, 2.

## Um exercício feito do começo ao fim

Uma recorrência que não está na lista: **$a_n = 5a_{n-1} - 6a_{n-2}$, com $a_0 = 1$ e $a_1 = 4$.**

```conta
Trocar a regra por uma equação de 2º grau
r^n = 5r^{n-1} - 6r^{n-2} | tente uma potência no lugar de $a_n$
r^2 - 5r + 6 = 0 | divida tudo por $r^{n-2}$: é a equação característica
r = 2 \quad\text{ou}\quad r = 3 | dois números que somam 5 e multiplicam 6
a_n = A \cdot 2^n + B \cdot 3^n | as duas servem, e qualquer mistura delas também
A + B = 1,\quad 2A + 3B = 4 | use os dois começos para achar $A$ e $B$
B = 2,\quad A = -1 | tire o dobro da primeira da segunda
a_n = 2 \cdot 3^n - 2^n | a forma fechada
a_2 = 18 - 4 = 14 = 5 \cdot 4 - 6 \cdot 1 | prova real: a fórmula e a regra dão o mesmo
```

## Fácil

**1.** $a_0 = 7$ e $a_n = a_{n-1} + 3$. Ache $a_n$.

> [!resposta] Ver a resolução
>
> Cada passo soma 3. Depois de $n$ passos, somou $3n$ ao começo:
>
> $$
> a_n = 7 + 3n
> $$
>
> Confira: $a_1 = 10 = 7 + 3$.

**2.** $a_0 = 5$ e $a_n = 2a_{n-1}$.

> [!resposta] Ver a resolução
>
> Cada passo multiplica por 2. Depois de $n$ passos, multiplicou por $2^n$:
>
> $$
> a_n = 5 \cdot 2^n
> $$
>
> Confira: $a_2 = 20 = 5 \cdot 4$.

**3.** Qual a equação característica de $a_n = 7a_{n-1} - 10a_{n-2}$?

> [!resposta] Ver a resolução
>
> Ponha $r^n$ no lugar de $a_n$: $r^n = 7r^{n-1} - 10r^{n-2}$. Divida por $r^{n-2}$:
>
> $$
> r^2 = 7r - 10
> $$
>
> Passe tudo para um lado: $r^2 - 7r + 10 = 0$.

**4.** Quais as raízes dela?

> [!resposta] Ver a resolução
>
> Procure dois números que somam 7 e multiplicam 10: **2 e 5**.
>
> $$
> (r - 2)(r - 5) = 0
> $$
>
> Confira: $25 - 35 + 10 = 0$.

**5.** $a_n = \frac12 a_{n-1} + 4$. Para onde a sequência vai?

> [!resposta] Ver a resolução
>
> Se a sequência se acomoda em um valor $x$, o próximo é igual ao anterior:
>
> $$
> x = \frac{x}{2} + 4
> $$
>
> $\frac{x}{2} = 4$, e $x = 8$.
>
> Ela chega lá mesmo? A distância até 8 cai pela metade a cada passo. De $a_0 = 0$: 4, 6, 7, 7,5… **Sim**, vai para 8.

## Médio

**6.** $a_n = 7a_{n-1} - 10a_{n-2}$, com $a_0 = 2$ e $a_1 = 7$.

> [!resposta] Ver a resolução
>
> As raízes já se conhecem, 2 e 5 (exercício 4): $a_n = A \cdot 2^n + B \cdot 5^n$.
>
> **$n = 0$:** $A + B = 2$. **$n = 1$:** $2A + 5B = 7$.
>
> Tire o dobro da primeira: $3B = 3$, $B = 1$, e $A = 1$.
>
> $$
> a_n = 2^n + 5^n
> $$
>
> Confira $a_2$: pela regra, $7 \cdot 7 - 10 \cdot 2 = 29$. Pela fórmula, $4 + 25 = 29$.

**7.** $a_0 = 1$ e $a_n = a_{n-1} + n^2$. Escreva a forma fechada.

> [!resposta] Ver a resolução
>
> Desenrole: o começo mais todas as parcelas somadas.
>
> $$
> a_n = 1 + (1^2 + 2^2 + \cdots + n^2)
> $$
>
> A soma dos quadrados tem fórmula conhecida:
>
> $$
> a_n = 1 + \frac{n(n + 1)(2n + 1)}{6}
> $$
>
> Confira $n = 2$: pela regra, $1 + 1 + 4 = 6$. Pela fórmula, $1 + \frac{2 \cdot 3 \cdot 5}{6} = 6$.

**8.** $a_0 = 0$ e $a_n = 3a_{n-1} + 2$.

> [!resposta] Ver a resolução
>
> **Ache o valor de empate**, que não muda: $x = 3x + 2$ dá $x = -1$.
>
> **Olhe a distância até ele:** $b_n = a_n + 1$. Então $b_n = 3a_{n-1} + 3 = 3b_{n-1}$: ela só triplica.
>
> $b_0 = 0 + 1 = 1$, e $b_n = 3^n$.
>
> $$
> a_n = 3^n - 1
> $$
>
> Confira: $a_1 = 2$ e $a_2 = 3 \cdot 2 + 2 = 8 = 9 - 1$.

**9.** $a_n = 6a_{n-1} - 9a_{n-2}$, com $a_0 = 1$ e $a_1 = 6$.

> [!resposta] Ver a resolução
>
> **Característica:** $r^2 - 6r + 9 = 0$, que é $(r - 3)^2 = 0$. Raiz **dupla**, 3.
>
> Com raiz dupla, $3^n$ sozinho não chega para dois começos. A segunda solução é $n3^n$:
>
> $$
> a_n = (A + Bn)3^n
> $$
>
> **$n = 0$:** $A = 1$. **$n = 1$:** $3(1 + B) = 6$, e $B = 1$.
>
> $$
> a_n = (1 + n)3^n
> $$
>
> Confira $a_2$: $6 \cdot 6 - 9 \cdot 1 = 27 = 3 \cdot 9$.

**10.** $a_0 = 3$ e $a_n = \frac{n + 1}{n}a_{n-1}$.

> [!resposta] Ver a resolução
>
> Desenrole, escrevendo cada fator:
>
> $$
> a_n = 3 \cdot \frac{2}{1} \cdot \frac{3}{2} \cdot \frac{4}{3} \cdots \frac{n + 1}{n}
> $$
>
> Cada número de cima corta com o de baixo do fator seguinte. Sobram o último de cima, $n + 1$, e o 1 de baixo.
>
> $$
> a_n = 3(n + 1)
> $$
>
> Confira: $a_1 = \frac{2}{1} \cdot 3 = 6$ e $a_2 = \frac{3}{2} \cdot 6 = 9$.

## Difícil

**11.** $a_0 = 0$ e $a_n = 2a_{n-1} + 3^n$.

> [!resposta] Ver a resolução
>
> **Sem o $3^n$**, a solução é $K \cdot 2^n$.
>
> **Com ele**, procure uma solução parecida com o que atrapalha: $C \cdot 3^n$. Ponha na regra:
>
> $$
> C \cdot 3^n = 2C \cdot 3^{n-1} + 3^n
> $$
>
> Divida por $3^n$: $C = \frac{2C}{3} + 1$, e $C = 3$. Essa parte é $3 \cdot 3^n = 3^{n+1}$.
>
> **Junte:** $a_n = 3^{n+1} + K \cdot 2^n$. Com $a_0 = 0$: $3 + K = 0$, e $K = -3$.
>
> $$
> a_n = 3^{n+1} - 3 \cdot 2^n
> $$
>
> Confira: $a_1 = 2 \cdot 0 + 3 = 3 = 9 - 6$.

**12.** $a_0 = 1$ e $a_n = 3a_{n-1} + 3^n$.

> [!resposta] Ver a resolução
>
> A parte sem o $3^n$ é $K \cdot 3^n$. O chute $C \cdot 3^n$ é do mesmo tipo, e daria $C = C + 1$, impossível. Multiplique por $n$:
>
> $$
> Cn3^n = 3C(n - 1)3^{n-1} + 3^n
> $$
>
> Divida por $3^n$: $Cn = C(n - 1) + 1$, e $C = 1$.
>
> **Junte:** $a_n = n3^n + K3^n$. Com $a_0 = 1$: $K = 1$.
>
> $$
> a_n = (n + 1)3^n
> $$
>
> Confira: $a_1 = 3 \cdot 1 + 3 = 6 = 2 \cdot 3$.

**13.** $a_n = 2a_{n-1} + 3a_{n-2}$, com $a_0 = 0$ e $a_1 = 4$. Ache a fórmula e $a_{10}$.

> [!resposta] Ver a resolução
>
> **Característica:** $r^2 - 2r - 3 = 0$. Números que somam 2 e multiplicam $-3$: 3 e $-1$.
>
> $$
> a_n = A \cdot 3^n + B(-1)^n
> $$
>
> **$n = 0$:** $A + B = 0$. **$n = 1$:** $3A - B = 4$. Some as duas: $4A = 4$, $A = 1$, $B = -1$.
>
> $$
> a_n = 3^n - (-1)^n
> $$
>
> $a_{10} = 59.049 - 1 = 59.048$.
>
> Confira $a_2$: $2 \cdot 4 + 3 \cdot 0 = 8 = 9 - 1$.

**14.** Dívida de R\$ 5.000, juro de 3% ao mês, parcela de R\$ 200. Em quantos meses acaba?

> [!resposta] Ver a resolução
>
> **A regra:** a dívida cresce 3% e perde 200: $d_n = 1,03\,d_{n-1} - 200$, com $d_0 = 5000$.
>
> **O empate:** $x = 1,03x - 200$, então $0,03x = 200$ e $x \approx 6.666,67$. Com essa dívida, a parcela só pagaria os juros.
>
> **A distância:** $5000 - 6666,67 = -1666,67$, e ela é multiplicada por $1,03$ a cada mês:
>
> $$
> d_n = 6666,67 - 1666,67 \cdot 1,03^n
> $$
>
> **Quando zera:** $1,03^n = \frac{6666,67}{1666,67} = 4$. Tome o logaritmo:
>
> $$
> n = \frac{\ln 4}{\ln 1,03} \approx 46,9
> $$
>
> **47 meses**: uns R\$ 9.400 pagos por uma dívida de 5.000.

**15.** $a_n = a_{n-1} + a_{n-2} + 1$, com $a_0 = 0$ e $a_1 = 1$. Ache em função de Fibonacci.

> [!resposta] Ver a resolução
>
> O $+1$ atrapalha. Some 1 dos dois lados e veja:
>
> $$
> a_n + 1 = (a_{n-1} + 1) + (a_{n-2} + 1)
> $$
>
> Com $b_n = a_n + 1$, isso é $b_n = b_{n-1} + b_{n-2}$: a regra de Fibonacci.
>
> **Os começos:** $b_0 = 1$ e $b_1 = 2$. Em Fibonacci, 1 e 2 vizinhos são $F_2$ e $F_3$. Então $b_n = F_{n+2}$.
>
> $$
> a_n = F_{n+2} - 1
> $$
>
> Confira: pela regra, $a_2 = 1 + 0 + 1 = 2$. Pela fórmula, $F_4 - 1 = 3 - 1 = 2$.

## Muito difícil

**16.** $a_0 = 2$ e $a_n = a_{n-1}^2$.

> [!resposta] Ver a resolução
>
> Elevar ao quadrado vira dobrar quando se toma o logaritmo. Seja $b_n = \log_2 a_n$:
>
> $$
> b_n = \log_2\left(a_{n-1}^2\right) = 2b_{n-1}
> $$
>
> $b_0 = \log_2 2 = 1$, e $b_n = 2^n$.
>
> **Volte:** $a_n = 2^{b_n} = 2^{2^n}$.
>
> Os valores: 2, 4, 16, 256, 65.536. Cada um é o quadrado do anterior.

**17.** $a_1 = 1$ e $a_n = \frac{a_{n-1}}{1 + a_{n-1}}$.

> [!resposta] Ver a resolução
>
> Frações assim melhoram de cabeça para baixo:
>
> $$
> \frac{1}{a_n} = \frac{1 + a_{n-1}}{a_{n-1}} = \frac{1}{a_{n-1}} + 1
> $$
>
> Com $b_n = \frac{1}{a_n}$, é só somar 1 por passo. $b_1 = 1$, e então $b_n = n$.
>
> $$
> a_n = \frac{1}{n}
> $$
>
> Confira: $a_2 = \frac{1}{1 + 1} = \frac{1}{2}$ e $a_3 = \frac{1/2}{3/2} = \frac{1}{3}$.

**18.** $a_n = 2a_{n-1} - 2a_{n-2}$, com $a_0 = 0$ e $a_1 = 1$. As raízes são complexas. Ache $a_8$.

> [!resposta] Ver a resolução
>
> **Característica:** $r^2 - 2r + 2 = 0$. Bhaskara: $\Delta = 4 - 8 = -4$, e $r = \frac{2 \pm 2i}{2} = 1 \pm i$.
>
> **Em forma polar:** $1 + i$ tem tamanho $\sqrt2$ e ângulo $\frac{\pi}{4}$. A potência $n$ multiplica o ângulo por $n$ e eleva o tamanho:
>
> $$
> a_n = (\sqrt2)^n\left(A\cos\frac{n\pi}{4} + B\operatorname{sen}\frac{n\pi}{4}\right)
> $$
>
> **$n = 0$:** $A = 0$. **$n = 1$:** $\sqrt2 \cdot B \cdot \frac{\sqrt2}{2} = B = 1$.
>
> $$
> a_n = (\sqrt2)^n\operatorname{sen}\frac{n\pi}{4}
> $$
>
> **$a_8$** $= 16 \cdot \operatorname{sen}(2\pi) = 0$.
>
> Confira pela regra: 0, 1, 2, 2, 0, $-4$, $-8$, $-8$, **0**. A sequência gira enquanto cresce.

**19.** $S_n = a_1 + \cdots + a_n$ e $S_n = 2a_n - 1$. Ache $a_n$.

> [!resposta] Ver a resolução
>
> **O primeiro termo:** $S_1 = a_1$, e então $a_1 = 2a_1 - 1$: $a_1 = 1$.
>
> **Um termo é a diferença de duas somas seguidas:**
>
> $$
> a_n = S_n - S_{n-1} = (2a_n - 1) - (2a_{n-1} - 1)
> $$
>
> O $-1$ corta: $a_n = 2a_n - 2a_{n-1}$. Isole: $a_n = 2a_{n-1}$.
>
> Começa em 1 e dobra:
>
> $$
> a_n = 2^{n-1}
> $$
>
> Confira: $S_3 = 1 + 2 + 4 = 7$ e $2 \cdot 4 - 1 = 7$.

**20.** Você aposta R\$ 1 por vez, com chance $\frac12$, até chegar a R\$ 10 ou quebrar. Começando com R\$ 3, qual a chance de chegar a 10?

> [!resposta] Ver a resolução
>
> Seja $p_k$ a chance de chegar a 10 tendo $k$ reais. Depois de uma aposta, metade das vezes se tem $k - 1$ e metade, $k + 1$:
>
> $$
> p_k = \frac{1}{2}p_{k-1} + \frac{1}{2}p_{k+1}
> $$
>
> **Pontas:** $p_0 = 0$ (quebrou) e $p_{10} = 1$ (chegou).
>
> **Característica:** multiplique por 2 e arrume: $r^2 - 2r + 1 = 0$, raiz dupla 1. Então $p_k = A + Bk$, uma reta.
>
> $p_0 = 0$ dá $A = 0$. $p_{10} = 1$ dá $B = \frac{1}{10}$.
>
> $$
> p_k = \frac{k}{10}
> $$
>
> Com R\$ 3: **30%**. Confira pela média: o jogo é justo, e $0,3 \cdot 10 = 3$.

## Errou algum? Volte aqui

- **1, 2, 7, 10, 16, 17 e 19:** [Desenrolar uma recorrência](/conceitos/desenrolar-uma-recorrencia)
- **3, 4, 6, 9, 13, 18 e 20:** [Recorrências lineares](/conceitos/recorrencias-lineares)
- **5, 8, 11, 12, 14 e 15:** [Recorrências não homogêneas](/conceitos/recorrencias-nao-homogeneas)
