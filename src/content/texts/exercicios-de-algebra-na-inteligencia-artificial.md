> [!analogia] O papel dobrado
>
> Com uma folha lisa e um corte reto, só dá para separar em dois lados. Mas **dobre** a folha algumas vezes antes de cortar, e um corte reto vira uma estrela. A matriz é o corte reto; a dobra é o ReLU. Uma rede neural é dobrar e esticar muitas vezes, até um corte simples resolver.

## Fácil

**1.** Aplique ReLU em $(3, -1)$.

> [!resposta] Ver a resolução
>
> $(3, 0)$: o negativo vira zero.

**2.** Uma camada leva 4 números em 3, com um ajuste por saída. Quantos parâmetros?

> [!resposta] Ver a resolução
>
> $4 \cdot 3 + 3 = 15$

**3.** Gato $= (2, 1)$, gatos $= (2, 3)$ e cão $= (5, 1)$. Onde deve ficar cães?

> [!resposta] Ver a resolução
>
> Some a seta do plural, $(0, 2)$: $(5, 3)$.

**4.** Duas palavras têm a mesma nota. Que pesos o softmax dá?

> [!resposta] Ver a resolução
>
> $\frac{1}{2}$ e $\frac{1}{2}$.

**5.** Pessoa $(2, 1)$, filme $(1, 3)$. Que nota o sistema prevê?

> [!resposta] Ver a resolução
>
> $2 + 3 = 5$

## Médio

**6.** Calcule a saída: $W = \begin{pmatrix} 1 & -1 \\ 2 & 0 \end{pmatrix}$, ajuste $(0, -1)$, ReLU, e depois some as duas casas. Entrada $(3, 1)$.

> [!resposta] Ver a resolução
>
> $W\vec{x} = (2, 6)$; com o ajuste, $(2, 5)$. ReLU não muda.
>
> Soma: **7**.

**7.** Calcule o softmax de $(0, \ln 3)$.

> [!resposta] Ver a resolução
>
> $e^0 = 1$ e $e^{\ln 3} = 3$.
>
> $\left(\frac{1}{4}, \frac{3}{4}\right)$

**8.** Com esses pesos e os valores $(4, 0)$ e $(0, 8)$, o que a atenção devolve?

> [!resposta] Ver a resolução
>
> $\frac{1}{4}(4, 0) + \frac{3}{4}(0, 8) = (1, 6)$: uma mistura, puxada para o segundo.

**9.** Quantos parâmetros tem uma rede $784 \to 100 \to 10$, com ajustes?

> [!resposta] Ver a resolução
>
> Primeira camada: $78.400 + 100$. Segunda: $1.000 + 10$.
>
> Total: **79.510**.

**10.** Em uma tabela de notas de posto 1, $\begin{pmatrix} 2 & 4 \\ 3 & ? \end{pmatrix}$, complete.

> [!resposta] Ver a resolução
>
> A segunda coluna é o dobro da primeira: **6**.

## Difícil

**11.** Com $h_1 = \operatorname{ReLU}(x + y)$ e $h_2 = \operatorname{ReLU}(x + y - 1)$, mostre que $h_1 - 2h_2$ faz o “ou um, ou outro” com zeros e uns.

> [!resposta] Ver a resolução
>
> $(0, 0)$: $0 - 0 = 0$. $(1, 0)$ e $(0, 1)$: $1 - 0 = 1$. $(1, 1)$: $2 - 2 = 0$.
>
> Nenhuma reta sozinha separa esses casos. Uma dobra bastou.

**12.** Na atenção, divide-se por $\sqrt{d}$. Por quê?

> [!resposta] Ver a resolução
>
> Com casas sorteadas de variância 1, o produto escalar de $d$ casas tem variância $d$: cresce com o tamanho.
>
> Notas enormes fazem o softmax dar quase tudo a um só, e ele para de aprender.
>
> Dividir pelo desvio, $\sqrt{d}$, traz as notas de volta ao tamanho normal.

**13.** A busca é $(1, 1)$. Qual texto combina mais, pelo cosseno: $(10, 0)$ ou $(2, 3)$? E pelo produto escalar?

> [!resposta] Ver a resolução
>
> Cosseno: $\frac{10}{\sqrt{2} \cdot 10} \approx 0,71$ e $\frac{5}{\sqrt{2}\sqrt{13}} \approx 0,98$. Ganha $(2, 3)$.
>
> Produto escalar: 10 contra 5. Ganha $(10, 0)$, só por ser **comprido**.
>
> Escolher a régua muda a resposta.

**14.** Uma rede recebe 32 fotos de 784 pixels de uma vez. Como escrever a primeira camada, de 100 saídas, em uma conta só?

> [!resposta] Ver a resolução
>
> Uma foto por linha: $X$ é $32 \times 784$.
>
> $XW$, com $W$ de $784 \times 100$, dá $32 \times 100$.
>
> As placas de vídeo são feitas para essa multiplicação.

**15.** Pessoa $\vec{p} = (1, 1)$, filme $\vec{q} = (1, 0)$, nota real 3. Dê um passo de aprendizado de $0,1$ em cada um: $\vec{p} + 0,1\,e\,\vec{q}$ e $\vec{q} + 0,1\,e\,\vec{p}$, com $e$ o erro.

> [!resposta] Ver a resolução
>
> Previsão 1, erro $e = 2$.
>
> $\vec{p} = (1,2;\ 1)$ e $\vec{q} = (1,2;\ 0,2)$.
>
> Nova previsão: $1,44 + 0,2 = 1,64$. Mais perto de 3.

## Muito difícil

**16.** Uma rede tem três camadas **sem** dobra, de tamanhos $1000 \to 10 \to 1000$. O que ela consegue fazer?

> [!resposta] Ver a resolução
>
> $W_2W_1$ é uma matriz só: a profundidade não ajudou.
>
> O posto não passa de **10**: tudo se espreme em um corredor de 10 dimensões.
>
> Treinada para copiar a entrada, ela aprende as 10 direções principais dos dados, como a SVD.

**17.** Embaralhe as palavras de uma frase. O que muda na saída da atenção? Como consertar?

> [!resposta] Ver a resolução
>
> As mesmas perguntas, etiquetas e valores se encontram: cada palavra recebe a **mesma** resposta, só que em outra ordem.
>
> Para a conta, “o cão mordeu o homem” e “o homem mordeu o cão” são iguais.
>
> Por isso se soma a cada palavra um vetor que diz a **posição** dela.

**18.** Para ajustar uma matriz de $4096 \times 4096$, treina-se só um acréscimo $UV$ de posto 8. Que fração dos números é treinada?

> [!resposta] Ver a resolução
>
> $2 \cdot 4096 \cdot 8 = 65.536$, de 16.777.216.
>
> Cerca de **0,4%**. É a técnica chamada LoRA: posto baixo para ensinar algo novo a um modelo enorme.

**19.** $f(x)$ dobra a reta: leva $[0, 1]$ em $[0, 1]$ subindo até a metade e descendo depois. Ela é feita com 2 ReLUs. Quantos pedaços retos tem $f$ aplicada 10 vezes? E uma camada só com 20 ReLUs?

> [!resposta] Ver a resolução
>
> Cada aplicação dobra o número de pedaços: $2^{10} = 1024$.
>
> Em uma camada só, cada ReLU acrescenta no máximo uma quina: 21 pedaços.
>
> Com os mesmos 20 ReLUs, a **profundidade** fez 50 vezes mais.

**20.** Nos vetores de palavras, a direção $\vec{g} = (0,6;\ 0,8)$ guarda um viés que você quer tirar de $\vec{v} = (2, 1)$. Como fazer? O que se perde?

> [!resposta] Ver a resolução
>
> Tire a sombra em $\vec{g}$: $\vec{v} \cdot \vec{g} = 2$, e $\vec{v} - 2\vec{g} = (0,8;\ -0,6)$.
>
> Agora ele é perpendicular a $\vec{g}$: aquela direção não diz mais nada sobre a palavra.
>
> Perde-se uma dimensão, junto com o que houvesse de útil nela. E o viés pode estar espalhado em outras direções: projetar ajuda, mas não garante.

## Errou algum? Volte aqui

- **3, 13 e 20:** [Palavras como vetores](/conceitos/palavras-como-vetores)
- **1, 2, 6, 9, 11, 14, 16, 18 e 19:** [Uma rede neural em matrizes](/conceitos/rede-neural-em-matrizes)
- **4, 7, 8, 12 e 17:** [Atenção em matrizes](/conceitos/atencao-em-matrizes)
- **5, 10 e 15:** [Sistemas de recomendação](/conceitos/sistemas-de-recomendacao-com-matrizes)
