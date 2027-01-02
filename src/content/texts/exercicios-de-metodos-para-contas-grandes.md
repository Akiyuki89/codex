> [!analogia] A arrumação da casa
>
> Arrumar a casa inteira de uma vez cansa. Melhor passar por cada cômodo ajeitando um pouco e **repetir a volta**: em poucas voltas está bom. Com um milhão de equações é igual. Ninguém escalona tudo; acerta-se uma letra por vez, olhando as vizinhas, até parar de mudar.

## Um exercício feito do começo ao fim

Um sistema que não está na lista: **resolva $5x + y = 12$ e $x + 4y = 10$ por Gauss-Seidel, a partir de $(0, 0)$.** A resposta exata é $(2, 2)$.

```conta
Ajeitar uma letra por vez
x = \frac{12 - y}{5}, \quad y = \frac{10 - x}{4} | isole cada letra na equação em que ela é mais forte
x = \frac{12 - 0}{5} = 2,4 | volta 1: use o $y$ que você tem, zero
y = \frac{10 - 2,4}{4} = 1,9 | use logo o $x$ novo
x = \frac{12 - 1,9}{5} = 2,02 | volta 2, com o $y$ atualizado
y = \frac{10 - 2,02}{4} = 1,995 | o erro caiu de $0,1$ para $0,005$
x = \frac{12 - 1,995}{5} = 2,001 | volta 3: já está em **$(2, 2)$** na precisão de um preço
```

## Fácil

**1.** Dê um passo de Jacobi em $4x + y = 9$ e $x + 3y = 5$, a partir de $(0, 0)$.

> [!resposta] Ver a resolução
>
> Isole cada letra na sua equação: $x = \frac{9 - y}{4}$ e $y = \frac{5 - x}{3}$.
>
> Jacobi usa os valores **antigos** nas duas. Com $x = 0$ e $y = 0$:
>
> $x = \frac{9 - 0}{4} = 2,25$ e $y = \frac{5 - 0}{3} \approx 1,67$.

**2.** Dá para garantir que Jacobi converge nesse sistema?

> [!resposta] Ver a resolução
>
> O método converge com certeza quando, em cada linha, a diagonal é maior que a soma dos módulos dos outros.
>
> Linha 1: $4 > 1$. Linha 2: $3 > 1$. As duas valem: **sim**.
>
> O motivo: cada volta multiplica o erro por no máximo $\frac{1}{4}$ e $\frac{1}{3}$, e ele encolhe.

**3.** Uma matriz $1000 \times 1000$ só tem números na diagonal e nas duas ao lado. Quantos são?

> [!resposta] Ver a resolução
>
> A diagonal tem 1000 casas. A que fica logo acima começa na coluna 2 e tem 999. A de baixo, 999.
>
> $$
> 1000 + 999 + 999 = 2998
> $$
>
> São $2998$ em $1.000.000$ de casas, cerca de $0,3\%$. Guardar os zeros seria desperdício.

**4.** Quantas multiplicações custa $(10 \times 20)(20 \times 5)$?

> [!resposta] Ver a resolução
>
> O resultado é $10 \times 5$: são 50 casas. Cada casa é uma linha de 20 números vezes uma coluna de 20, com 20 multiplicações.
>
> $$
> 10 \cdot 5 \cdot 20 = 1000
> $$
>
> É o produto dos três tamanhos.

**5.** Em conta exata, em quantos passos o gradiente conjugado resolve um sistema de 50 letras?

> [!resposta] Ver a resolução
>
> Cada passo do gradiente conjugado acerta de vez uma direção, e nunca a estraga depois. Em um espaço de 50 dimensões há 50 direções independentes.
>
> Então são no máximo **50** passos. Na prática, costuma chegar perto bem antes, porque as primeiras direções são as que mais importam.

## Médio

**6.** Dê o segundo passo de Jacobi no exercício 1. A resposta é $(2, 1)$.

> [!resposta] Ver a resolução
>
> Use os valores do primeiro passo, $x = 2,25$ e $y = 1,667$, **os dois antigos**:
>
> $$
> x = \frac{9 - 1,667}{4} = \frac{7,333}{4} \approx 1,833
> $$
>
> $$
> y = \frac{5 - 2,25}{3} = \frac{2,75}{3} \approx 0,917
> $$
>
> O erro caiu de $0,25$ e $0,67$ para $0,17$ e $0,08$.

**7.** Dê dois passos de Gauss-Seidel no mesmo sistema.

> [!resposta] Ver a resolução
>
> Gauss-Seidel usa o valor novo assim que ele aparece.
>
> **Volta 1:** $x = \frac{9 - 0}{4} = 2,25$. Já com ele, $y = \frac{5 - 2,25}{3} \approx 0,917$.
>
> **Volta 2:** $x = \frac{9 - 0,917}{4} \approx 2,021$. Com ele, $y = \frac{5 - 2,021}{3} \approx 0,993$.
>
> O erro é de $0,021$ e $0,007$. Jacobi, no exercício 6, tinha $0,17$ e $0,08$ com o mesmo trabalho.

**8.** $A$ é $50 \times 2$, $B$ é $2 \times 50$ e $C$ é $50 \times 1$. Em que ordem calcular $ABC$?

> [!resposta] Ver a resolução
>
> O custo de um produto é o produto dos três tamanhos.
>
> **$(AB)C$:** $AB$ custa $50 \cdot 2 \cdot 50 = 5000$ e sai $50 \times 50$. Vezes $C$: $50 \cdot 50 \cdot 1 = 2500$. Total 7500.
>
> **$A(BC)$:** $BC$ custa $2 \cdot 50 \cdot 1 = 100$ e sai $2 \times 1$. $A$ vezes isso: $50 \cdot 2 \cdot 1 = 100$. Total **200**.
>
> $\frac{7500}{200} = 37,5$: quase 40 vezes menos, com o mesmo resultado. Passe pelo lado estreito primeiro.

**9.** Guarde $\begin{pmatrix} 5 & 0 & 0 \\ 0 & 0 & 8 \\ 0 & 3 & 0 \end{pmatrix}$ só com os números que importam.

> [!resposta] Ver a resolução
>
> Anote só os que não são zero, como fichas (linha, coluna, valor).
>
> Linha 1: o 5 está na coluna 1, $(1, 1, 5)$. Linha 2: o 8 está na coluna 3, $(2, 3, 8)$. Linha 3: o 3 está na coluna 2, $(3, 2, 3)$.
>
> Três fichas em vez de nove casas. Quem não tem ficha é zero.

**10.** Cada volta de um método divide o erro por 2. Quantas para ir de 1 a $10^{-6}$?

> [!resposta] Ver a resolução
>
> Depois de $k$ voltas, o erro é $\frac{1}{2^k}$. Queremos $\frac{1}{2^k} \le 10^{-6}$, isto é, $2^k \ge 10^6$.
>
> $2^{10} = 1024$, um pouco mais que mil. Então $2^{20} = 1024^2 \approx 1.048.576$, que passa de um milhão. E $2^{19} = 524.288$ não chega.
>
> São **20** voltas.

## Difícil

**11.** Dê um passo de descida em $\begin{pmatrix} 2 & 0 \\ 0 & 8 \end{pmatrix}\vec{x} = (2, 8)$, a partir da origem, com o melhor tamanho de passo.

> [!resposta] Ver a resolução
>
> A direção de descida é o resíduo. Em $\vec{x} = \vec{0}$, $\vec{r} = \vec{b} - \vec{0} = (2, 8)$.
>
> O melhor passo é $\alpha = \frac{\vec{r} \cdot \vec{r}}{\vec{r} \cdot A\vec{r}}$.
>
> Em cima: $4 + 64 = 68$. Embaixo: $A\vec{r} = (4, 64)$, e $2 \cdot 4 + 8 \cdot 64 = 8 + 512 = 520$.
>
> $$
> \alpha = \frac{68}{520} \approx 0,131
> $$
>
> Novo ponto: $0,131 \cdot (2, 8) \approx (0,26;\ 1,05)$.
>
> A resposta é $(1, 1)$. A segunda casa está quase certa, e a primeira, longe: o passo foi escolhido para a direção mais íngreme.

**12.** Por quanto o erro de Jacobi cai a cada passo no exercício 1?

> [!resposta] Ver a resolução
>
> Escreva o erro novo em função do antigo. De $x = \frac{9 - y}{4}$ vem $e_x = -\frac{1}{4}e_y$, e de $y = \frac{5 - x}{3}$ vem $e_y = -\frac{1}{3}e_x$:
>
> $$
> \begin{pmatrix} 0 & -\frac{1}{4} \\ -\frac{1}{3} & 0 \end{pmatrix}
> $$
>
> O autovalor diz quanto o erro encolhe por volta. Traço 0 e determinante $-\frac{1}{12}$: $\lambda^2 = \frac{1}{12}$.
>
> $\lvert \lambda \rvert = \frac{1}{\sqrt{12}} \approx 0,29$: cai para menos de um terço por passo.
>
> Em Gauss-Seidel, o $e_x$ novo já entra no $e_y$: $e_y \to -\frac{1}{3}\left(-\frac{1}{4}e_y\right) = \frac{1}{12}e_y$. É o **quadrado** do outro. Um passo dele vale dois.

**13.** Uma matriz cheia de $10^6 \times 10^6$, com 8 bytes por número. Quanta memória? E se tiver 5 números por linha?

> [!resposta] Ver a resolução
>
> **Cheia:** $10^6 \cdot 10^6 = 10^{12}$ números, com 8 bytes cada: $8 \cdot 10^{12}$ bytes, **8 terabytes**.
>
> **Esparsa:** $5 \cdot 10^6$ números. Cada ficha guarda o valor (8 bytes) e as posições (uns 8 bytes): cerca de 16 bytes.
>
> $$
> 5 \cdot 10^6 \cdot 16 = 8 \cdot 10^7
> $$
>
> São 80 milhões de bytes, 80 megabytes: cem mil vezes menos. Cabe no celular.

**14.** Uma matriz tem números só na diagonal, na primeira linha e na primeira coluna (uma flecha). O que acontece ao escalonar? E se você inverter a ordem das letras?

> [!resposta] Ver a resolução
>
> Veja com 4 letras, marcando com $*$ o que não é zero. A primeira linha é toda cheia, e as outras têm só a primeira casa e a diagonal.
>
> **Ordem original.** Para zerar a casa $(2, 1)$, tire um múltiplo da linha 1. Como ela é cheia, a linha 2 fica cheia também. Acontece com todas: enche **tudo**, e sobra um sistema cheio de $n - 1$ letras.
>
> **Ordem inversa.** A linha cheia vai para o fim. Cada uma das outras tem só a diagonal e a última casa. Ao zerar a casa da última linha, só a última coluna dela muda. Não enche nada.
>
> Custo: no primeiro caso, perto de $n^3$. No segundo, perto de $n$. Reordenar antes pode mudar horas em segundos.

**15.** Strassen usa 7 multiplicações de blocos em vez de 8. Que fração das contas sobra em $1024 \times 1024$, dividindo até o fim?

> [!resposta] Ver a resolução
>
> Cada divisão ao meio troca 8 multiplicações de blocos por 7: sobra $\frac{7}{8}$ do trabalho.
>
> Quantas divisões? $1024 = 2^{10}$, então são 10, até chegar em blocos de $1 \times 1$.
>
> As economias se multiplicam:
>
> $$
> \left(\frac{7}{8}\right)^{10} \approx 0,26
> $$
>
> Resta cerca de um quarto das multiplicações. O preço são mais somas.

## Muito difícil

**16.** Resolva $\begin{pmatrix} 4 & 1 \\ 1 & 3 \end{pmatrix}\vec{x} = (1, 2)$ com os dois passos do gradiente conjugado, a partir de zero.

> [!resposta] Ver a resolução
>
> **Passo 1.** Em $\vec{x} = \vec{0}$, $\vec{r} = \vec{p} = (1, 2)$, com $\vec{r} \cdot \vec{r} = 5$. $A\vec{p} = (4 + 2,\ 1 + 6) = (6, 7)$, e $\vec{p} \cdot A\vec{p} = 6 + 14 = 20$.
>
> $\alpha = \frac{5}{20} = \frac{1}{4}$, e $\vec{x} = \frac{1}{4}(1, 2) = \left(\frac{1}{4}, \frac{1}{2}\right)$.
>
> **Resíduo novo:** $(1, 2) - \frac{1}{4}(6, 7) = \left(-\frac{1}{2}, \frac{1}{4}\right)$, com $\vec{r} \cdot \vec{r} = \frac{1}{4} + \frac{1}{16} = \frac{5}{16}$.
>
> **Direção nova:** $\beta = \frac{5/16}{5} = \frac{1}{16}$. $\vec{p} = \left(-\frac{1}{2}, \frac{1}{4}\right) + \frac{1}{16}(1, 2) = \left(-\frac{7}{16}, \frac{3}{8}\right)$.
>
> **Passo 2.** $A\vec{p} = \left(-\frac{11}{8}, \frac{11}{16}\right)$, e $\vec{p} \cdot A\vec{p} = \frac{77}{128} + \frac{33}{128} = \frac{55}{64}$. Então $\alpha = \frac{5}{16} \div \frac{55}{64} = \frac{4}{11}$.
>
> $$
> \vec{x} = \left(\frac{1}{4} - \frac{7}{44},\ \frac{1}{2} + \frac{3}{22}\right) = \left(\frac{1}{11}, \frac{7}{11}\right)
> $$
>
> Prova real: $\frac{4 + 7}{11} = 1$ e $\frac{1 + 21}{11} = 2$. **Exato** em dois passos.

**17.** A descida simples precisa de cerca de $\kappa$ passos, e o gradiente conjugado, de $\sqrt{\kappa}$. Quanto se ganha com $\kappa = 10^4$? De onde vem a vantagem?

> [!resposta] Ver a resolução
>
> $\sqrt{10^4} = 100$: uns **100 passos** no lugar de $10.000$.
>
> **De onde vem.** A descida simples olha só a inclinação de agora. Num vale estreito, ela desce de um lado, sobe um pouco no outro, e volta a corrigir a mesma direção muitas vezes. É o ziguezague.
>
> O conjugado escolhe cada direção nova de modo a **não estragar** o que já foi acertado. A condição é $\vec{p}_i \cdot A\vec{p}_j = 0$.
>
> No exercício 16: $(1, 2) \cdot \left(-\frac{11}{8}, \frac{11}{16}\right) = -\frac{11}{8} + \frac{11}{8} = 0$. Cada passo resolve de vez uma direção.

**18.** Alguém diz que $AB = C$, com matrizes $n \times n$. Confira muito mais rápido do que multiplicando.

> [!resposta] Ver a resolução
>
> Multiplicar custa cerca de $n^3$. No lugar disso, sorteie um vetor $\vec{r}$ de zeros e uns e compare $A(B\vec{r})$ com $C\vec{r}$.
>
> São três contas de matriz vezes vetor, $3n^2$. Com $n = 1000$: 3 milhões, contra 1 bilhão.
>
> **Se $AB = C$**, sempre bate.
>
> **Se não**, a diferença $D = AB - C$ tem uma casa diferente de zero, $d_{ij}$. Fixe as outras casas de $\vec{r}$: trocar $r_j$ de 0 para 1 muda a casa $i$ de $D\vec{r}$ em $d_{ij}$. Então ela não pode dar zero nos dois casos, e pelo menos metade dos $\vec{r}$ denuncia o erro.
>
> Repita 20 vezes: a chance de ser enganado é no máximo $\frac{1}{2^{20}}$, menos de uma em um milhão. É o teste de Freivalds.

**19.** No PageRank, a matriz é $0,85S + \frac{0,15}{n}J$, com $S$ esparsa e $J$ toda de 1. Ela é cheia. Como multiplicar sem montá-la?

> [!resposta] Ver a resolução
>
> Distribua em vez de montar:
>
> $$
> \left(0,85S + \frac{0,15}{n}J\right)\vec{x} = 0,85(S\vec{x}) + \frac{0,15}{n}(J\vec{x})
> $$
>
> $J$ é toda de 1, então cada casa de $J\vec{x}$ é a **soma** das casas de $\vec{x}$, sempre a mesma.
>
> Logo: faça a conta esparsa $S\vec{x}$, multiplique por $0,85$ e some o mesmo número, $\frac{0,15}{n} \cdot \text{soma}$, em todas as casas. No PageRank a soma é 1.
>
> Com $n = 10^6$ e 10 links por página, são uns 10 milhões de contas, contra $10^{12}$. Não monte a matriz: **aplique**.

**20.** Multiplicar dois polinômios de um milhão de termos pela escola custa $10^{12}$ contas. Como a transformada de Fourier faz com menos de $10^9$?

> [!resposta] Ver a resolução
>
> Cada coeficiente do produto soma muitos pares, $c_k = \sum a_ib_{k-i}$. É uma convolução, e pela escola são $10^6 \cdot 10^6 = 10^{12}$ pares.
>
> Um polinômio também se descreve pelos **valores** que tem em muitos pontos. Nos valores, multiplicar é casa a casa: $p(x)q(x)$.
>
> O caminho rápido: calcule os valores dos dois, multiplique casa a casa e volte aos coeficientes. São três transformadas rápidas, de cerca de $n\log_2 n$ passos.
>
> $$
> 10^6 \cdot 20 = 2 \cdot 10^7
> $$
>
> O produto tem 2 milhões de termos, então dobre o $n$: $3 \cdot 2 \cdot 10^6 \cdot 21 \approx 1,3 \cdot 10^8$. Fica bem abaixo de $10^9$.
>
> É a mesma ideia da diagonalização: na base certa, a matriz cheia vira diagonal.

## Errou algum? Volte aqui

- **1, 2, 6, 7, 10 e 12:** [Métodos iterativos: Jacobi e Gauss-Seidel](/conceitos/metodos-iterativos-para-sistemas)
- **5, 11, 16 e 17:** [Gradiente conjugado](/conceitos/gradiente-conjugado)
- **3, 9, 13, 14 e 19:** [Matrizes esparsas](/conceitos/matrizes-esparsas)
- **4, 8, 15, 18 e 20:** [Multiplicar matrizes mais rápido](/conceitos/multiplicar-matrizes-mais-rapido)
