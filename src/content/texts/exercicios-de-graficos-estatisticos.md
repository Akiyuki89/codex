> [!analogia] A foto do quarto
>
> Dá para fotografar o mesmo quarto de três jeitos: de cima parece arrumado, do canto parece enorme, de perto do cesto de roupa é um desastre. Nenhuma foto **mentiu**. Gráficos são fotos dos dados. Aprenda a escolher o ângulo certo e a desconfiar do ângulo dos outros.

```figura
titulo: O boxplot de 2 a 20
plano: -1 23 -1.2 2.4
eixos: x
segmento verde: 2 1 5 1
segmento verde: 2 0.7 2 1.3
retangulo verde: 5 0.4 7 1.2
segmento ambar: 8 0.4 8 1.6
segmento verde: 12 1 20 1
segmento verde: 20 0.7 20 1.3
texto neutro: 2 -0.6 | mínimo
texto neutro: 8 2 | mediana
texto neutro: 20 -0.6 | máximo
```

## Um exercício feito do começo ao fim

Um caso que não está na lista: **monte o boxplot de 2, 4, 5, 6, 7, 8, 9, 10, 22. Há algum ponto fora?**

```conta
Os cinco números e a cerca
Q_2 = 7 | nove números em ordem: a mediana é o 5º
Q_1 = \frac{4 + 5}{2} = 4,5 | o meio dos quatro de baixo: 2, 4, 5, 6
Q_3 = \frac{9 + 10}{2} = 9,5 | o meio dos quatro de cima: 8, 9, 10, 22
IQR = 9,5 - 4,5 = 5 | a altura da caixa: a metade do meio dos dados
9,5 + 1,5 \cdot 5 = 17 | a cerca de cima: uma caixa e meia acima
4,5 - 7,5 = -3 | a cerca de baixo: nenhum dado passa dela
22 > 17 | o 22 vira um ponto solto, e o fio de cima para no **10**, o maior dentro da cerca
```

## Fácil

**1.** Que gráfico mostra o preço da gasolina mês a mês?

> [!resposta] Ver a resolução
>
> O eixo de baixo é o tempo, que tem ordem, e interessa ver subir e descer. **Linha.**
>
> A linha liga pontos vizinhos, e entre um mês e outro isso faz sentido.

**2.** E o número de alunos por esporte preferido?

> [!resposta] Ver a resolução
>
> Esportes são categorias, sem ordem entre elas. **Barras**, da maior para a menor.
>
> Uma linha ligando futebol a vôlei sugeriria um caminho que não existe.

**3.** No boxplot do desenho, qual a mediana e qual o $IQR$?

> [!resposta] Ver a resolução
>
> A linha dentro da caixa é a mediana: **8**.
>
> A caixa vai de $Q_1 = 5$ a $Q_3 = 12$:
>
> $$
> IQR = 12 - 5 = 7
> $$

**4.** Nesse boxplot, que fração dos dados está acima de 12?

> [!resposta] Ver a resolução
>
> O 12 é o topo da caixa, $Q_3$. Abaixo dele estão três quartos dos dados.
>
> Acima, $1 - \frac{3}{4} = \frac{1}{4}$: **25%**. Cada pedaço do boxplot, curto ou longo, tem sempre um quarto.

**5.** Um gráfico de barras começa em 95. As barras valem 96 e 98. Quantas vezes a segunda **parece** maior?

> [!resposta] Ver a resolução
>
> O olho compara alturas desenhadas, e elas começam em 95:
>
> $96 - 95 = 1$ e $98 - 95 = 3$.
>
> Parece **o triplo**. De verdade, $\frac{98}{96} \approx 1,02$: só 2% maior.
>
> Barras têm de começar no zero.

## Médio

**6.** Um histograma tem a faixa de 0 a 5 com 20 dados e a de 5 a 20 com 30. Que altura deve ter cada barra?

> [!resposta] Ver a resolução
>
> No histograma, quem conta é a **área**. A altura é dados por unidade de largura.
>
> Primeira: $\frac{20}{5} = 4$. Segunda: largura $20 - 5 = 15$, e $\frac{30}{15} = 2$.
>
> A de 30 dados é mais **baixa** e mais larga. Confira as áreas: $5 \cdot 4 = 20$ e $15 \cdot 2 = 30$.

**7.** Um gráfico de setores tem fatias de 35%, 40% e 45%. O que há de errado?

> [!resposta] Ver a resolução
>
> As fatias são partes de um todo, e deviam somar 100%:
>
> $$
> 35 + 40 + 45 = 120\%
> $$
>
> O mais provável é que cada pessoa pudesse marcar mais de uma opção. Aí não há um todo para fatiar: use **barras**.

**8.** Uma pizza em 3D aumenta a fatia da frente. Por quê?

> [!resposta] Ver a resolução
>
> Dois efeitos somam. A perspectiva desenha maior o que está perto. E a borda da fatia da frente aparece pintada, somando área.
>
> O olho compara a tinta toda. Uma fatia de 20% na frente pode parecer maior que uma de 25% atrás. Fuja do 3D.

**9.** Um histograma tem dois morros. O que suspeitar?

> [!resposta] Ver a resolução
>
> Um grupo só costuma ter um morro. Dois morros sugerem **dois grupos** misturados, como alturas de homens e mulheres.
>
> Separe pelo que você suspeita e desenhe de novo. Se cada parte ficar com um morro, achou.
>
> A média do conjunto pode cair no vale, onde quase ninguém está.

**10.** Cem dados: quantas faixas pela regra da raiz? E pela de Sturges, $1 + \log_2 n$?

> [!resposta] Ver a resolução
>
> **Raiz:** $\sqrt{100} = 10$ faixas.
>
> **Sturges:** $\log_2 100 \approx 6,6$, porque $2^6 = 64$ e $2^7 = 128$. Então $1 + 6,6 = 7,6$: umas **8**.
>
> São pontos de partida. Teste outras larguras e veja se o desenho conta a mesma história.

## Difícil

**11.** Um gráfico mostra lucros **acumulados** sempre subindo. A empresa vai bem?

> [!resposta] Ver a resolução
>
> Não dá para saber. O acumulado soma tudo desde o começo, e só desce se um mês der prejuízo.
>
> Exemplo: lucros de 10, 6, 3 e 1. Acumulado: 10, 16, 19, 20. Sempre subindo, e a empresa está minguando.
>
> Olhe a **inclinação**: se ela diminui, o lucro de cada mês está caindo.

**12.** Duas linhas, com dois eixos verticais diferentes, se cruzam em 2020. O que esse cruzamento significa?

> [!resposta] Ver a resolução
>
> **Nada.** Cada linha tem a sua régua, e quem desenhou escolheu as duas.
>
> Dobre a escala de um eixo: a linha dele achata, e o cruzamento anda para outro ano, ou some.
>
> **Melhor:** dois gráficos, um embaixo do outro. Ou transforme as duas em índice, com o começo em 100: aí a régua é a mesma.

**13.** Um ícone de casa representa o preço, e dobrou de altura e de largura para mostrar que o preço dobrou. Qual o exagero? Como deveria ser?

> [!resposta] Ver a resolução
>
> O desenho tem altura 2 vezes maior e largura 2 vezes maior. O olho vê a área:
>
> $$
> 2 \cdot 2 = 4
> $$
>
> O preço dobrou, e o desenho **quadruplicou**.
>
> **Conserto:** para a área dobrar, cada lado cresce $\sqrt{2} \approx 1,41$, porque $\sqrt{2} \cdot \sqrt{2} = 2$. Ou use uma barra, que cresce em uma direção só.

**14.** O PIB de um país cresceu de 100 para 200 em 10 anos, e o de outro, de 10 para 30. Em que escala o segundo aparece crescendo mais depressa?

> [!resposta] Ver a resolução
>
> **Escala comum:** o primeiro sobe $200 - 100 = 100$; o segundo, $30 - 10 = 20$. O primeiro parece mais rápido.
>
> **Escala logarítmica:** ela mostra vezes. O primeiro cresceu 2 vezes, e o segundo, 3:
>
> $$
> \ln 2 \approx 0,69 \qquad \ln 3 \approx 1,10
> $$
>
> Nela o **segundo** sobe mais. Para comparar ritmos de crescimento, use a logarítmica.

**15.** Quatro conjuntos têm a mesma média, o mesmo desvio, a mesma correlação e a mesma reta. São iguais?

> [!resposta] Ver a resolução
>
> **Não.** O quarteto de Anscombe são quatro conjuntos com média de $y$ 7,5, correlação 0,82 e reta $y = 3 + 0,5x$, todos.
>
> Desenhados: um é uma nuvem em volta da reta; outro, uma curva; outro, uma reta perfeita com um ponto fora; o último, uma coluna com um ponto longe.
>
> Os números resumem, e resumir é jogar fora. Desenhe **antes** de calcular.

## Muito difícil

**16.** Dois boxplots são idênticos. Os dados podem ser bem diferentes?

> [!resposta] Ver a resolução
>
> **Podem.** O boxplot guarda cinco números: mínimo, $Q_1$, mediana, $Q_3$ e máximo.
>
> Veja duas listas com 0, 2, 4, 6, 8 nesses lugares. Em uma, os dados entre 2 e 6 estão espalhados por igual. Na outra, quase todos estão colados em 2 ou em 6, com um vale no 4.
>
> A caixa é igual, e uma tem dois morros. A caixa esconde a **forma**: se forem poucos, mostre os pontos junto.

**17.** O dono de um site mostra: “visitas subiram 50% em março”. Março teve 31 dias, fevereiro, 28, e em 2 dias de março houve uma promoção. O que pedir?

> [!resposta] Ver a resolução
>
> **Visitas por dia.** Só pelo tamanho do mês, março já teria $\frac{31}{28} \approx 1,107$: 11% a mais.
>
> Desconte:
>
> $$
> \frac{1,5}{1,107} \approx 1,355
> $$
>
> Por dia, a alta foi de uns 35%, e não de 50%.
>
> **A série diária.** Dois dias de promoção podem ser tudo. Peça a alta sem eles.
>
> **O mesmo mês do ano passado.** Talvez março sempre seja maior que fevereiro.

**18.** Um mapa pinta cada cidade pela taxa de uma doença rara. As mais altas são cidadezinhas. As mais **baixas**, também. Por quê?

> [!resposta] Ver a resolução
>
> Olhe o tamanho. Em uma cidade de 500 pessoas, um caso já dá $\frac{1}{500} = 200$ por 100 mil. Nenhum caso dá zero. Não há meio-termo.
>
> Em uma de 1 milhão, dez casos a mais ou a menos mudam a taxa em 1 por 100 mil.
>
> O balanço de uma taxa cai com $\sqrt{n}$. As pequenas ocupam as duas **pontas**, e as grandes ficam no meio, mesmo que o risco seja igual em todas.
>
> Não é o ar do campo, que faria bem e mal ao mesmo tempo: é o **tamanho da amostra**.

**19.** Mude a largura das faixas de um histograma e o desenho muda. Que largura minimiza o erro? Use a regra de Freedman e Diaconis, $\dfrac{2 \cdot IQR}{\sqrt[3]{n}}$, para $IQR = 20$ e $n = 1000$, e explique a raiz cúbica.

> [!resposta] Ver a resolução
>
> **A conta.** $\sqrt[3]{1000} = 10$:
>
> $$
> \frac{2 \cdot 20}{10} = 4
> $$
>
> **A raiz cúbica.** Há dois erros, e eles puxam para lados opostos.
>
> Faixas largas **borram** a forma: o erro é proporcional à largura $h$, e o quadrado dele, a $h^2$.
>
> Faixas finas **tremem**, com poucos dados em cada uma: o quadrado desse erro é proporcional a $\frac{1}{nh}$.
>
> Some e ache o mínimo de $ah^2 + \frac{b}{nh}$. Derive e iguale a zero:
>
> $$
> 2ah = \frac{b}{nh^2}
> $$
>
> Então $h^3 = \frac{b}{2an}$, e $h$ é proporcional a $\frac{1}{\sqrt[3]{n}}$.
>
> Para cortar a largura pela metade, são precisos 8 vezes mais dados.

**20.** Em um boxplot de dados **normais**, que porcentagem aparece como “atípica”? Em 1.000 dados bons, quantos pontos soltos?

> [!resposta] Ver a resolução
>
> Na normal padrão, $Q_3$ é o ponto que deixa 75% abaixo: $0,674$. Por simetria, $Q_1 = -0,674$.
>
> **A caixa:** $IQR = 2 \cdot 0,674 = 1,349$, com o arredondamento.
>
> **A cerca:**
>
> $$
> 0,674 + 1,5 \cdot 1,349 = 2,698
> $$
>
> **Fora dela:** a chance de passar de $2,698$ desvios, somando os dois lados, é cerca de $0,7\%$.
>
> Em 1.000 dados bons: uns **7** pontos soltos, sem nada de errado com eles.
>
> Ponto fora da caixa é convite para olhar, e não para apagar.

## Errou algum? Volte aqui

- **1, 2, 14 e 15:** [Qual gráfico usar](/conceitos/qual-grafico-usar)
- **3, 4, 16 e 20:** [Boxplot](/conceitos/boxplot)
- **6, 9, 10 e 19:** [Histograma](/conceitos/histograma)
- **5, 7, 8, 11, 12, 13, 17 e 18:** [Gráficos que enganam](/conceitos/graficos-que-enganam)
