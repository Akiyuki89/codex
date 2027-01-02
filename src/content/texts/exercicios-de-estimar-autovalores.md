> [!analogia] O boato mais forte
>
> Solte vários boatos em uma cidade. Todo dia cada um cresce um pouco, mas um deles cresce **mais rápido**. Em um mês, só se fala dele. O método da potência é isso: multiplique pela matriz várias vezes, e a direção do maior autovalor abafa as outras.

## Um exercício feito do começo ao fim

Um caso que não está na lista: **use o método da potência em $A = \begin{pmatrix} 4 & 1 \\ 1 & 4 \end{pmatrix}$, a partir de $(1, 0)$, e estime o maior autovalor.** O valor exato é 5.

```conta
Multiplicar, olhar a direção, medir
(1, 0) \to (4, 1) | primeiro passo: é a primeira coluna
(4, 1) \to (17, 8) | segundo: $4 \cdot 4 + 1$ e $4 + 4 \cdot 1$
(17, 8) \to (76, 49) | terceiro: $68 + 8$ e $17 + 32$
\tfrac{1}{4} = 0,25;\quad \tfrac{8}{17} \approx 0,47;\quad \tfrac{49}{76} \approx 0,64 | a segunda casa sobre a primeira vai para 1: a direção procura $(1, 1)$
\rho = \frac{\vec{v} \cdot A\vec{v}}{\vec{v} \cdot \vec{v}}, \quad \vec{v} = (17, 8) | o quociente de Rayleigh mede quanto $A$ esticou nessa direção
\rho = \frac{17 \cdot 76 + 8 \cdot 49}{17^2 + 8^2} | os dois produtos escalares
\rho = \frac{1684}{353} \approx 4,77 | já está perto de **5**, e mais passos aproximam mais
```

## Fácil

**1.** Uma linha da matriz é $(4, 1, -2)$, com o 4 na diagonal. Que disco ela dá?

> [!resposta] Ver a resolução
>
> O centro é o número da diagonal: 4. O raio é a soma dos módulos dos outros da linha: $\lvert 1 \rvert + \lvert -2 \rvert = 3$.
>
> Na reta real, o disco vai de $4 - 3 = 1$ a $4 + 3 = 7$.

**2.** Calcule o quociente de Rayleigh de $(0, 1)$ em $\begin{pmatrix} 2 & 1 \\ 1 & 5 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> Multiplique: $A(0, 1) = (1, 5)$, a segunda coluna.
>
> $$
> \frac{(0, 1) \cdot (1, 5)}{(0, 1) \cdot (0, 1)} = \frac{0 + 5}{1} = 5
> $$
>
> Com um vetor da base, sai sempre a casa da diagonal.

**3.** Dê um passo do método da potência em $\begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix}$, a partir de $(1, 0)$.

> [!resposta] Ver a resolução
>
> Um passo é multiplicar pela matriz:
>
> $$
> \begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix}\begin{pmatrix} 1 \\ 0 \end{pmatrix} = \begin{pmatrix} 1 + 0 \\ 3 + 0 \end{pmatrix} = \begin{pmatrix} 1 \\ 3 \end{pmatrix}
> $$
>
> É a primeira coluna. A direção já virou para perto do autovetor maior, que tem razão $\approx 2,19$ entre as casas.

**4.** Deixe $(6, 8)$ com tamanho 1. Por que se faz isso a cada passo?

> [!resposta] Ver a resolução
>
> Tamanho: $\sqrt{36 + 64} = \sqrt{100} = 10$. Divida: $\left(\frac{6}{10}, \frac{8}{10}\right) = (0,6;\ 0,8)$.
>
> **Por que a cada passo?** Com autovalor 10, trinta passos multiplicam o tamanho por $10^{30}$. Com autovalor $0,1$, ele some. Só a direção interessa, então o tamanho volta a 1 e os números ficam guardáveis.

**5.** $A(1, 2) = (3,1;\ 5,9)$. Que autovalor parece ter ali?

> [!resposta] Ver a resolução
>
> Divida casa com casa: $\frac{3,1}{1} = 3,1$ e $\frac{5,9}{2} = 2,95$. Cada casa quase triplicou.
>
> O quociente de Rayleigh junta as duas informações:
>
> $$
> \frac{1 \cdot 3,1 + 2 \cdot 5,9}{1^2 + 2^2} = \frac{14,9}{5} = 2,98
> $$
>
> O autovalor parece **3**.

## Médio

**6.** Ache os discos de $\begin{pmatrix} 10 & 1 & 0 \\ 1 & 5 & 1 \\ 0 & 2 & -3 \end{pmatrix}$. A matriz tem inversa?

> [!resposta] Ver a resolução
>
> Centro é a diagonal, raio é a soma dos módulos dos outros na linha.
>
> Linha 1: centro 10, raio $1 + 0 = 1$: $[9, 11]$. Linha 2: centro 5, raio $1 + 1 = 2$: $[3, 7]$. Linha 3: centro $-3$, raio $0 + 2 = 2$: $[-5, -1]$.
>
> O zero não está em nenhum, então 0 não é autovalor, e a matriz **tem** inversa.
>
> Como os três discos não se tocam, há exatamente um autovalor em cada um.

**7.** Faça os discos pelas **colunas** dessa matriz. O que melhora?

> [!resposta] Ver a resolução
>
> $A$ e $A^T$ têm o mesmo determinante de $A - \lambda I$, logo os mesmos autovalores. Então vale fazer os discos pelas colunas.
>
> Coluna 1: raio $1 + 0 = 1$. Coluna 2: raio $1 + 2 = 3$. Coluna 3: raio $0 + 1 = 1$.
>
> Discos: $[9, 11]$, $\ [2, 8]$ e $[-4, -2]$.
>
> O terceiro apertou, de $[-5, -1]$ para $[-4, -2]$. O segundo alargou. Use o melhor de cada lado.

**8.** Em $\begin{pmatrix} 2 & 1 \\ 1 & 5 \end{pmatrix}$, calcule o quociente de $(1, 1)$ e compare com o maior autovalor.

> [!resposta] Ver a resolução
>
> $A(1, 1) = (2 + 1,\ 1 + 5) = (3, 6)$.
>
> $$
> \frac{(1, 1) \cdot (3, 6)}{1 + 1} = \frac{9}{2} = 4,5
> $$
>
> Exato: traço 7 e determinante 9, então $\lambda = \frac{7 \pm \sqrt{49 - 36}}{2}$, e o maior é $\frac{7 + \sqrt{13}}{2} \approx 5,30$.
>
> $4,5 < 5,30$: em matriz simétrica, o quociente nunca passa do maior autovalor.

**9.** Dê dois passos da potência nela, a partir de $(1, 1)$, e calcule o quociente.

> [!resposta] Ver a resolução
>
> **Passo 1:** $(1, 1) \to (3, 6)$. Divida por 3, que não muda a direção: $(1, 2)$.
>
> **Passo 2:** $(1, 2) \to (2 + 2,\ 1 + 10) = (4, 11)$.
>
> **Quociente em $(4, 11)$:** $A(4, 11) = (8 + 11,\ 4 + 55) = (19, 59)$.
>
> $$
> \frac{4 \cdot 19 + 11 \cdot 59}{16 + 121} = \frac{725}{137} \approx 5,29
> $$
>
> O exato é $5,303$. Dois passos, e o erro já é de $0,01$.

**10.** Os maiores autovalores são 10 e 8. Quantos passos para a segunda parte cair a um milésimo?

> [!resposta] Ver a resolução
>
> A cada passo, a parte do maior é multiplicada por 10 e a do segundo por 8. A razão entre elas é multiplicada por $\frac{8}{10} = 0,8$.
>
> Queremos $0,8^k < 0,001$. Tire o logaritmo: $k \ln 0,8 < \ln 0,001$.
>
> Divida por $\ln 0,8$, que é negativo, e o sinal da desigualdade vira:
>
> $$
> k > \frac{\ln 0,001}{\ln 0,8} = \frac{-6,908}{-0,223} \approx 30,96
> $$
>
> O primeiro inteiro é **31** passos.

## Difícil

**11.** Em cada linha, o número da diagonal é maior que a soma dos módulos dos outros. Mostre que a matriz tem inversa.

> [!resposta] Ver a resolução
>
> O disco da linha $i$ tem centro $a_{ii}$ e raio $r_i$, a soma dos módulos dos outros. A condição diz $\lvert a_{ii} \rvert > r_i$.
>
> A distância do centro ao zero é $\lvert a_{ii} \rvert$, maior que o raio. Então o zero fica **fora** desse disco, e isso vale para todos.
>
> Todo autovalor está em algum disco. Logo nenhum autovalor é zero.
>
> O determinante é o produto dos autovalores: não é zero, e a matriz tem inversa.

**12.** Use a **inversa** para achar o menor autovalor de $\begin{pmatrix} 2 & 1 \\ 1 & 5 \end{pmatrix}$. Dê um passo a partir de $(1, 0)$.

> [!resposta] Ver a resolução
>
> Os autovalores da inversa são $\frac{1}{\lambda}$. O maior da inversa corresponde ao **menor** de $A$.
>
> Determinante $10 - 1 = 9$: $A^{-1} = \frac{1}{9}\begin{pmatrix} 5 & -1 \\ -1 & 2 \end{pmatrix}$.
>
> Um passo: $(1, 0) \to \frac{1}{9}(5, -1)$. Fique com a direção $(5, -1)$.
>
> Agora Rayleigh em $A$: $A(5, -1) = (10 - 1,\ 5 - 5) = (9, 0)$.
>
> $$
> \frac{5 \cdot 9 + (-1) \cdot 0}{25 + 1} = \frac{45}{26} \approx 1,73
> $$
>
> Exato: $\frac{7 - \sqrt{13}}{2} \approx 1,70$. Um passo só, e já está perto.

**13.** O método falha se o vetor inicial for perpendicular ao autovetor maior? E na prática?

> [!resposta] Ver a resolução
>
> Escreva o começo nos autovetores, $\vec{x} = c_1\vec{v}_1 + c_2\vec{v}_2 + \cdots$. Em uma simétrica, ser perpendicular a $\vec{v}_1$ é ter $c_1 = 0$.
>
> Depois de $k$ passos, essa parte vale $c_1\lambda_1^k\vec{v}_1 = \vec{0}$. **Em conta exata, falha**: o método acha o segundo maior.
>
> **No computador**, cada conta arredonda, e surge um $c_1$ minúsculo, como $10^{-16}$. Ele cresce mais rápido que os outros e acaba vencendo.
>
> Exemplo: com $\lambda_1 = 10$ e $\lambda_2 = 1$, $10^{-16} \cdot 10^{16} = 1$ depois de 16 passos. Um raro caso em que o erro **ajuda**.

**14.** Faça um passo do algoritmo QR em $\begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> **Ache a QR.** A primeira coluna é $(2, 1)$, de tamanho $\sqrt{5}$: $\vec{q}_1 = \frac{(2, 1)}{\sqrt{5}}$. A perpendicular é $\vec{q}_2 = \frac{(-1, 2)}{\sqrt{5}}$.
>
> $R = Q^TA$: $2 \cdot 2 + 1 \cdot 1 = 5$, $\ 2 \cdot 1 + 1 \cdot 2 = 4$, $\ 0$ e $-1 + 4 = 3$, tudo sobre $\sqrt{5}$.
>
> **Multiplique na ordem trocada**, e os dois $\frac{1}{\sqrt{5}}$ viram $\frac{1}{5}$:
>
> $$
> RQ = \frac{1}{5}\begin{pmatrix} 5 & 4 \\ 0 & 3 \end{pmatrix}\begin{pmatrix} 2 & -1 \\ 1 & 2 \end{pmatrix}
> $$
>
> $$
> = \frac{1}{5}\begin{pmatrix} 14 & 3 \\ 3 & 6 \end{pmatrix} = \begin{pmatrix} 2,8 & 0,6 \\ 0,6 & 1,2 \end{pmatrix}
> $$
>
> Fora da diagonal caiu de 1 para $0,6$, e a diagonal vai para 3 e 1, que são os autovalores.

**15.** Você achou o maior autovalor de $A = \begin{pmatrix} 2 & 2 \\ 2 & 5 \end{pmatrix}$: 6, com $\vec{u} = \frac{(1, 2)}{\sqrt{5}}$. Como tirar ele do caminho para achar o próximo?

> [!resposta] Ver a resolução
>
> Tire de $A$ a parte que pertence a $\vec{u}$. Primeiro, $\vec{u}\vec{u}^{\,T} = \frac{1}{5}\begin{pmatrix} 1 & 2 \\ 2 & 4 \end{pmatrix}$.
>
> Vezes 6: $\begin{pmatrix} 1,2 & 2,4 \\ 2,4 & 4,8 \end{pmatrix}$. Subtraia:
>
> $$
> A - 6\vec{u}\vec{u}^{\,T} = \begin{pmatrix} 0,8 & -0,4 \\ -0,4 & 0,2 \end{pmatrix}
> $$
>
> Nela, $\vec{u}$ vira zero: $0,8 \cdot 1 - 0,4 \cdot 2 = 0$. Os outros autovetores são perpendiculares a $\vec{u}$, e não mudaram.
>
> O traço é $0,8 + 0,2 = 1$, soma dos autovalores. Um é 0, então o outro é **1**.
>
> Chama-se **deflação**: rode a potência nessa matriz e ache o próximo.

## Muito difícil

**16.** Em uma simétrica, o vetor está errado em 1%. Quanto erra o quociente de Rayleigh? Teste em $\begin{pmatrix} 5 & 0 \\ 0 & 1 \end{pmatrix}$ com $(1;\ 0,01)$.

> [!resposta] Ver a resolução
>
> O autovetor certo é $(1, 0)$, com autovalor 5. O vetor errado em 1% é $(1;\ 0,01)$.
>
> $A\vec{v} = (5;\ 0,01)$, então:
>
> $$
> \frac{1 \cdot 5 + 0,01 \cdot 0,01}{1 + 0,0001} = \frac{5,0001}{1,0001} \approx 4,9996
> $$
>
> Erro: $0,0004$ em 5, isto é, $0,008\%$. Um erro de 1% no vetor virou quase nada no valor.
>
> O $0,01$ só aparece ao **quadrado**, $0,0001$, porque no topo a curva é plana. Autovalor sai barato; autovetor custa mais.

**17.** Como achar as raízes de $x^3 - 6x^2 + 11x - 6$ com um programa de autovalores?

> [!resposta] Ver a resolução
>
> Procure uma matriz que tenha o polinômio como característico. Na raiz, $x^3 = 6x^2 - 11x + 6$. Use os coeficientes na primeira linha:
>
> $$
> \begin{pmatrix} 6 & -11 & 6 \\ 1 & 0 & 0 \\ 0 & 1 & 0 \end{pmatrix}\begin{pmatrix} x^2 \\ x \\ 1 \end{pmatrix}
> $$
>
> Linha 1: $6x^2 - 11x + 6$, que na raiz é $x^3$. Linha 2: $x^2$. Linha 3: $x$.
>
> Saiu $(x^3, x^2, x) = x(x^2, x, 1)$. Então $(x^2, x, 1)$ é autovetor, e o autovalor é a própria raiz $x$.
>
> Os autovalores são $1$, $2$ e $3$. Confira em $x = 2$: $8 - 24 + 22 - 6 = 0$.
>
> É assim que os programas acham raízes de polinômios: pelo **algoritmo QR**.

**18.** Em uma rede de amigos, mostre que o maior autovalor da matriz de adjacência fica entre a **média** e o **máximo** do número de amigos.

> [!resposta] Ver a resolução
>
> **Por baixo, Rayleigh.** Use $\vec{v} = (1, 1, \ldots, 1)$. $A\vec{v}$ tem, em cada casa, o número de amigos da pessoa. O produto com $\vec{v}$ soma todos, e $\vec{v} \cdot \vec{v} = n$:
>
> $$
> \rho = \frac{\text{soma dos amigos}}{n} = \text{média}
> $$
>
> A matriz é simétrica, então o maior autovalor é pelo menos qualquer quociente: pelo menos a **média**.
>
> **Por cima, Gershgorin.** A diagonal é zero (ninguém é amigo de si), e a soma da linha é o número de amigos. Os discos têm centro 0 e esse raio: nenhum autovalor passa do **máximo**.
>
> Exemplo: no caminho $1 - 2 - 3$, média $\frac{4}{3} \approx 1,33$, máximo 2, e o maior autovalor é $\sqrt{2} \approx 1,41$.

**19.** Rode a potência em $\begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}$ a partir de $(1, 0)$. O que acontece? Conserte.

> [!resposta] Ver a resolução
>
> A matriz troca as casas: $(1, 0) \to (0, 1) \to (1, 0) \to \cdots$. Ela **pisca** para sempre, sem chegar a uma direção.
>
> O motivo: $\lambda^2 - 1 = 0$ dá $1$ e $-1$. Os dois têm o mesmo módulo, e nenhum abafa o outro.
>
> **Conserto:** some $I$. Cada autovalor ganha 1, e viram $2$ e $0$. Os autovetores são os mesmos, $(1, 1)$ e $(1, -1)$.
>
> $$
> \begin{pmatrix} 1 & 1 \\ 1 & 1 \end{pmatrix}\begin{pmatrix} 1 \\ 0 \end{pmatrix} = \begin{pmatrix} 1 \\ 1 \end{pmatrix}
> $$
>
> Em um passo chegou ao autovetor. O autovalor lá é 2. Desconte o 1 que foi somado: **1**.

**20.** Prove o teorema de Gershgorin.

> [!resposta] Ver a resolução
>
> Seja $A\vec{v} = \lambda\vec{v}$, com $\vec{v} \ne \vec{0}$. Escolha $i$ como a casa de **maior módulo** de $\vec{v}$. Ela não é zero.
>
> Escreva a linha $i$: $\sum_j a_{ij}v_j = \lambda v_i$. Passe o termo da diagonal para o outro lado:
>
> $$
> (\lambda - a_{ii})v_i = \sum_{j \ne i} a_{ij}v_j
> $$
>
> Tome módulos. O módulo da soma não passa da soma dos módulos:
>
> $$
> \lvert \lambda - a_{ii} \rvert \lvert v_i \rvert \le \sum_{j \ne i} \lvert a_{ij} \rvert \lvert v_j \rvert
> $$
>
> Divida por $\lvert v_i \rvert$. Como ele é o maior, cada $\frac{\lvert v_j \rvert}{\lvert v_i \rvert} \le 1$:
>
> $$
> \lvert \lambda - a_{ii} \rvert \le \sum_{j \ne i} \lvert a_{ij} \rvert
> $$
>
> A distância de $\lambda$ ao centro não passa do raio: o autovalor está no disco da linha $i$.

## Errou algum? Volte aqui

- **1, 6, 7, 11 e 20:** [Círculos de Gershgorin](/conceitos/circulos-de-gershgorin)
- **2, 5, 8, 16 e 18:** [Quociente de Rayleigh](/conceitos/quociente-de-rayleigh)
- **3, 4, 9, 10, 12, 13, 15 e 19:** [Método da potência](/conceitos/metodo-da-potencia)
- **14 e 17:** [Algoritmo QR](/conceitos/algoritmo-qr)
