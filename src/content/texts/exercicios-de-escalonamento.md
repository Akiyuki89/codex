> [!analogia] A escada
>
> Escalonar é arrumar as equações em **escada**: a primeira tem todas as letras, a segunda perde uma, a última tem só uma. Daí é descer pelo corrimão ao contrário: a de baixo já dá a resposta, que ajuda a de cima, e assim até o topo.

## Um exercício feito do começo ao fim

Um sistema de três letras que não está na lista: **resolva $x + y + z = 4$, $\ 2x + 3y + z = 9$, $\ x - y + 2z = 0$**.

```conta
Escalonar e subir a escada
\left(\begin{array}{rrr|r} 1 & 1 & 1 & 4 \\ 2 & 3 & 1 & 9 \\ 1 & -1 & 2 & 0 \end{array}\right) | escreva só os números; a barra é o sinal de igual
\left(\begin{array}{rrr|r} 1 & 1 & 1 & 4 \\ 0 & 1 & -1 & 1 \\ 1 & -1 & 2 & 0 \end{array}\right) | $L_2 - 2L_1$: zera o 2 embaixo do pivô ($9 - 2 \cdot 4 = 1$)
\left(\begin{array}{rrr|r} 1 & 1 & 1 & 4 \\ 0 & 1 & -1 & 1 \\ 0 & -2 & 1 & -4 \end{array}\right) | $L_3 - L_1$: zera o 1 da terceira linha
\left(\begin{array}{rrr|r} 1 & 1 & 1 & 4 \\ 0 & 1 & -1 & 1 \\ 0 & 0 & -1 & -2 \end{array}\right) | $L_3 + 2L_2$: zera o $-2$ ($1 - 2 = -1$ e $-4 + 2 = -2$)
z = 2 | a última linha diz $-z = -2$
y = 1 + z = 3 | a segunda linha diz $y - z = 1$
x = 4 - 3 - 2 = -1 | a primeira linha diz $x + y + z = 4$
2 \cdot (-1) + 3 \cdot 3 + 2 = 9 | prova real na segunda equação original: bateu. **$(-1, 3, 2)$**
```

## Fácil

**1.** Em $\begin{pmatrix} 1 & 2 \\ 3 & 7 \end{pmatrix}$, que jogada zera o 3?

> [!resposta] Ver a resolução
>
> O pivô é o 1 do canto. Para zerar o 3, tire da segunda linha **3 vezes** a primeira, porque $3 - 3 \cdot 1 = 0$.
>
> A jogada é $L_2 \to L_2 - 3L_1$, e ela vale para a linha inteira.
>
> $$
> (3, 7) - 3(1, 2) = (3 - 3,\ 7 - 6) = (0, 1)
> $$
>
> A matriz vira $\begin{pmatrix} 1 & 2 \\ 0 & 1 \end{pmatrix}$.

**2.** Resolva $x + 2y - z = 3$, $\ y + z = 4$, $\ 3z = 6$.

> [!resposta] Ver a resolução
>
> O sistema já está em escada. Comece pela equação que tem uma letra só.
>
> Terceira: $3z = 6$, então $z = 2$.
>
> Segunda: $y + 2 = 4$, então $y = 2$.
>
> Primeira: $x + 2 \cdot 2 - 2 = 3$, isto é, $x + 2 = 3$, então $x = 1$.
>
> Prova real: $1 + 4 - 2 = 3$. Resposta: $(1, 2, 2)$.

**3.** Quantos pivôs tem $\begin{pmatrix} 1 & 5 & 2 \\ 0 & 0 & 3 \\ 0 & 0 & 0 \end{pmatrix}$?

> [!resposta] Ver a resolução
>
> Pivô é o primeiro número diferente de zero de cada linha.
>
> Linha 1: o primeiro é o **1**. Linha 2: pule os zeros, o primeiro é o **3**. Linha 3: só tem zeros, então não tem pivô.
>
> Total: **dois** pivôs, nas colunas 1 e 3. A coluna 2 ficou sem pivô.

**4.** No fim do escalonamento apareceu a linha $(0\ \ 0 \mid 5)$. O que ela diz?

> [!resposta] Ver a resolução
>
> Traduza de volta para equação. Os números antes da barra multiplicam as letras:
>
> $$
> 0x + 0y = 5
> $$
>
> O lado esquerdo é zero para quaisquer $x$ e $y$. A linha afirma que $0 = 5$, o que nunca acontece.
>
> O sistema é **impossível**: nenhuma dupla serve, por melhor que sejam as outras linhas.

**5.** Quantas soluções tem $x + y = 0$ e $2x + 2y = 0$?

> [!resposta] Ver a resolução
>
> Tire o dobro da primeira da segunda: $(2x + 2y) - 2(x + y) = 0 - 0$, isto é, $0 = 0$. A segunda não dizia nada novo.
>
> Sobra $x + y = 0$, uma equação para duas letras. Escolha $x = t$ à vontade: $y = -t$.
>
> São **infinitas** soluções, $(t, -t)$. Por exemplo, $(1, -1)$: $1 - 1 = 0$ e $2 - 2 = 0$.

## Médio

**6.** Resolva $x - y = 1$ e $2x + 3y = 12$.

> [!resposta] Ver a resolução
>
> Tire da segunda o dobro da primeira, para o $x$ sumir:
>
> $$
> (2x + 3y) - 2(x - y) = 12 - 2 \cdot 1
> $$
>
> À esquerda, $2x - 2x = 0$ e $3y + 2y = 5y$. Fica $5y = 10$, então $y = 2$.
>
> Volte à primeira: $x - 2 = 1$, então $x = 3$.
>
> Prova real na segunda: $2 \cdot 3 + 3 \cdot 2 = 6 + 6 = 12$.

**7.** Resolva $x + y + z = 6$, $\ 2x - y + z = 3$, $\ x + 2y - z = 2$.

> [!resposta] Ver a resolução
>
> Zere o $x$ das duas de baixo.
>
> $L_2 - 2L_1$: $-y - 2y = -3y$, $\ z - 2z = -z$ e $3 - 12 = -9$. Fica $-3y - z = -9$.
>
> $L_3 - L_1$: $2y - y = y$, $\ -z - z = -2z$ e $2 - 6 = -4$. Fica $y - 2z = -4$.
>
> Troque essas duas de lugar, porque um pivô 1 dá menos conta. Agora some o triplo de $y - 2z = -4$ à outra:
>
> $$
> -3y - z + 3y - 6z = -9 - 12
> $$
>
> Os $y$ se cancelam, e fica $-7z = -21$.
>
> Então $z = 3$. Subindo: $y = -4 + 2 \cdot 3 = 2$ e $x = 6 - 2 - 3 = 1$.
>
> Prova real na terceira original: $1 + 2 \cdot 2 - 3 = 2$.

**8.** Leve $\begin{pmatrix} 1 & 2 & 3 \\ 2 & 4 & 7 \end{pmatrix}$ à forma reduzida.

> [!resposta] Ver a resolução
>
> Na forma reduzida, cada pivô vale 1 e fica sozinho na sua coluna.
>
> $L_2 - 2L_1$: $(2, 4, 7) - 2(1, 2, 3) = (0, 0, 1)$. O novo pivô está na terceira coluna.
>
> Falta zerar o 3 **acima** dele. $L_1 - 3L_2$: $(1, 2, 3) - 3(0, 0, 1) = (1, 2, 0)$.
>
> $$
> \begin{pmatrix} 1 & 2 & 0 \\ 0 & 0 & 1 \end{pmatrix}
> $$
>
> A segunda coluna não tem pivô, e por isso o 2 pode ficar ali.

**9.** Ache todas as soluções de $x + y + 2z = 5$ e $y - z = 1$.

> [!resposta] Ver a resolução
>
> Há dois pivôs, $x$ e $y$. A letra $z$ ficou sem pivô, então é livre: $z = t$.
>
> Segunda: $y - t = 1$, então $y = 1 + t$.
>
> Primeira: $x = 5 - y - 2z = 5 - (1 + t) - 2t$. Abra o parêntese e junte: $x = 4 - 3t$.
>
> Todas as soluções: $(4 - 3t,\ 1 + t,\ t)$. Cada $t$ dá uma.
>
> Prova real com $t = 1$: $(1, 2, 1)$, e $1 + 2 + 2 = 5$, $\ 2 - 1 = 1$.

**10.** Um sistema homogêneo tem 3 equações e 5 letras. O que dá para garantir?

> [!resposta] Ver a resolução
>
> Cada linha tem no máximo um pivô, e são 3 linhas: no máximo **3 pivôs**.
>
> Cada letra é uma coluna, e são 5 colunas. As que não têm pivô são livres: pelo menos $5 - 3 = 2$.
>
> Homogêneo é o sistema com zeros à direita. Ele sempre aceita a solução toda de zeros, então nunca é impossível.
>
> Juntando: há solução e sobram **pelo menos 2 letras livres**. São infinitas soluções, além da nula.

## Difícil

**11.** Discuta $x + ky = 1$ e $kx + y = 1$, conforme $k$.

> [!resposta] Ver a resolução
>
> Zere o $x$ de baixo com $L_2 - kL_1$. O $y$ fica com $1 - k \cdot k$, e o lado direito com $1 - k$:
>
> $$
> (1 - k^2)y = 1 - k
> $$
>
> Tudo depende de $1 - k^2$ ser zero, e isso acontece em $k = 1$ e $k = -1$.
>
> **$k \ne \pm 1$:** pode dividir. Como $1 - k^2 = (1 - k)(1 + k)$, cancele $1 - k$: $y = \frac{1}{1 + k}$.
>
> Então $x = 1 - ky = 1 - \frac{k}{1 + k} = \frac{1}{1 + k}$. Uma solução só.
>
> **$k = 1$:** $0 = 0$. Sobra $x + y = 1$: infinitas.
>
> **$k = -1$:** $0 \cdot y = 1 - (-1) = 2$. Nenhuma.
>
> Teste com $k = 3$: $x = y = \frac{1}{4}$, e $\frac{1}{4} + \frac{3}{4} = 1$.

**12.** Resolva $x + y = 3$, $\ y + z = 5$, $\ z + w = 7$, $\ w + x = 5$.

> [!resposta] Ver a resolução
>
> Use $x = t$ e vá passando de uma equação para a outra.
>
> Primeira: $y = 3 - t$. Segunda: $z = 5 - y = 5 - 3 + t = 2 + t$. Terceira: $w = 7 - z = 7 - 2 - t = 5 - t$.
>
> Falta a quarta, que serve de teste: $w + x = (5 - t) + t = 5$. Vale para **todo** $t$: são **infinitas** soluções, $(t,\ 3 - t,\ 2 + t,\ 5 - t)$.
>
> O motivo: a 1ª mais a 3ª dá $x + y + z + w = 10$, e a 2ª mais a 4ª dá a mesma coisa. Uma delas sobrava.
>
> Prova real com $t = 1$: $(1, 2, 3, 4)$, com somas $3$, $5$, $7$ e $5$.

**13.** Que condição $a$, $b$ e $c$ precisam cumprir para $x + y = a$, $\ y - z = b$, $\ x + z = c$ ter solução?

> [!resposta] Ver a resolução
>
> Tire a segunda da primeira. O $y$ some:
>
> $$
> (x + y) - (y - z) = a - b \Rightarrow x + z = a - b
> $$
>
> A terceira equação também fala de $x + z$, e diz que vale $c$. As duas só combinam se forem iguais:
>
> $$
> c = a - b
> $$
>
> Cumprida a condição, a terceira é repetida: sobram 2 equações para 3 letras, e há infinitas soluções. Descumprida, nenhuma.
>
> Exemplo: $a = 5$, $b = 2$ pedem $c = 3$. Com $z = 0$: $y = 2$, $x = 3$, e $x + z = 3$.

**14.** $(1, 2, 0)$ e $(3, 1, 1)$ resolvem $A\vec{x} = \vec{b}$. Ache mais uma solução e uma de $A\vec{x} = \vec{0}$.

> [!resposta] Ver a resolução
>
> Chame as soluções de $\vec{p} = (1, 2, 0)$ e $\vec{q} = (3, 1, 1)$. Então $A\vec{p} = \vec{b}$ e $A\vec{q} = \vec{b}$.
>
> Subtraia as duas igualdades. A matriz respeita a subtração:
>
> $$
> A(\vec{q} - \vec{p}) = \vec{b} - \vec{b} = \vec{0}
> $$
>
> Uma solução do homogêneo é $\vec{q} - \vec{p} = (3 - 1,\ 1 - 2,\ 1 - 0) = (2, -1, 1)$.
>
> Some-a de novo a $\vec{q}$: $A(\vec{q} + (2, -1, 1)) = \vec{b} + \vec{0} = \vec{b}$. A solução nova é $(5, 0, 2)$.
>
> Regra geral: toda solução é uma particular mais uma do homogêneo.

**15.** Resolva $\frac{1}{x} + \frac{1}{y} = 5$ e $\frac{2}{x} - \frac{1}{y} = 1$.

> [!resposta] Ver a resolução
>
> Com $x$ e $y$ embaixo da fração, não é linear. Dê nome às frações: $u = \frac{1}{x}$ e $v = \frac{1}{y}$.
>
> Agora é: $u + v = 5$ e $2u - v = 1$.
>
> Some as duas, porque $v$ e $-v$ se cancelam: $3u = 6$, então $u = 2$. Daí $v = 5 - 2 = 3$.
>
> Desfaça a troca: $\frac{1}{x} = 2$ dá $x = \frac{1}{2}$, e $\frac{1}{y} = 3$ dá $y = \frac{1}{3}$.
>
> Prova real na segunda: $\frac{2}{1/2} - \frac{1}{1/3} = 4 - 3 = 1$.

## Muito difícil

**16.** Discuta $x + y + z = 1$, $\ x + 2y + 3z = 2$, $\ x + 3y + az = b$, conforme $a$ e $b$.

> [!resposta] Ver a resolução
>
> Tire a primeira equação das outras duas.
>
> $L_2 - L_1$: $y + 2z = 1$. $\ L_3 - L_1$: $2y + (a - 1)z = b - 1$.
>
> Agora zere o $2y$, com $L_3 - 2L_2$. O $z$ fica com $(a - 1) - 4 = a - 5$, e a direita com $(b - 1) - 2 = b - 3$:
>
> $$
> (a - 5)z = b - 3
> $$
>
> **$a \ne 5$:** divida e ache $z$; depois saem $y$ e $x$. Uma solução.
>
> **$a = 5$ e $b = 3$:** $0 = 0$. O $z$ fica livre: infinitas.
>
> **$a = 5$ e $b \ne 3$:** $0$ é igual a um número que não é zero. Nenhuma.

**17.** Prove que um sistema linear nunca tem **exatamente** duas soluções.

> [!resposta] Ver a resolução
>
> Suponha que existam duas soluções diferentes, $\vec{p}$ e $\vec{q}$: $A\vec{p} = \vec{b}$ e $A\vec{q} = \vec{b}$.
>
> Teste o ponto do meio entre elas. A matriz deixa separar a soma e tirar o $\frac{1}{2}$:
>
> $$
> A\frac{\vec{p} + \vec{q}}{2} = \frac{A\vec{p} + A\vec{q}}{2} = \frac{\vec{b} + \vec{b}}{2} = \vec{b}
> $$
>
> O meio também resolve, e não é $\vec{p}$ nem $\vec{q}$. Já são três.
>
> Repita com o meio entre $\vec{p}$ e esse ponto, e de novo, sem parar: apareceram infinitas.
>
> A reta inteira serve: $A(\vec{p} + t(\vec{q} - \vec{p})) = \vec{b} + t(\vec{b} - \vec{b}) = \vec{b}$. Logo, ter duas obriga a ter infinitas.

**18.** Uma barra tem uma ponta a 0 °C e outra a 100 °C. Em 3 pontos igualmente espaçados no meio, cada temperatura é a média das vizinhas. Ache-as. Por que nenhuma passa de 100?

> [!resposta] Ver a resolução
>
> Chame as temperaturas de $a$, $b$ e $c$. Ser a média das vizinhas é: o dobro dela é a soma das duas.
>
> $2a = 0 + b$, $\ 2b = a + c$ e $2c = b + 100$.
>
> Da primeira, $b = 2a$. Na segunda: $c = 2b - a = 4a - a = 3a$.
>
> Na terceira: $2 \cdot 3a = 2a + 100$, então $4a = 100$ e $a = 25$. Daí $b = 50$ e $c = 75$.
>
> Prova real: $\frac{25 + 75}{2} = 50$.
>
> **Por que nenhuma passa de 100:** imagine que a maior de todas esteja no meio da barra. Ela é a média de duas vizinhas que não passam dela, e isso só acontece se as três forem iguais. Repita com a vizinha, até chegar à ponta. Logo o maior valor está na **borda**, e ali o máximo é 100.

**19.** Escalonar $n$ equações custa cerca de $\frac{2n^3}{3}$ contas. Quantas para $n = 1000$? E se $n$ dobrar?

> [!resposta] Ver a resolução
>
> Troque $n$ por $1000 = 10^3$. O cubo dá $(10^3)^3 = 10^9$:
>
> $$
> \frac{2 \cdot 10^9}{3} \approx 0,667 \cdot 10^9 \approx 667 \text{ milhões}
> $$
>
> Um computador comum faz bilhões de contas por segundo, então leva menos de 1 segundo.
>
> Dobrando $n$: $\frac{2(2n)^3}{3} = 2^3 \cdot \frac{2n^3}{3}$. São **8 vezes** mais contas.
>
> Com $n = 1$ milhão, mil vezes maior, o trabalho cresce $1000^3$, um bilhão de vezes. Por isso os sistemas gigantes pedem outros métodos.

**20.** Discuta $kx + y + z = 1$, $\ x + ky + z = k$, $\ x + y + kz = k^2$.

> [!resposta] Ver a resolução
>
> Comece pelo determinante dos números das letras, que diz quando há solução única:
>
> $$
> \begin{vmatrix} k & 1 & 1 \\ 1 & k & 1 \\ 1 & 1 & k \end{vmatrix} = k^3 + 1 + 1 - 3k
> $$
>
> Essa conta fatora em $(k - 1)^2(k + 2)$. Confira abrindo: $(k^2 - 2k + 1)(k + 2) = k^3 - 3k + 2$.
>
> **$k \ne 1$ e $k \ne -2$:** o determinante não é zero. Uma solução.
>
> **$k = 1$:** as três equações viram $x + y + z = 1$. Sobra um plano inteiro: infinitas.
>
> **$k = -2$:** some as três equações. Cada letra aparece com $-2 + 1 + 1 = 0$, então a esquerda dá 0. A direita dá $1 - 2 + 4 = 3$. Ficou $0 = 3$: nenhuma.

## Errou algum? Volte aqui

- **1:** [Operações elementares](/conceitos/operacoes-elementares)
- **2, 6, 7, 15 e 19:** [Escalonamento](/conceitos/escalonamento)
- **3 e 8:** [Forma escalonada reduzida](/conceitos/forma-escalonada-reduzida)
- **4, 5, 9, 12, 13, 17 e 18:** [Sistemas com uma, nenhuma ou infinitas soluções](/conceitos/quantas-solucoes-tem-um-sistema)
- **10 e 14:** [Sistemas homogêneos](/conceitos/sistemas-homogeneos)
- **11, 16 e 20:** [Sistemas com parâmetro](/conceitos/sistemas-com-parametro)
