> [!analogia] O papel dobrado
>
> Com uma folha lisa e um corte reto, só dá para separar em dois lados. Mas **dobre** a folha algumas vezes antes de cortar, e um corte reto vira uma estrela. A matriz é o corte reto; a dobra é o ReLU. Uma rede neural é dobrar e esticar muitas vezes, até um corte simples resolver.

## Um exercício feito do começo ao fim

Uma conta que não está na lista: **calcule o que a atenção devolve para a pergunta $q = (1, 0)$, com as etiquetas $k_1 = (2, 0)$ e $k_2 = (0, 2)$ e os valores $v_1 = (10, 0)$ e $v_2 = (0, 10)$.** Aqui, para encurtar, sem dividir por $\sqrt{d}$.

```conta
Comparar, virar peso, misturar
q \cdot k_1 = 1 \cdot 2 + 0 \cdot 0 = 2 | nota 1: o quanto a pergunta combina com a primeira etiqueta
q \cdot k_2 = 1 \cdot 0 + 0 \cdot 2 = 0 | nota 2: não combina nada
e^2 \approx 7,39, \quad e^0 = 1 | o softmax eleva $e$ a cada nota, e tudo fica positivo
\tfrac{7,39}{8,39} \approx 0,88, \quad \tfrac{1}{8,39} \approx 0,12 | divida pela soma: os pesos somam 1
0,88\,(10, 0) + 0,12\,(0, 10) | misture os valores com esses pesos
= (8,8;\ 1,2) | saiu quase todo o primeiro valor, com um pouco do segundo
```

## Fácil

**1.** Aplique ReLU em $(3, -1)$.

> [!resposta] Ver a resolução
>
> ReLU olha um número por vez: se é positivo, passa; se é negativo, vira zero.
>
> $3 > 0$ continua 3. $\ -1 < 0$ vira 0. Resultado: $(3, 0)$.

**2.** Uma camada leva 4 números em 3, com um ajuste por saída. Quantos parâmetros?

> [!resposta] Ver a resolução
>
> A matriz tem um número para cada par entrada e saída: $4 \cdot 3 = 12$. Cada uma das 3 saídas tem mais um ajuste.
>
> $$
> 4 \cdot 3 + 3 = 15
> $$

**3.** Gato $= (2, 1)$, gatos $= (2, 3)$ e cão $= (5, 1)$. Onde deve ficar cães?

> [!resposta] Ver a resolução
>
> A seta do plural é gatos menos gato: $(2, 3) - (2, 1) = (0, 2)$.
>
> Some a mesma seta a cão: $(5, 1) + (0, 2) = (5, 3)$.
>
> A ideia é que a diferença “um para muitos” é a mesma nas duas palavras.

**4.** Duas palavras têm a mesma nota. Que pesos o softmax dá?

> [!resposta] Ver a resolução
>
> Chame a nota comum de $z$. O softmax divide cada $e^z$ pela soma:
>
> $$
> \frac{e^z}{e^z + e^z} = \frac{e^z}{2e^z} = \frac{1}{2}
> $$
>
> Cada uma recebe $\frac{1}{2}$, seja qual for a nota. Só a diferença entre notas importa.

**5.** Pessoa $(2, 1)$, filme $(1, 3)$. Que nota o sistema prevê?

> [!resposta] Ver a resolução
>
> A nota prevista é o produto escalar: gosto vezes característica, somado.
>
> $2 \cdot 1 + 1 \cdot 3 = 2 + 3 = 5$.

## Médio

**6.** Calcule a saída: $W = \begin{pmatrix} 1 & -1 \\ 2 & 0 \end{pmatrix}$, ajuste $(0, -1)$, ReLU, e depois some as duas casas. Entrada $(3, 1)$.

> [!resposta] Ver a resolução
>
> **Matriz:** $1 \cdot 3 - 1 \cdot 1 = 2$ e $2 \cdot 3 + 0 \cdot 1 = 6$. Fica $(2, 6)$.
>
> **Ajuste:** $(2, 6) + (0, -1) = (2, 5)$.
>
> **ReLU:** os dois são positivos, e nada muda.
>
> **Soma:** $2 + 5 =$ **7**.

**7.** Calcule o softmax de $(0, \ln 3)$.

> [!resposta] Ver a resolução
>
> Eleve $e$ a cada nota: $e^0 = 1$ e $e^{\ln 3} = 3$, porque $\ln$ e $e$ se desfazem.
>
> Soma: $1 + 3 = 4$. Divida: $\left(\frac{1}{4}, \frac{3}{4}\right)$.
>
> Prova real: somam 1. O segundo pesa 3 vezes o primeiro, como $e^{\ln 3}$ mandou.

**8.** Com esses pesos e os valores $(4, 0)$ e $(0, 8)$, o que a atenção devolve?

> [!resposta] Ver a resolução
>
> Multiplique cada valor pelo seu peso e some:
>
> $$
> \frac{1}{4}(4, 0) + \frac{3}{4}(0, 8) = (1, 0) + (0, 6) = (1, 6)
> $$
>
> É uma mistura, puxada para o segundo, que tinha peso maior.

**9.** Quantos parâmetros tem uma rede $784 \to 100 \to 10$, com ajustes?

> [!resposta] Ver a resolução
>
> Cada camada tem entradas vezes saídas, mais um ajuste por saída.
>
> Primeira: $784 \cdot 100 + 100 = 78.400 + 100 = 78.500$.
>
> Segunda: $100 \cdot 10 + 10 = 1.000 + 10 = 1.010$.
>
> Total: $78.500 + 1.010 =$ **79.510**.

**10.** Em uma tabela de notas de posto 1, $\begin{pmatrix} 2 & 4 \\ 3 & ? \end{pmatrix}$, complete.

> [!resposta] Ver a resolução
>
> Posto 1 quer dizer que todas as colunas são múltiplas de uma só. Na linha 1, a segunda é $\frac{4}{2} = 2$ vezes a primeira.
>
> Na linha 2 vale o mesmo: $2 \cdot 3 =$ **6**.
>
> Prova real: o determinante tem de ser zero, $2 \cdot 6 - 4 \cdot 3 = 0$.

## Difícil

**11.** Com $h_1 = \operatorname{ReLU}(x + y)$ e $h_2 = \operatorname{ReLU}(x + y - 1)$, mostre que $h_1 - 2h_2$ faz o “ou um, ou outro” com zeros e uns.

> [!resposta] Ver a resolução
>
> Teste os quatro casos. Calcule $s = x + y$, depois $h_1 = \operatorname{ReLU}(s)$ e $h_2 = \operatorname{ReLU}(s - 1)$.
>
> $(0, 0)$: $s = 0$. $h_1 = 0$ e $h_2 = 0$. Resultado $0$.
>
> $(1, 0)$ e $(0, 1)$: $s = 1$. $h_1 = 1$ e $h_2 = 0$. Resultado $1$.
>
> $(1, 1)$: $s = 2$. $h_1 = 2$ e $h_2 = 1$. Resultado $2 - 2 \cdot 1 = 0$.
>
> Deu 1 só quando exatamente um é 1. Uma reta sozinha não separa esses casos: os de resposta 1 estão em cantos opostos do quadrado. A dobra do $h_2$ resolveu.

**12.** Na atenção, divide-se por $\sqrt{d}$. Por quê?

> [!resposta] Ver a resolução
>
> Suponha que as casas de $q$ e $k$ sejam sorteadas, com média 0 e variância 1. Cada produto $q_ik_i$ também tem variância 1.
>
> O produto escalar soma $d$ deles, e variâncias de sorteios independentes se somam: variância $d$, desvio $\sqrt{d}$.
>
> Com $d = 64$, as notas ficam perto de $\pm 8$. Duas notas a 8 de distância dão pesos na razão $e^8 \approx 2981$: o softmax entrega quase tudo a um só, e a derivada dele fica quase zero. A rede para de aprender.
>
> Dividir por $\sqrt{d}$ traz o desvio de volta a 1, e as notas ficam do tamanho normal.

**13.** A busca é $(1, 1)$. Qual texto combina mais, pelo cosseno: $(10, 0)$ ou $(2, 3)$? E pelo produto escalar?

> [!resposta] Ver a resolução
>
> **Cosseno**, que divide pelos tamanhos. $(1, 1)$ mede $\sqrt{2}$.
>
> Com $(10, 0)$: produto $10$, tamanho $10$: $\frac{10}{10\sqrt{2}} \approx 0,71$.
>
> Com $(2, 3)$: produto $2 + 3 = 5$, tamanho $\sqrt{13}$: $\frac{5}{\sqrt{26}} \approx 0,98$. Ganha $(2, 3)$.
>
> **Produto escalar**, sem dividir: 10 contra 5. Ganha $(10, 0)$, só por ser **comprido**.
>
> Escolher a régua muda a resposta.

**14.** Uma rede recebe 32 fotos de 784 pixels de uma vez. Como escrever a primeira camada, de 100 saídas, em uma conta só?

> [!resposta] Ver a resolução
>
> Ponha uma foto em cada linha: $X$ é $32 \times 784$. A matriz dos pesos, $W$, é $784 \times 100$.
>
> $$
> (32 \times 784)(784 \times 100) \to 32 \times 100
> $$
>
> Os tamanhos do meio batem. A linha $i$ do resultado são as 100 saídas da foto $i$.
>
> É uma multiplicação só, e as placas de vídeo são feitas para ela.

**15.** Pessoa $\vec{p} = (1, 1)$, filme $\vec{q} = (1, 0)$, nota real 3. Dê um passo de aprendizado de $0,1$ em cada um: $\vec{p} + 0,1\,e\,\vec{q}$ e $\vec{q} + 0,1\,e\,\vec{p}$, com $e$ o erro.

> [!resposta] Ver a resolução
>
> **Previsão:** $\vec{p} \cdot \vec{q} = 1 \cdot 1 + 1 \cdot 0 = 1$. **Erro:** $e = 3 - 1 = 2$. O passo é $0,1 \cdot 2 = 0,2$.
>
> $\vec{p}$ anda na direção de $\vec{q}$: $(1, 1) + 0,2(1, 0) = (1,2;\ 1)$.
>
> $\vec{q}$ anda na direção de $\vec{p}$ antigo: $(1, 0) + 0,2(1, 1) = (1,2;\ 0,2)$.
>
> **Nova previsão:** $1,2 \cdot 1,2 + 1 \cdot 0,2 = 1,44 + 0,2 = 1,64$. Mais perto de 3 que o 1 de antes.

## Muito difícil

**16.** Uma rede tem três camadas **sem** dobra, de tamanhos $1000 \to 10 \to 1000$. O que ela consegue fazer?

> [!resposta] Ver a resolução
>
> Sem dobra, a saída é $W_2(W_1\vec{x}) = (W_2W_1)\vec{x}$: **uma matriz só**. A profundidade não ajudou.
>
> $W_1$ leva 1000 números em 10, então tem posto até 10. O posto de um produto não passa do menor dos dois: $W_2W_1$ tem posto até **10**.
>
> Tudo se espreme em um corredor de 10 dimensões, e o que não coube se perdeu.
>
> Treinada para copiar a entrada, ela aprende as 10 direções em que os dados mais variam, as mesmas da SVD.

**17.** Embaralhe as palavras de uma frase. O que muda na saída da atenção? Como consertar?

> [!resposta] Ver a resolução
>
> A resposta de uma palavra é a soma de valores com pesos que dependem só de pergunta com etiqueta. Trocar a ordem das parcelas não muda uma soma.
>
> Então cada palavra recebe a **mesma** resposta, só que em outro lugar da fila.
>
> Para essa conta, “o cão mordeu o homem” e “o homem mordeu o cão” são iguais: têm as mesmas palavras.
>
> **Conserto:** some a cada palavra um vetor que diz a **posição** dela. “Cão na casa 2” e “cão na casa 5” viram vetores diferentes, e a ordem passa a contar.

**18.** Para ajustar uma matriz de $4096 \times 4096$, treina-se só um acréscimo $UV$ de posto 8. Que fração dos números é treinada?

> [!resposta] Ver a resolução
>
> $U$ é $4096 \times 8$ e $V$ é $8 \times 4096$. Juntas têm $2 \cdot 4096 \cdot 8 = 65.536$ números.
>
> A matriz cheia tem $4096^2 = 16.777.216$.
>
> $$
> \frac{2 \cdot 8 \cdot 4096}{4096 \cdot 4096} = \frac{16}{4096} = \frac{1}{256} \approx 0,4\%
> $$
>
> É a técnica chamada LoRA: posto baixo para ensinar algo novo a um modelo enorme.

**19.** $f(x)$ dobra a reta: leva $[0, 1]$ em $[0, 1]$ subindo até a metade e descendo depois. Ela é feita com 2 ReLUs. Quantos pedaços retos tem $f$ aplicada 10 vezes? E uma camada só com 20 ReLUs?

> [!resposta] Ver a resolução
>
> **Profunda.** $f$ tem 2 pedaços retos, e cada um cobre $[0, 1]$ inteiro. Aplicar $f$ de novo dobra cada pedaço no meio: 2 viram 4, 4 viram 8.
>
> Com 10 aplicações: $2^{10} = 1024$ pedaços, usando $10 \cdot 2 = 20$ ReLUs.
>
> **Rasa.** Uma soma de 20 ReLUs só muda de inclinação onde algum deles dobra. São no máximo 20 quinas, e 20 quinas cortam a reta em **21** pedaços.
>
> $\frac{1024}{21} \approx 49$: com os mesmos 20 ReLUs, a **profundidade** fez quase 50 vezes mais.

**20.** Nos vetores de palavras, a direção $\vec{g} = (0,6;\ 0,8)$ guarda um viés que você quer tirar de $\vec{v} = (2, 1)$. Como fazer? O que se perde?

> [!resposta] Ver a resolução
>
> $\vec{g}$ mede 1: $0,36 + 0,64 = 1$. A parte de $\vec{v}$ nessa direção é $\vec{v} \cdot \vec{g} = 1,2 + 0,8 = 2$.
>
> Tire essa sombra:
>
> $$
> (2, 1) - 2(0,6;\ 0,8) = (0,8;\ -0,6)
> $$
>
> Prova real: $0,8 \cdot 0,6 - 0,6 \cdot 0,8 = 0$. É perpendicular a $\vec{g}$: aquela direção não diz mais nada sobre a palavra.
>
> **O que se perde:** uma dimensão, com o que houvesse de útil nela. O tamanho caiu de $\sqrt{5} \approx 2,24$ para 1.
>
> E o viés pode estar espalhado em outras direções: projetar ajuda, mas não garante.

## Errou algum? Volte aqui

- **3, 13 e 20:** [Palavras como vetores](/conceitos/palavras-como-vetores)
- **1, 2, 6, 9, 11, 14, 16, 18 e 19:** [Uma rede neural em matrizes](/conceitos/rede-neural-em-matrizes)
- **4, 7, 8, 12 e 17:** [Atenção em matrizes](/conceitos/atencao-em-matrizes)
- **5, 10 e 15:** [Sistemas de recomendação](/conceitos/sistemas-de-recomendacao-com-matrizes)
