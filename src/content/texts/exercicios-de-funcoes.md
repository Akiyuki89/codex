> [!analogia] A máquina de suco
>
> Função é uma máquina: entra uma fruta, sai um suco. Quase todo exercício daqui é uma destas perguntas: **o que pode entrar?** **o que sai?** **dá para voltar do suco à fruta?** Descubra qual delas está sendo feita, e metade do caminho está andado.

## Um exercício feito do começo ao fim

Uma função é uma máquina: o que entra no lugar do $x$ passa pela mesma conta. Aqui a entrada é um **pedaço inteiro**, $x + 2$, e é onde mais gente se perde.

Com $f(x) = x^2 - 3x$, ache $f(x + 2)$ e confira com um número.

```conta
Trocar o $x$ por $x + 2$
f(x + 2) = (x + 2)^2 - 3(x + 2) | no lugar de **cada** $x$ vai $(x + 2)$, com parêntese
(x + 2)^2 = x^2 + 4x + 4 | quadrado da soma: $2 \cdot x \cdot 2 = 4x$ no meio
-3(x + 2) = -3x - 6 | o $-3$ multiplica os dois pedaços
f(x + 2) = x^2 + 4x + 4 - 3x - 6 | ponha os dois resultados de volta
f(x + 2) = x^2 + x - 2 | junte os parecidos: $4x - 3x = x$ e $4 - 6 = -2$
```

Prova real com $x = 1$. Pela fórmula nova, $f(3) = 1 + 1 - 2 = 0$. Pela fórmula do começo, entrando com 3: $f(3) = 9 - 9 = 0$. Os dois caminhos chegaram ao mesmo lugar.

## Fácil

**1.** Com $f(x) = 2x^2 - 1$, calcule $f(3)$, $f(-3)$ e $f(0)$.

> [!resposta] Ver a resolução
>
> Troque o $x$ pelo número, com parêntese, e faça primeiro a potência.
>
> $$
> f(3) = 2 \cdot (3)^2 - 1 = 2 \cdot 9 - 1 = 17
> $$
>
> Com $-3$, lembre que $(-3) \cdot (-3) = 9$, positivo:
>
> $$
> f(-3) = 2 \cdot (-3)^2 - 1 = 2 \cdot 9 - 1 = 17
> $$
>
> Com zero:
>
> $$
> f(0) = 2 \cdot 0 - 1 = -1
> $$
>
> Duas entradas diferentes, $3$ e $-3$, deram a mesma saída. Isso pode: o quadrado apaga o sinal.

**2.** “A cada aluno, a nota da prova.” É função? E “a cada nota, o aluno que tirou”?

> [!resposta] Ver a resolução
>
> Para ser função, cada entrada tem de ter **uma** saída, sem dúvida.
>
> **Aluno para nota:** escolha um aluno qualquer, como a Bia. Ela tirou 7 na prova, e só isso. Cada aluno tem uma nota só, então **é** função.
>
> **Nota para aluno:** escolha a nota 7. A Bia tirou 7, e o Davi também. A máquina não saberia qual dos dois devolver. **Não é** função.
>
> Repare que dois alunos com a mesma nota não atrapalham a primeira. O proibido é uma entrada com duas saídas. Duas entradas com a mesma saída pode.

**3.** Ache o domínio de $f(x) = \dfrac{5}{x - 3}$.

> [!resposta] Ver a resolução
>
> O domínio são os números que **podem entrar**. Aqui há uma divisão, e não se divide por zero. Então o de baixo não pode ser zero:
>
> $$
> x - 3 \ne 0
> $$
>
> Some 3 dos dois lados:
>
> $$
> x \ne 3
> $$
>
> Não há raiz nem outra divisão, então nada mais atrapalha. O domínio é todo número real, menos o 3.
>
> Confira perto do problema: $f(4) = \frac{5}{1} = 5$ existe, e $f(3) = \frac{5}{0}$ não existe.

**4.** Uma reta tem $f(x) = -3x + 12$. Onde ela corta os dois eixos?

> [!resposta] Ver a resolução
>
> No eixo **vertical**, todo ponto tem $x = 0$. Troque:
>
> $$
> f(0) = -3 \cdot 0 + 12 = 12
> $$
>
> Ela corta em $(0, 12)$.
>
> No eixo **horizontal**, todo ponto tem altura zero. Então faça a função valer 0:
>
> $$
> -3x + 12 = 0
> $$
>
> Passe o 12, tirando-o dos dois lados: $-3x = -12$. Divida por $-3$:
>
> $$
> x = \frac{-12}{-3} = 4
> $$
>
> Ela corta em $(4, 0)$. Confira: $-3 \cdot 4 + 12 = 0$.

**5.** O gráfico de $y = x^2$ desceu 5 unidades. Qual é a nova função?

> [!resposta] Ver a resolução
>
> Descer 5 é tirar 5 da **altura** de cada ponto. A altura é o resultado, o $y$. Então o $-5$ entra depois do quadrado, fora dele:
>
> $$
> y = x^2 - 5
> $$
>
> Confira com alguns pontos. Em $x = 0$, a altura era $0$ e agora é $-5$. Em $x = 2$, era $4$ e agora é $4 - 5 = -1$. Todos desceram 5.
>
> Cuidado: $y = (x - 5)^2$ é outra coisa. Com o $-5$ dentro, a parábola anda 5 para a **direita**.

## Médio

**6.** Ache o domínio de $f(x) = \sqrt{x + 2} + \sqrt{5 - x}$.

> [!resposta] Ver a resolução
>
> Raiz quadrada não aceita número negativo. São duas raízes, e as **duas** precisam existir ao mesmo tempo.
>
> Primeira raiz:
>
> $$
> x + 2 \ge 0 \quad \Rightarrow \quad x \ge -2
> $$
>
> Segunda raiz. Some $x$ dos dois lados, para não lidar com o sinal de menos:
>
> $$
> 5 - x \ge 0 \quad \Rightarrow \quad 5 \ge x
> $$
>
> Junte as duas condições: $x$ é pelo menos $-2$ **e** no máximo $5$.
>
> $$
> -2 \le x \le 5, \quad \text{ou} \quad [-2, 5]
> $$
>
> Confira com um de dentro e um de fora. Em $x = 0$: $\sqrt{2} + \sqrt{5}$, existe. Em $x = 6$: a segunda raiz seria $\sqrt{-1}$, não existe.

**7.** Com $f(x) = 4x + 1$ e $g(x) = x^2 - 2$, ache $f(g(3))$ e a fórmula de $g(f(x))$.

> [!resposta] Ver a resolução
>
> Na composta, comece pela função de **dentro**. Em $f(g(3))$, a de dentro é $g$:
>
> $$
> g(3) = 3^2 - 2 = 9 - 2 = 7
> $$
>
> O 7 que saiu de $g$ entra em $f$:
>
> $$
> f(7) = 4 \cdot 7 + 1 = 29
> $$
>
> Agora $g(f(x))$: a fórmula de $f$ inteira entra no lugar do $x$ de $g$, com parêntese.
>
> $$
> g(f(x)) = (4x + 1)^2 - 2
> $$
>
> Abra o quadrado: $(4x)^2 = 16x^2$, o do meio é $2 \cdot 4x \cdot 1 = 8x$, e $1^2 = 1$.
>
> $$
> 16x^2 + 8x + 1 - 2 = 16x^2 + 8x - 1
> $$
>
> Confira com $x = 1$: $f(1) = 5$ e $g(5) = 23$. Pela fórmula, $16 + 8 - 1 = 23$.

**8.** Ache a inversa de $f(x) = \dfrac{2x - 1}{3}$ e confira com um número.

> [!resposta] Ver a resolução
>
> A inversa faz o caminho de volta: dado o resultado $y$, ela diz quem entrou. Então isole o $x$.
>
> $$
> y = \frac{2x - 1}{3}
> $$
>
> O 3 divide. Multiplique os dois lados por 3:
>
> $$
> 3y = 2x - 1
> $$
>
> Some 1 dos dois lados e depois divida por 2:
>
> $$
> x = \frac{3y + 1}{2}
> $$
>
> Por costume, a entrada se chama $x$. Troque a letra:
>
> $$
> f^{-1}(x) = \frac{3x + 1}{2}
> $$
>
> Confira com o 5. Na ida, $f(5) = \frac{10 - 1}{3} = 3$. Na volta, $f^{-1}(3) = \frac{9 + 1}{2} = 5$. Voltou ao começo.

**9.** Classifique como par, ímpar ou nenhuma das duas: $f(x) = x^3 + x$, $\ g(x) = x^4 + 3$, $\ h(x) = x^2 + x$.

> [!resposta] Ver a resolução
>
> O teste é sempre o mesmo: troque $x$ por $-x$ e compare. Se nada mudou, é **par**. Se tudo trocou de sinal, é **ímpar**.
>
> $f$: um número negativo ao cubo continua negativo.
>
> $$
> f(-x) = (-x)^3 + (-x) = -x^3 - x = -f(x)
> $$
>
> Os dois termos trocaram de sinal: **ímpar**.
>
> $g$: expoente 4 apaga o sinal, e o 3 não depende do $x$.
>
> $$
> g(-x) = (-x)^4 + 3 = x^4 + 3 = g(x)
> $$
>
> Nada mudou: **par**.
>
> $h$: um termo muda e o outro não.
>
> $$
> h(-x) = (-x)^2 + (-x) = x^2 - x
> $$
>
> Não é $h(x)$ nem $-h(x)$. Com números: $h(2) = 6$ e $h(-2) = 2$. **Nenhuma** das duas.

**10.** O estacionamento cobra R\$ 10 pela primeira hora e R\$ 6 por hora a mais. Escreva o preço para $t$ horas inteiras, com $t \ge 1$. Quanto custam 5 horas?

> [!resposta] Ver a resolução
>
> A primeira hora custa R\$ 10. Quem fica $t$ horas paga a primeira por esse preço, e sobram $t - 1$ horas a R\$ 6:
>
> $$
> P(t) = 10 + 6(t - 1)
> $$
>
> Abra o parêntese e junte os números:
>
> $$
> P(t) = 10 + 6t - 6 = 6t + 4
> $$
>
> Para 5 horas:
>
> $$
> P(5) = 6 \cdot 5 + 4 = 34
> $$
>
> São **R\$ 34**.
>
> Confira somando hora por hora: $10 + 6 + 6 + 6 + 6 = 34$. E com 1 hora, $6 + 4 = 10$, o preço da primeira.

## Difícil

**11.** A imagem de $f(x) = x^2 - 6x + 11$ é qual?

> [!resposta] Ver a resolução
>
> A imagem são as alturas que a função alcança. Para ver o menor valor, **complete o quadrado**.
>
> Pegue a metade do 6, que é 3. O quadrado $(x - 3)^2$ abre assim:
>
> $$
> (x - 3)^2 = x^2 - 6x + 9
> $$
>
> Nós temos 11, e não 9. Então sobram 2:
>
> $$
> x^2 - 6x + 11 = (x^2 - 6x + 9) + 2
> $$
>
> $$
> f(x) = (x - 3)^2 + 2
> $$
>
> Um quadrado nunca é negativo. O menor que ele pode ser é 0, quando $x = 3$. Então o menor valor de $f$ é $0 + 2 = 2$.
>
> Para cima não há limite: quanto mais longe do 3, maior o quadrado. A imagem é $[2, \infty)$.
>
> Confira: $f(3) = 9 - 18 + 11 = 2$, e os vizinhos $f(2) = 3$ e $f(4) = 3$ são maiores.

**12.** O ponto $(6, 4)$ está no gráfico de $f$. Que ponto está no gráfico de $y = -f(2x) + 1$?

> [!resposta] Ver a resolução
>
> O ponto $(6, 4)$ diz uma coisa: $f(6) = 4$. É a única informação que temos sobre $f$, então é ela que precisa aparecer.
>
> **A entrada.** Em $-f(2x) + 1$, quem entra em $f$ é $2x$. Para usar o que sabemos, $2x$ tem de valer 6:
>
> $$
> 2x = 6 \quad \Rightarrow \quad x = 3
> $$
>
> **A altura.** Com $x = 3$, troque $f(6)$ por 4:
>
> $$
> y = -f(6) + 1 = -4 + 1 = -3
> $$
>
> O ponto é $(3, -3)$.
>
> Repare: o que está dentro do parêntese mexe na posição $x$, e ao contrário (o 2 **dividiu** o 6). O que está fora mexe na altura, na ordem da conta.

**13.** Ache $a$ para a função emendar em $x = 2$, sem salto: $f(x) = \begin{cases} ax + 1, & x < 2 \\ x^2 + 3, & x \ge 2 \end{cases}$

> [!resposta] Ver a resolução
>
> Emendar sem salto quer dizer que os dois pedaços chegam à **mesma altura** em $x = 2$.
>
> O segundo pedaço vale em $x = 2$. A altura dele:
>
> $$
> 2^2 + 3 = 4 + 3 = 7
> $$
>
> O primeiro vale até perto de 2. Chegando lá, a altura dele é:
>
> $$
> a \cdot 2 + 1 = 2a + 1
> $$
>
> Iguale as duas alturas:
>
> $$
> 2a + 1 = 7
> $$
>
> Tire 1 dos dois lados, $2a = 6$, e divida por 2: $a = 3$.
>
> Confira: com $a = 3$, o primeiro pedaço é $3x + 1$, que em $x = 2$ dá $7$. É a mesma altura do segundo.

**14.** $f(x) = \dfrac{x}{x - 1}$. Calcule $f(f(x))$. O que isso diz sobre a inversa?

> [!resposta] Ver a resolução
>
> Em $f(f(x))$, a própria $f$ entra no lugar de cada $x$ da $f$. Há dois lugares:
>
> $$
> f(f(x)) = \frac{\frac{x}{x - 1}}{\frac{x}{x - 1} - 1}
> $$
>
> Arrume só o de baixo. Escreva o 1 com o mesmo denominador, $1 = \frac{x - 1}{x - 1}$:
>
> $$
> \frac{x}{x - 1} - \frac{x - 1}{x - 1} = \frac{x - x + 1}{x - 1} = \frac{1}{x - 1}
> $$
>
> Agora é uma fração dividida por outra. Inverta a de baixo e multiplique:
>
> $$
> \frac{x}{x - 1} \cdot \frac{x - 1}{1} = x
> $$
>
> O $(x - 1)$ cortou, e sobrou $x$, para todo $x \ne 1$.
>
> Aplicar $f$ duas vezes devolve o começo. Quem desfaz $f$ é ela mesma: $f$ é a **própria inversa**.
>
> Confira com 3: $f(3) = \frac{3}{2}$ e $f(1,5) = \frac{1,5}{0,5} = 3$. Voltou.

**15.** $f$ é par e $g$ é ímpar. O produto $f(x) \cdot g(x)$ é par ou ímpar? Prove.

> [!resposta] Ver a resolução
>
> Dê um nome ao produto: $h(x) = f(x) \cdot g(x)$. Para saber se é par ou ímpar, troque $x$ por $-x$:
>
> $$
> h(-x) = f(-x) \cdot g(-x)
> $$
>
> Agora use o que foi dado. $f$ é par, então $f(-x) = f(x)$. E $g$ é ímpar, então $g(-x) = -g(x)$:
>
> $$
> h(-x) = f(x) \cdot \big(-g(x)\big)
> $$
>
> Tire o sinal de menos para a frente:
>
> $$
> h(-x) = -f(x) \cdot g(x) = -h(x)
> $$
>
> Trocar o sinal da entrada trocou o sinal da saída: o produto é **ímpar**.
>
> Exemplo: $f(x) = x^2$ é par e $g(x) = x$ é ímpar. O produto é $x^3$, que é ímpar: $2^3 = 8$ e $(-2)^3 = -8$.

## Muito difícil

**16.** $f(x + 1) = x^2 + 4x$. Ache $f(x)$.

> [!resposta] Ver a resolução
>
> Sabemos o que $f$ faz quando entra $x + 1$. Queremos saber o que ela faz quando entra uma letra sozinha. Dê um nome à entrada:
>
> $$
> u = x + 1 \quad \Rightarrow \quad x = u - 1
> $$
>
> Troque cada $x$ por $u - 1$ na fórmula dada:
>
> $$
> f(u) = (u - 1)^2 + 4(u - 1)
> $$
>
> Abra os dois pedaços:
>
> $$
> f(u) = u^2 - 2u + 1 + 4u - 4
> $$
>
> Junte os parecidos: $-2u + 4u = 2u$ e $1 - 4 = -3$.
>
> $$
> f(u) = u^2 + 2u - 3
> $$
>
> O nome da letra não importa. Escreva com $x$: $f(x) = x^2 + 2x - 3$.
>
> Confira com $x = 2$ na original: $f(3) = 4 + 8 = 12$. Na resposta: $f(3) = 9 + 6 - 3 = 12$.

**17.** Mostre que toda função é a soma de uma par com uma ímpar. Faça com $f(x) = x^3 + 2x^2 - 5$.

> [!resposta] Ver a resolução
>
> A ideia é tirar a média de $f(x)$ com $f(-x)$, e também a metade da diferença:
>
> $$
> P(x) = \frac{f(x) + f(-x)}{2} \qquad I(x) = \frac{f(x) - f(-x)}{2}
> $$
>
> **$P$ é par:** trocar $x$ por $-x$ só muda a ordem da soma. **$I$ é ímpar:** trocar $x$ por $-x$ inverte a subtração, e o sinal vira.
>
> Some as duas. Os $f(-x)$ se cancelam, e sobram duas metades de $f(x)$:
>
> $$
> P(x) + I(x) = \frac{2f(x)}{2} = f(x)
> $$
>
> Isso vale para qualquer função que aceite $x$ e $-x$.
>
> Agora com $f(x) = x^3 + 2x^2 - 5$. Primeiro, $f(-x) = -x^3 + 2x^2 - 5$. Na soma, o $x^3$ some:
>
> $$
> P(x) = \frac{4x^2 - 10}{2} = 2x^2 - 5
> $$
>
> Na diferença, somem o $2x^2$ e o $-5$:
>
> $$
> I(x) = \frac{2x^3}{2} = x^3
> $$
>
> Confira: $2x^2 - 5 + x^3$ é a função do começo.

**18.** Ache o domínio de $f(x) = \sqrt{\dfrac{x - 1}{4 - x}}$.

> [!resposta] Ver a resolução
>
> Há duas exigências. O de dentro da raiz não pode ser negativo, e o de baixo da fração não pode ser zero, ou seja, $x \ne 4$.
>
> Veja onde cada parte troca de sinal: a de cima em $x = 1$, e a de baixo em $x = 4$. Isso corta a reta em três trechos. Teste um número de cada.
>
> **Antes do 1**, com $x = 0$: $\frac{-1}{4}$, negativo. Não serve.
>
> **Entre 1 e 4**, com $x = 2$: $\frac{1}{2}$, positivo. Serve.
>
> **Depois do 4**, com $x = 5$: $\frac{4}{-1} = -4$, negativo. Não serve.
>
> Agora as pontas. Em $x = 1$, a fração vale $\frac{0}{3} = 0$, e raiz de zero existe: o 1 **entra**. Em $x = 4$, divide por zero: o 4 **não entra**.
>
> Domínio: $1 \le x < 4$, ou $[1, 4[$.

**19.** $f(x) = x^2 - 4x$ não tem inversa na reta toda. Corte o domínio em $x \ge 2$ e ache-a.

> [!resposta] Ver a resolução
>
> Na reta toda, duas entradas dão a mesma saída: $f(0) = 0$ e $f(4) = 0$. A volta ficaria sem saber qual escolher. Por isso o corte em $x \ge 2$.
>
> Para isolar o $x$, que aparece duas vezes, complete o quadrado. Como $(x - 2)^2 = x^2 - 4x + 4$, sobra $-4$:
>
> $$
> y = (x - 2)^2 - 4
> $$
>
> Some 4 dos dois lados:
>
> $$
> (x - 2)^2 = y + 4
> $$
>
> Tire a raiz. Em geral seriam duas respostas, $+$ e $-$. Mas $x \ge 2$ faz $x - 2$ ser positivo ou zero, então só vale a positiva:
>
> $$
> x - 2 = \sqrt{y + 4}
> $$
>
> $$
> x = 2 + \sqrt{y + 4}
> $$
>
> Troque a letra: $f^{-1}(x) = 2 + \sqrt{x + 4}$, para $x \ge -4$, porque a raiz não aceita negativo.
>
> Confira com 5: $f(5) = 25 - 20 = 5$ e $f^{-1}(5) = 2 + \sqrt{9} = 5$.

**20.** $f$ cumpre $f(x + y) = f(x) + f(y)$ para todos os números, e $f(2) = 6$. Quanto valem $f(0)$, $f(10)$ e $f\left(\frac{1}{2}\right)$?

> [!resposta] Ver a resolução
>
> A regra deixa partir a entrada em pedaços e somar os resultados. Use isso com pedaços bem escolhidos.
>
> **$f(0)$:** escreva $0 = 0 + 0$.
>
> $$
> f(0) = f(0) + f(0)
> $$
>
> Tire $f(0)$ dos dois lados: sobra $0 = f(0)$.
>
> **$f(10)$:** escreva $10 = 2 + 2 + 2 + 2 + 2$, cinco vezes o 2.
>
> $$
> f(10) = 5 \cdot f(2) = 5 \cdot 6 = 30
> $$
>
> **$f\left(\frac{1}{2}\right)$:** quatro metades formam 2.
>
> $$
> 4 \cdot f\left(\tfrac{1}{2}\right) = f(2) = 6
> $$
>
> Divida por 4: $f\left(\frac{1}{2}\right) = \frac{6}{4} = 1,5$.
>
> Confira o padrão: em todos, a saída é 3 vezes a entrada. Nesses pontos ela se comporta como $3x$.

## Errou algum? Volte aqui

- **1, 2 e 20:** [O que é uma função](/conceitos/o-que-e-uma-funcao-matematica)
- **3, 6, 11 e 18:** [Domínio, contradomínio e imagem](/conceitos/dominio-contradominio-e-imagem)
- **4:** [Ler e desenhar gráficos](/conceitos/ler-e-desenhar-graficos)
- **7 e 16:** [Função composta](/conceitos/funcao-composta)
- **8, 14 e 19:** [Função inversa](/conceitos/funcao-inversa)
- **9, 15 e 17:** [Funções pares e ímpares](/conceitos/funcoes-pares-e-impares)
- **5 e 12:** [Deslocar, esticar e refletir gráficos](/conceitos/deslocar-esticar-e-refletir-graficos)
- **10 e 13:** [Funções por partes](/conceitos/funcoes-por-partes)
