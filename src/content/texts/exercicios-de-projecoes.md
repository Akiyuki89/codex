> [!analogia] A sombra ao meio-dia
>
> Ao meio-dia, a sombra de uma vara fica bem embaixo dela: é a **projeção** no chão. O pedaço que falta, da ponta da vara até a sombra, está em pé, perpendicular ao chão. Toda projeção é essa cena: o que o chão consegue mostrar mais o que ele não consegue.

```figura
titulo: A sombra é o ponto mais perto
plano: -1 6 -0.8 4.4
altura: igual
controle: x 0 5 3 0.5
leitura: distância ao ponto testado: {raiz((3-x)^2+9)}
segmento neutro: -1 0 6 0
seta verde: 0 0 3 3
seta ambar: 0 0 3 0
tracejado lilas: 3 3 x 0
ponto lilas: x 0
```

## Um exercício feito do começo ao fim

Uma sombra que não está na lista: **projete $\vec{v} = (5, 1)$ na reta de $\vec{u} = (1, 2)$ e ache a distância do ponto à reta.**

```conta
A sombra, a sobra e a distância
\vec{v} \cdot \vec{u} = 5 \cdot 1 + 1 \cdot 2 = 7 | quanto $\vec{v}$ aponta na direção de $\vec{u}$
\vec{u} \cdot \vec{u} = 1 + 4 = 5 | o tamanho de $\vec{u}$ ao quadrado, para compensar
\vec{p} = \frac{7}{5}(1, 2) = (1,4;\ 2,8) | a sombra: esse número vezes a direção da reta
\vec{r} = (5, 1) - (1,4;\ 2,8) = (3,6;\ -1,8) | a sobra: o que a reta não consegue mostrar
\vec{r} \cdot \vec{u} = 3,6 - 3,6 = 0 | prova real: a sobra é perpendicular à reta
\lVert \vec{r} \rVert = \sqrt{12,96 + 3,24} = \sqrt{16,2} | a distância é o tamanho da sobra
\approx 4,02 | bem perto de 4
```

## Fácil

**1.** Deixe $(2, -2, 1)$ com tamanho 1.

> [!resposta] Ver a resolução
>
> Ache o tamanho: $\sqrt{4 + 4 + 1} = \sqrt{9} = 3$.
>
> Divida cada casa por ele. A direção fica a mesma, e o tamanho vira 1:
>
> $$
> \left(\frac{2}{3}, -\frac{2}{3}, \frac{1}{3}\right)
> $$
>
> Prova real: $\frac{4 + 4 + 1}{9} = 1$.

**2.** Projete $(4, 7)$ no eixo $x$.

> [!resposta] Ver a resolução
>
> Projetar no eixo $x$ é descer em linha reta até ele. O $x$ não muda e a altura vira zero: $(4, 0)$.
>
> Pela fórmula, com $\vec{u} = (1, 0)$: $\frac{4 \cdot 1 + 7 \cdot 0}{1}(1, 0) = (4, 0)$.

**3.** Qual é a distância de $(4, 7)$ ao eixo $x$?

> [!resposta] Ver a resolução
>
> A distância é o tamanho do que sobrou depois de tirar a sombra:
>
> $$
> (4, 7) - (4, 0) = (0, 7)
> $$
>
> Tamanho: $\sqrt{0 + 49} = 7$. É a altura do ponto.

**4.** $\begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}$ é ortogonal?

> [!resposta] Ver a resolução
>
> Ortogonal é a matriz com colunas de tamanho 1 e perpendiculares entre si.
>
> Colunas: $(0, 1)$ e $(1, 0)$. Tamanhos: $\sqrt{0 + 1} = 1$ e $\sqrt{1 + 0} = 1$. Produto entre elas: $0 \cdot 1 + 1 \cdot 0 = 0$.
>
> **Sim.** Ela é um espelho, e espelho não estica nada.

**5.** $Q$ é ortogonal e $\lVert \vec{v} \rVert = 6$. Quanto mede $Q\vec{v}$? Quem é $Q^{-1}$?

> [!resposta] Ver a resolução
>
> Ortogonal quer dizer $Q^TQ = I$. Calcule o tamanho de $Q\vec{v}$ ao quadrado:
>
> $$
> (Q\vec{v})^T(Q\vec{v}) = \vec{v}^{\,T}Q^TQ\vec{v} = \vec{v}^{\,T}\vec{v}
> $$
>
> É o mesmo de $\vec{v}$: continua **6**. Matriz ortogonal não estica.
>
> E $Q^TQ = I$ diz quem desfaz $Q$: a inversa é $Q^T$. Nem é preciso escalonar.

## Médio

**6.** Projete $(6, 3, 0)$ na reta de $(1, 1, 1)$.

> [!resposta] Ver a resolução
>
> Use $\frac{\vec{v} \cdot \vec{u}}{\vec{u} \cdot \vec{u}}\vec{u}$.
>
> Em cima: $6 + 3 + 0 = 9$. Embaixo: $1 + 1 + 1 = 3$. O número é $\frac{9}{3} = 3$.
>
> A projeção é $3(1, 1, 1) = (3, 3, 3)$. Projetar nessa reta troca tudo pela **média**: $\frac{6 + 3 + 0}{3} = 3$.
>
> Prova real: a sobra $(3, 0, -3)$ tem produto $3 + 0 - 3 = 0$ com $(1, 1, 1)$.

**7.** Ache as coordenadas de $(7, 1)$ na base $\left(\frac{3}{5}, \frac{4}{5}\right)$, $\left(-\frac{4}{5}, \frac{3}{5}\right)$.

> [!resposta] Ver a resolução
>
> Os dois vetores medem 1 e são perpendiculares. Em base ortonormal, cada coordenada é um produto interno, sem sistema.
>
> Primeira: $7 \cdot \frac{3}{5} + 1 \cdot \frac{4}{5} = \frac{21 + 4}{5} = 5$.
>
> Segunda: $7 \cdot \left(-\frac{4}{5}\right) + 1 \cdot \frac{3}{5} = \frac{-28 + 3}{5} = -5$.
>
> Coordenadas: $(5, -5)$. Prova real: $5\left(\frac{3}{5}, \frac{4}{5}\right) - 5\left(-\frac{4}{5}, \frac{3}{5}\right) = (3 + 4,\ 4 - 3) = (7, 1)$.
>
> O tamanho também bate: $25 + 25 = 49 + 1$.

**8.** Ortogonalize $(1, 1, 0)$ e $(1, 0, 1)$.

> [!resposta] Ver a resolução
>
> Gram-Schmidt: fique com o primeiro, $\vec{u} = (1, 1, 0)$, e tire do segundo a sombra nele.
>
> Produto: $(1, 0, 1) \cdot (1, 1, 0) = 1$. Embaixo: $\vec{u} \cdot \vec{u} = 2$. A sombra é $\frac{1}{2}(1, 1, 0)$.
>
> $$
> (1, 0, 1) - \left(\frac{1}{2}, \frac{1}{2}, 0\right) = \left(\frac{1}{2}, -\frac{1}{2}, 1\right)
> $$
>
> Multiplique por 2, para sumir com as frações: $(1, -1, 2)$. A direção não muda.
>
> Prova real: $(1, 1, 0) \cdot (1, -1, 2) = 1 - 1 + 0 = 0$.

**9.** Projete $(4, 0, 1)$ no plano gerado por eles. Qual é a distância?

> [!resposta] Ver a resolução
>
> Com base **ortogonal**, a sombra no plano é a soma das sombras em cada vetor.
>
> Em $(1, 1, 0)$: $\frac{4 + 0 + 0}{2} = 2$, e dá $(2, 2, 0)$.
>
> Em $(1, -1, 2)$: $\frac{4 - 0 + 2}{1 + 1 + 4} = \frac{6}{6} = 1$, e dá $(1, -1, 2)$.
>
> Some: $(3, 1, 2)$. Essa é a projeção.
>
> A sobra é $(4, 0, 1) - (3, 1, 2) = (1, -1, -1)$, de tamanho $\sqrt{1 + 1 + 1} = \sqrt{3} \approx 1,73$: a distância.
>
> Prova real: a sobra é perpendicular aos dois. $1 - 1 + 0 = 0$ e $1 + 1 - 2 = 0$.

**10.** Ache a QR de $\begin{pmatrix} 3 & 1 \\ 4 & 3 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> As colunas são $\vec{a}_1 = (3, 4)$ e $\vec{a}_2 = (1, 3)$.
>
> **Primeira:** o tamanho é $\sqrt{9 + 16} = 5$, então $r_{11} = 5$ e $\vec{q}_1 = \left(\frac{3}{5}, \frac{4}{5}\right)$.
>
> **Sombra da segunda:** $r_{12} = \vec{a}_2 \cdot \vec{q}_1 = \frac{3 + 12}{5} = 3$.
>
> **Sobra:** $(1, 3) - 3(0,6;\ 0,8) = (1 - 1,8;\ 3 - 2,4) = (-0,8;\ 0,6)$. O tamanho é $\sqrt{0,64 + 0,36} = 1$, então $r_{22} = 1$, e ela já é $\vec{q}_2$.
>
> $$
> Q = \begin{pmatrix} 0,6 & -0,8 \\ 0,8 & 0,6 \end{pmatrix}, \quad R = \begin{pmatrix} 5 & 3 \\ 0 & 1 \end{pmatrix}
> $$
>
> Prova real, segunda coluna de $QR$: $(0,6 \cdot 3 - 0,8;\ 0,8 \cdot 3 + 0,6) = (1, 3)$.

## Difícil

**11.** Ache a matriz de Householder que leva $(3, 4)$ em $(5, 0)$.

> [!resposta] Ver a resolução
>
> O espelho que troca dois vetores de mesmo tamanho tem a normal na diferença deles. Os dois medem 5.
>
> $\vec{w} = (3, 4) - (5, 0) = (-2, 4)$, e $\vec{w} \cdot \vec{w} = 4 + 16 = 20$.
>
> A matriz é $I - \frac{2}{\vec{w} \cdot \vec{w}}\vec{w}\vec{w}^{\,T}$, com $\vec{w}\vec{w}^{\,T} = \begin{pmatrix} 4 & -8 \\ -8 & 16 \end{pmatrix}$.
>
> Com $\frac{2}{20} = 0,1$: a diagonal fica $1 - 0,4 = 0,6$ e $1 - 1,6 = -0,6$. Fora dela, $0 + 0,8 = 0,8$.
>
> $$
> H = \begin{pmatrix} 0,6 & 0,8 \\ 0,8 & -0,6 \end{pmatrix}
> $$
>
> Prova real: $0,6 \cdot 3 + 0,8 \cdot 4 = 5$ e $0,8 \cdot 3 - 0,6 \cdot 4 = 0$.

**12.** Escreva a matriz que projeta no plano $x + y + z = 0$.

> [!resposta] Ver a resolução
>
> Dá menos conta tirar a parte que está **fora** do plano, isto é, na normal $\vec{n} = (1, 1, 1)$.
>
> A matriz que projeta na normal é $\frac{\vec{n}\vec{n}^{\,T}}{\vec{n} \cdot \vec{n}}$: uma matriz toda de 1, dividida por 3.
>
> $$
> I - \frac{1}{3}\begin{pmatrix} 1 & 1 & 1 \\ 1 & 1 & 1 \\ 1 & 1 & 1 \end{pmatrix}
> $$
>
> Na diagonal, $1 - \frac{1}{3} = \frac{2}{3}$. Fora dela, $-\frac{1}{3}$:
>
> $$
> \frac{1}{3}\begin{pmatrix} 2 & -1 & -1 \\ -1 & 2 & -1 \\ -1 & -1 & 2 \end{pmatrix}
> $$
>
> Teste com $(6, 3, 0)$: dá $(3, 0, -3)$, que soma zero. Ela tira a média de cada vetor.

**13.** Que constante está mais perto de $x^2$ em $[-1, 1]$, com o produto da integral?

> [!resposta] Ver a resolução
>
> A constante mais próxima é a sombra de $x^2$ na reta gerada pela função 1:
>
> $$
> c = \frac{\langle x^2, 1 \rangle}{\langle 1, 1 \rangle}
> $$
>
> Em cima: $\int_{-1}^1 x^2\, dx = \frac{1}{3} + \frac{1}{3} = \frac{2}{3}$. Embaixo: $\int_{-1}^1 1\, dx = 2$.
>
> $c = \frac{2}{3} \div 2 = \frac{1}{3}$. É a média da função no intervalo.
>
> Prova real: a sobra $x^2 - \frac{1}{3}$ integra $\frac{2}{3} - \frac{2}{3} = 0$.

**14.** $Q_1$ e $Q_2$ são ortogonais. E $Q_1Q_2$? E $Q_1 + Q_2$?

> [!resposta] Ver a resolução
>
> Teste $M^TM = I$ em cada uma.
>
> **Produto.** Transpor troca a ordem: $(Q_1Q_2)^T = Q_2^TQ_1^T$. O miolo cancela:
>
> $$
> Q_2^T(Q_1^TQ_1)Q_2 = Q_2^TQ_2 = I
> $$
>
> **Sim.** Dois movimentos sem esticar, em seguida, também não esticam.
>
> **Soma.** Um contraexemplo resolve: $I$ é ortogonal, e $I + I = 2I$ dobra todos os tamanhos. **Não.**

**15.** $\vec{q}_1, \vec{q}_2$ são ortonormais em $\mathbb{R}^5$. Um vetor de tamanho 5 tem produtos internos 3 e 4 com eles. O que se conclui? E se fossem 3 e 5?

> [!resposta] Ver a resolução
>
> Os produtos internos com vetores ortonormais são as coordenadas da sombra no plano deles. Pitágoras dá o tamanho dela:
>
> $$
> \sqrt{3^2 + 4^2} = 5
> $$
>
> O vetor também mede 5. Como $\lVert \vec{v} \rVert^2 = \lVert \text{sombra} \rVert^2 + \lVert \text{sobra} \rVert^2$, a sobra mede $\sqrt{25 - 25} = 0$. O vetor **está** no plano: $\vec{v} = 3\vec{q}_1 + 4\vec{q}_2$.
>
> Com 3 e 5: $\sqrt{9 + 25} = \sqrt{34} \approx 5,83$, maior que 5. **Impossível**: a sombra nunca é maior que a vara.

## Muito difícil

**16.** Ortogonalize $1, x, x^2$ em $[0, 1]$.

> [!resposta] Ver a resolução
>
> **Primeiro:** fica $1$, com $\langle 1, 1 \rangle = 1$.
>
> **Segundo:** a sombra de $x$ em 1 é $\int_0^1 x\, dx = \frac{1}{2}$. Fica $x - \frac{1}{2}$.
>
> O tamanho dele ao quadrado: $\int_0^1 \left(x^2 - x + \frac{1}{4}\right) dx = \frac{1}{3} - \frac{1}{2} + \frac{1}{4} = \frac{1}{12}$.
>
> **Terceiro:** de $x^2$, tire duas sombras. Em 1: $\int_0^1 x^2\, dx = \frac{1}{3}$.
>
> Em $x - \frac{1}{2}$: $\int_0^1 \left(x^3 - \frac{x^2}{2}\right) dx = \frac{1}{4} - \frac{1}{6} = \frac{1}{12}$. Dividido por $\frac{1}{12}$, o coeficiente é 1.
>
> $$
> x^2 - 1\left(x - \frac{1}{2}\right) - \frac{1}{3}
> $$
>
> $$
> = x^2 - x + \frac{1}{6}
> $$
>
> Prova real, contra o 1: $\frac{1}{3} - \frac{1}{2} + \frac{1}{6} = 0$.

**17.** $P^2 = P$ basta para ser projeção **ortogonal**? Teste $\begin{pmatrix} 1 & 1 \\ 0 & 0 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> **Ela projeta?** Ao quadrado: linha 1, $1 \cdot 1 + 1 \cdot 0 = 1$ e $1 \cdot 1 + 1 \cdot 0 = 1$. Linha 2, zero. Deu $P^2 = P$: sim, repetir não muda nada.
>
> **É perpendicular?** $(0, 1) \to (1, 0)$. A sobra é $(0, 1) - (1, 0) = (-1, 1)$, e a imagem é o eixo $x$. O produto $(-1, 1) \cdot (1, 0) = -1$ não é zero: a sombra é **inclinada**. Então $P^2 = P$ sozinho **não** garante.
>
> **O que falta:** $P^T = P$. Com as duas, a sombra de $\vec{x}$ é perpendicular à sobra de $\vec{y}$:
>
> $$
> \langle P\vec{x}, \vec{y} - P\vec{y} \rangle = \langle \vec{x}, P\vec{y} - P^2\vec{y} \rangle = 0
> $$
>
> No primeiro passo, $P$ mudou de lado porque $P^T = P$. No segundo, $P^2 = P$.

**18.** Use a QR para mostrar que $\lvert \det A \rvert$ nunca passa do produto dos tamanhos das colunas.

> [!resposta] Ver a resolução
>
> Escreva $A = QR$. O determinante do produto é o produto: $\det A = \det Q \cdot \det R$.
>
> $Q$ é ortogonal: $\det(Q^TQ) = \det(Q)^2 = 1$, então $\lvert \det Q \rvert = 1$. E $R$ é triangular: $\lvert \det R \rvert = r_{11}r_{22} \cdots r_{nn}$.
>
> Agora olhe a coluna $j$ de $A$. Ela é a sombra nas anteriores mais a parte nova, que mede $r_{jj}$. Por Pitágoras:
>
> $$
> \lVert \vec{a}_j \rVert^2 = r_{1j}^2 + \cdots + r_{jj}^2 \ge r_{jj}^2
> $$
>
> Então cada $r_{jj}$ não passa de $\lVert \vec{a}_j \rVert$, e o produto deles não passa do produto dos tamanhos.
>
> Empata quando não há sombra, com as colunas perpendiculares: a caixa reta é a de maior volume.

**19.** Mostre que toda matriz ortogonal $3 \times 3$ é o produto de no máximo 3 espelhos.

> [!resposta] Ver a resolução
>
> Um espelho de Householder leva um vetor em qualquer outro de mesmo tamanho.
>
> **Espelho 1.** $Q\vec{e}_1$ mede 1, como $\vec{e}_1$. Escolha $H_1$ que leva $Q\vec{e}_1$ de volta a $\vec{e}_1$. Agora $H_1Q$ deixa $\vec{e}_1$ parado e mexe no plano dos outros dois.
>
> **Espelho 2.** Escolha $H_2$ que leva $H_1Q\vec{e}_2$ a $\vec{e}_2$. Os dois são perpendiculares a $\vec{e}_1$, então a normal do espelho também é, e $\vec{e}_1$ não se mexe.
>
> **Espelho 3.** Sobra $\vec{e}_3$, que só pode ter ido a $\vec{e}_3$ ou a $-\vec{e}_3$. No segundo caso, um espelho conserta.
>
> No fim, $H_3H_2H_1Q = I$. Cada espelho é a própria inversa, então $Q = H_1H_2H_3$: no máximo **3**.
>
> Cada espelho tem determinante $-1$. Se $\det Q = 1$, o número de espelhos é par: 2 ou nenhum. Todo giro são **dois** espelhos.

**20.** De $(1, 0)$, projete na reta $y = x$, depois no eixo $x$, depois na reta, sem parar. Para onde vai, e com que rapidez? E se as retas fizessem $5°$?

> [!resposta] Ver a resolução
>
> O ângulo entre as retas é $45°$. Projetar de uma na outra multiplica o tamanho por $\cos 45° = \frac{\sqrt{2}}{2} \approx 0,707$.
>
> Na reta $y = x$: $(1, 0) \to \left(\frac{1}{2}, \frac{1}{2}\right)$. No eixo: $\left(\frac{1}{2}, 0\right)$. De novo: $\left(\frac{1}{4}, \frac{1}{4}\right)$ e $\left(\frac{1}{4}, 0\right)$.
>
> Ida e volta multiplica por $\cos^2 45° = \frac{1}{2}$. Depois de 10 idas e voltas, $\frac{1}{1024}$: vai para a **origem**, onde as retas se cruzam.
>
> **Com $5°$:** cada ida e volta multiplica por $\cos^2 5° \approx 0,992$. Para cair à metade são cerca de 91 voltas, porque $0,9924^{91} \approx 0,5$.
>
> Resolver sistemas assim é ótimo quando as equações são bem diferentes, e péssimo quando são quase iguais.

## Errou algum? Volte aqui

- **1, 7 e 15:** [Bases ortonormais](/conceitos/bases-ortonormais)
- **4, 5 e 14:** [Matrizes ortogonais](/conceitos/matrizes-ortogonais)
- **2, 6, 12, 13, 17 e 20:** [Projeção ortogonal](/conceitos/projecao-ortogonal)
- **3 e 9:** [Distância de um ponto a um subespaço](/conceitos/distancia-a-um-subespaco)
- **8 e 16:** [Processo de Gram-Schmidt](/conceitos/processo-de-gram-schmidt)
- **10 e 18:** [Decomposição QR](/conceitos/decomposicao-qr)
- **11 e 19:** [Reflexões de Householder e giros de Givens](/conceitos/reflexoes-de-householder)
