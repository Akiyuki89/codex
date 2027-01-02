> [!analogia] O carteiro sem mapa
>
> Um computador não vê o desenho, só listas de números. É como um carteiro que só pode perguntar: “de A para B, o C fica à **esquerda** ou à direita?”. Com essa única pergunta, repetida, dá para saber se ruas se cruzam, se uma casa está dentro do bairro e qual é a cerca mais curta em volta da cidade.

```figura
titulo: O ponto está dentro? Conte os cruzamentos
plano: -1 9 -1 7
altura: igual
controle: a -0.5 5 1 0.5
leitura: raio saindo de ({a}, 3) para a direita
poligono verde: 0 0 6 0 6 2 2 2 2 6 0 6
tracejado ambar: a 3 9 3
ponto lilas: a 3
```

## Um exercício feito do começo ao fim

Quase tudo aqui usa uma conta só, a **orientação**: indo de $A$ para $B$, multiplique em cruz com o caminho de $A$ até $P$. Positivo é esquerda, negativo é direita.

O ponto $P = (4, 2)$ está dentro do triângulo $A = (0, 0)$, $B = (6, 1)$, $C = (2, 5)$? Dê a volta no triângulo e veja se ele fica sempre do mesmo lado.

```conta
Três perguntas, uma por lado
\vec{AB} = (6, 1), \quad \vec{AP} = (4, 2) | primeiro lado, saindo de $A$
6 \cdot 2 - 1 \cdot 4 = 8 | positivo: $P$ está à esquerda de $AB$
\vec{BC} = (-4, 4), \quad \vec{BP} = (-2, 1) | segundo lado, saindo de $B$
-4 \cdot 1 - 4 \cdot (-2) = 4 | positivo: esquerda de novo
\vec{CA} = (-2, -5), \quad \vec{CP} = (2, -3) | terceiro lado, saindo de $C$
-2 \cdot (-3) - (-5) \cdot 2 = 16 | positivo outra vez
8, \; 4, \; 16 > 0 | três vezes à esquerda: $P$ está **dentro**
```

Confira pelas áreas. Cada número é o dobro da área do triângulo que $P$ forma com aquele lado. A soma é $8 + 4 + 16 = 28$. O dobro da área do triângulo inteiro é $6 \cdot 5 - 1 \cdot 2 = 28$. Fecha certinho, sem sobra.

## Fácil

**1.** Indo de $(0, 0)$ para $(2, 1)$, o ponto $(1, 3)$ fica à esquerda ou à direita?

> [!resposta] Ver a resolução
>
> Use a orientação: o caminho até o segundo ponto, $(2, 1)$, e o caminho até o ponto testado, $(1, 3)$. Multiplique em cruz:
>
> $$
> 2 \cdot 3 - 1 \cdot 1 = 5
> $$
>
> Positivo: à **esquerda**.
>
> Confira no desenho: a reta passa por $(1;\ 0,5)$, e o ponto $(1, 3)$ está acima dela. Andando para a direita, acima é à esquerda.

**2.** Um raio saindo do ponto cruza 3 lados do polígono. Dentro ou fora?

> [!resposta] Ver a resolução
>
> Cada vez que o raio cruza um lado, ele troca: de dentro para fora, ou de fora para dentro. Bem longe, ele termina **fora**.
>
> Volte do fim para o começo, com 3 cruzamentos:
>
> $$
> \text{fora} \to \text{dentro} \to \text{fora} \to \text{dentro}
> $$
>
> Ímpar: o ponto está **dentro**.

**3.** Em quantos triângulos se corta um polígono de 8 lados?

> [!resposta] Ver a resolução
>
> Escolha um canto e ligue-o aos outros. Com os dois vizinhos já há lado, e sobram $8 - 3 = 5$ diagonais.
>
> Cinco cortes fazem seis pedaços:
>
> $$
> 8 - 2 = 6
> $$
>
> São **6 triângulos**.
>
> Confira pelos ângulos: um octógono soma $6 \cdot 180° = 1080°$, ou $135°$ em cada canto do regular.

**4.** Círculos em $(0, 0)$ e $(3, 4)$, os dois de raio 2, se tocam?

> [!resposta] Ver a resolução
>
> Dois círculos se tocam se a distância entre os centros não passa da soma dos raios.
>
> $$
> \text{distância} = \sqrt{3^2 + 4^2} = 5
> $$
>
> $$
> \text{soma dos raios} = 2 + 2 = 4
> $$
>
> $5 > 4$: **não** se tocam. Sobra 1 entre eles.
>
> O computador evita a raiz e compara os quadrados: $25 > 16$.

**5.** Que reta separa as regiões de $(0, 0)$ e $(4, 0)$ no diagrama de Voronoi?

> [!resposta] Ver a resolução
>
> Na divisa, os dois pontos estão à **mesma distância**:
>
> $$
> x^2 + y^2 = (x - 4)^2 + y^2
> $$
>
> O $y^2$ some. Abra o parêntese:
>
> $$
> x^2 = x^2 - 8x + 16 \quad \Rightarrow \quad x = 2
> $$
>
> É a reta em pé **$x = 2$**, a mediatriz: passa pelo meio dos dois e é perpendicular ao segmento que os liga.

## Médio

**6.** Os segmentos $(0, 0)$–$(6, 2)$ e $(1, 3)$–$(4, -1)$ se cruzam?

> [!resposta] Ver a resolução
>
> Dois segmentos se cruzam se as pontas de cada um ficam em **lados opostos** do outro.
>
> **Olhando do primeiro**, com direção $(6, 2)$ saindo da origem:
>
> $(1, 3)$: $6 \cdot 3 - 2 \cdot 1 = 16$.
>
> $(4, -1)$: $6 \cdot (-1) - 2 \cdot 4 = -14$.
>
> Sinais contrários: lados opostos.
>
> **Olhando do segundo**, com direção $(3, -4)$ saindo de $(1, 3)$:
>
> $(0, 0)$, a $(-1, -3)$ da saída: $3 \cdot (-3) - (-4) \cdot (-1) = -13$.
>
> $(6, 2)$, a $(5, -1)$ da saída: $3 \cdot (-1) - (-4) \cdot 5 = 17$.
>
> Sinais contrários outra vez.
>
> **Sim**, eles se cruzam.
>
> As duas perguntas são necessárias. Se só a primeira der certo, um segmento pode cruzar o prolongamento do outro, e não ele.

**7.** Qual é a distância de $(5, 5)$ ao segmento $(0, 0)$–$(8, 4)$?

> [!resposta] Ver a resolução
>
> **A sombra do ponto na reta**, em fração do segmento. Use o produto escalar com a direção $(8, 4)$:
>
> $$
> t = \frac{5 \cdot 8 + 5 \cdot 4}{8^2 + 4^2} = \frac{60}{80} = 0,75
> $$
>
> Está entre 0 e 1: a sombra cai **dentro** do segmento. Se desse menos que 0 ou mais que 1, o mais perto seria uma ponta.
>
> **O ponto:**
>
> $$
> 0,75 \cdot (8, 4) = (6, 3)
> $$
>
> **A distância** até $(5, 5)$:
>
> $$
> \sqrt{(5 - 6)^2 + (5 - 3)^2} = \sqrt{5} \approx 2,24
> $$
>
> Confira que é perpendicular: $(-1, 2) \cdot (8, 4) = -8 + 8 = 0$.

**8.** Ache o fecho convexo de $(0, 0)$, $(4, 0)$, $(4, 3)$, $(2, 1)$, $(1, 3)$, $(2, 2)$.

> [!resposta] Ver a resolução
>
> Imagine um elástico em volta dos pregos. Os extremos entram: os mais baixos são $(0, 0)$ e $(4, 0)$, e os mais altos, $(4, 3)$ e $(1, 3)$.
>
> **Dê a volta** por eles e veja se $(2, 1)$ fica sempre à esquerda:
>
> De $(0, 0)$ a $(4, 0)$: $4 \cdot 1 - 0 \cdot 2 = 4$.
>
> De $(4, 0)$ a $(4, 3)$: $0 \cdot 1 - 3 \cdot (-2) = 6$.
>
> De $(4, 3)$ a $(1, 3)$: $-3 \cdot (-2) - 0 \cdot (-2) = 6$.
>
> De $(1, 3)$ a $(0, 0)$: $-1 \cdot (-2) - (-3) \cdot 1 = 5$.
>
> Todos positivos: está **dentro**. Com $(2, 2)$ dá 8, 6, 3 e 4: dentro também.
>
> O fecho é **$(0, 0)$, $(4, 0)$, $(4, 3)$, $(1, 3)$**.

**9.** As caixas $[1, 4] \times [2, 6]$ e $[3, 8] \times [5, 9]$ se sobrepõem? Em que área?

> [!resposta] Ver a resolução
>
> As caixas têm os lados retos. Então separe o problema: elas se sobrepõem se há sobreposição em $x$ **e** em $y$.
>
> A parte comum começa no **maior** dos começos e termina no **menor** dos fins.
>
> **Em $x$**, $[1, 4]$ e $[3, 8]$: de 3 a 4, largura 1.
>
> **Em $y$**, $[2, 6]$ e $[5, 9]$: de 5 a 6, altura 1.
>
> **Sim.** A parte comum é um quadrado de área $1 \cdot 1 = 1$.
>
> Se em uma das direções o começo passasse do fim, não haveria toque.

**10.** Duas cidades no mesmo meridiano estão a $18°$ de latitude uma da outra. Qual é a distância? Use raio 6.371 km.

> [!resposta] Ver a resolução
>
> No mesmo meridiano, o caminho é um arco de um círculo com o raio da Terra. Arco é raio vezes ângulo, com o ângulo em **radianos**:
>
> $$
> 18° = 18 \cdot \frac{\pi}{180} = \frac{\pi}{10} \approx 0,31416
> $$
>
> $$
> 6371 \cdot 0,31416 \approx 2002 \text{ km}
> $$
>
> São cerca de **2.002 km**.
>
> Confira por outro caminho. A volta toda é $2\pi \cdot 6371 \approx 40.030$ km, e $18°$ é $\frac{1}{20}$ dela: uns 2.002 km. Cada grau vale uns 111 km.

## Difícil

**11.** No polígono em L $(0, 0)$, $(6, 0)$, $(6, 2)$, $(2, 2)$, $(2, 6)$, $(0, 6)$, os pontos $(1, 3)$ e $(3, 3)$ estão dentro?

> [!resposta] Ver a resolução
>
> Lance um raio para a direita, na altura $y = 3$, e conte os lados que ele cruza. Só interessam os lados que passam por essa altura.
>
> **Que lados passam por $y = 3$?** O lado de $(2, 2)$ a $(2, 6)$, em $x = 2$. E o de $(0, 6)$ a $(0, 0)$, em $x = 0$. O lado em $x = 6$ só vai até a altura 2.
>
> **De $(1, 3)$:** à direita dele está o $x = 2$. Cruza **1** vez, ímpar: **dentro**.
>
> **De $(3, 3)$:** os dois lados ficam à esquerda. Cruza **0** vezes, par: **fora**. Ele está no vão do L.
>
> Confira o segundo para o outro lado: para a esquerda, cruza $x = 2$ e $x = 0$. São 2, par: fora.

**12.** Dois círculos de raios 7 e 5 estão em $(0, 0)$ e $(6, 8)$. Quanto se sobrepõem? Como separá-los igualmente?

> [!resposta] Ver a resolução
>
> **A distância** entre os centros:
>
> $$
> \sqrt{6^2 + 8^2} = \sqrt{100} = 10
> $$
>
> **A soma dos raios:** $7 + 5 = 12$. Faltam 2 para eles ficarem encostados: entraram **2** um no outro.
>
> **A direção** de um ao outro, com tamanho 1:
>
> $$
> \frac{(6, 8)}{10} = (0,6;\ 0,8)
> $$
>
> **Cada um recua 1**, em sentidos contrários.
>
> O primeiro: $(0, 0) - (0,6;\ 0,8) = (-0,6;\ -0,8)$.
>
> O segundo: $(6, 8) + (0,6;\ 0,8) = (6,6;\ 8,8)$.
>
> Confira a nova distância: $(7,2;\ 9,6)$, e $\sqrt{51,84 + 92,16} = \sqrt{144} = 12$. Encostados.

**13.** O triângulo $(0, 0)$, $(4, 0)$, $(0, 4)$ tem como vizinho o ponto $(3, 3)$. A diagonal entre $(4, 0)$ e $(0, 4)$ é de Delaunay?

> [!resposta] Ver a resolução
>
> Em uma triangulação de Delaunay, o círculo que passa pelos três cantos de um triângulo não tem outro ponto dentro. Teste isso.
>
> **O círculo por $(0, 0)$, $(4, 0)$ e $(0, 4)$.** O triângulo é retângulo, e o centro fica no meio da hipotenusa: $(2, 2)$.
>
> $$
> r^2 = 2^2 + 2^2 = 8
> $$
>
> **O ponto $(3, 3)$**, até esse centro:
>
> $$
> 1^2 + 1^2 = 2 < 8
> $$
>
> Está **dentro** do círculo. A diagonal **não** é de Delaunay.
>
> **O conserto** é trocar pela outra diagonal, de $(0, 0)$ a $(3, 3)$.
>
> Confira pelos ângulos opostos à diagonal, que não podem somar mais de $180°$. Na antiga são $90°$ e uns $127°$: passa. Na nova, uns $72°$ e $72°$: certo.

**14.** Três lojas estão em $(1, 1)$, $(7, 1)$ e $(1, 9)$. Onde, dentro do triângulo delas, um cliente está mais mal atendido?

> [!resposta] Ver a resolução
>
> O pior lugar é o mais longe da loja mais próxima. Ele fica onde as três distâncias são **iguais**: o vértice do diagrama de Voronoi.
>
> **Mesma distância de $(1, 1)$ e $(7, 1)$.** Os dois estão na mesma altura, e a divisa é em pé, no meio:
>
> $$
> x = \frac{1 + 7}{2} = 4
> $$
>
> **Mesma distância de $(1, 1)$ e $(1, 9)$.** A divisa é deitada:
>
> $$
> y = \frac{1 + 9}{2} = 5
> $$
>
> O ponto é **$(4, 5)$**. A distância até $(1, 1)$:
>
> $$
> \sqrt{3^2 + 4^2} = 5
> $$
>
> Confira as outras: até $(7, 1)$, $\sqrt{9 + 16} = 5$. Até $(1, 9)$, $\sqrt{9 + 16} = 5$.
>
> É o melhor lugar para a quarta loja.

**15.** Qual é a distância, pela superfície, de $(0°, 0°)$ a $(60°\text{ N}, 90°\text{ L})$?

> [!resposta] Ver a resolução
>
> Transforme cada lugar em um vetor de tamanho 1, do centro da Terra até ele:
>
> $$
> (\cos\text{lat}\cos\text{lon},\ \cos\text{lat}\sen\text{lon},\ \sen\text{lat})
> $$
>
> **$(0°, 0°)$:** $(1, 0, 0)$.
>
> **$(60°, 90°)$:** $\cos 60° = 0,5$, $\cos 90° = 0$, $\sen 90° = 1$ e $\sen 60° \approx 0,87$. Dá $(0;\ 0,5;\ 0,87)$.
>
> **O ângulo entre eles** vem do produto escalar:
>
> $$
> 1 \cdot 0 + 0 \cdot 0,5 + 0 \cdot 0,87 = 0
> $$
>
> Cosseno zero: **$90°$**.
>
> **O arco** é um quarto da volta:
>
> $$
> 6371 \cdot \frac{\pi}{2} \approx 10.008 \text{ km}
> $$
>
> Confira o motivo: o segundo lugar está no meridiano $90°$, e todo ponto desse meridiano fica a um quarto de volta de $(0°, 0°)$, seja qual for a latitude.

## Muito difícil

**16.** Prove que $\frac{n}{3}$ câmeras (arredondando para baixo) bastam para vigiar qualquer museu de $n$ paredes.

> [!resposta] Ver a resolução
>
> **1. Corte em triângulos.** Todo polígono se corta em $n - 2$ triângulos, com diagonais que não se cruzam. Uma câmera em um canto de um triângulo vê o triângulo todo.
>
> **2. Pinte os cantos com 3 cores**, com as três em cada triângulo. Comece por um triângulo e pinte-o. O vizinho colado a ele divide dois cantos, já pintados. O terceiro canto recebe a cor que falta. Siga colando: nunca há conflito, porque cada triângulo novo traz um canto novo só.
>
> **3. Conte.** São $n$ cantos e 3 cores. As três não podem aparecer todas mais de $\frac{n}{3}$ vezes, senão a soma passaria de $n$. Então a cor **menos usada** aparece no máximo $\frac{n}{3}$ vezes, arredondando para baixo.
>
> **4. Ponha as câmeras** nos cantos dessa cor. Cada triângulo tem um canto dela, e por isso é visto inteiro. Os triângulos cobrem o museu. Está provado.
>
> Confira com $n = 8$: $\frac{8}{3}$ arredonda para 2. As cores poderiam aparecer 3, 3 e 2 vezes, e a menor é 2.

**17.** Alguém diz que acha o fecho convexo de $n$ pontos mais rápido do que se consegue ordenar $n$ números. Por que desconfiar?

> [!resposta] Ver a resolução
>
> A ideia é mostrar que quem acha o fecho também sabe **ordenar**.
>
> **1. Transforme números em pontos.** Para cada número $x$, marque $(x, x^2)$. Por exemplo, 3, 1 e 2 viram:
>
> $$
> (3, 9) \quad (1, 1) \quad (2, 4)
> $$
>
> Isso é rápido: uma conta por número.
>
> **2. Ache o fecho.** Os pontos estão em uma parábola, que é curvada para um lado só. Nenhum fica dentro: **todos** são cantos do fecho.
>
> **3. Dê a volta** começando pelo mais à esquerda. Pela parte de baixo, os pontos aparecem da esquerda para a direita:
>
> $$
> (1, 1) \to (2, 4) \to (3, 9)
> $$
>
> Leia os $x$: 1, 2, 3. Estão **em ordem**.
>
> **4. Conclua.** Um fecho rápido demais daria uma ordenação rápida demais. Sabe-se que ordenar comparando números exige cerca de $n\log n$ passos. Então achar o fecho, com a volta em ordem, também exige.

**18.** Um disco de raio 1 sai de $(0, 0)$ com velocidade $(1, 0)$. Outro, igual, está parado em $(10, 1)$. Em que instante batem?

> [!resposta] Ver a resolução
>
> **Onde está cada centro** no instante $t$: o primeiro em $(t, 0)$, o outro parado em $(10, 1)$.
>
> **Batem** quando a distância entre os centros é a soma dos raios, $1 + 1 = 2$. Ao quadrado:
>
> $$
> (10 - t)^2 + 1^2 = 4
> $$
>
> $$
> (10 - t)^2 = 3 \quad \Rightarrow \quad t = 10 \pm \sqrt{3}
> $$
>
> A batida é o **primeiro** instante:
>
> $$
> t = 10 - \sqrt{3} \approx 8,27
> $$
>
> O outro, 11,73, seria a saída, se um atravessasse o outro.
>
> Confira: em $t = 8,27$ faltam $1,73$ na horizontal e 1 na vertical. $\sqrt{3 + 1} = 2$.
>
> Testando só quadro a quadro, um disco rápido poderia pular a batida. A conta não pula.

**19.** Prove: entre 5 pontos do plano, sem 3 alinhados, sempre há 4 que formam um quadrilátero **convexo**.

> [!resposta] Ver a resolução
>
> Olhe o **fecho convexo** dos 5 pontos. Como não há 3 alinhados, ele tem 5, 4 ou 3 cantos.
>
> **Com 4 ou 5 cantos**, acabou: quatro cantos de um polígono convexo formam um quadrilátero convexo.
>
> **Com 3 cantos**, o fecho é um triângulo, e os outros dois pontos, $D$ e $E$, estão dentro.
>
> **1.** Trace a reta $DE$. Ela não passa por nenhum canto, porque não há 3 alinhados. São três cantos para dois lados: **dois** deles ficam do mesmo lado. Chame-os de $A$ e $B$, e o outro, de $C$.
>
> **2.** A reta separa $C$ dos outros dois. Então ela corta o lado $CA$ em um ponto $P$ e o lado $CB$ em um ponto $Q$. Dê os nomes para a ordem na reta ser $P$, $D$, $E$, $Q$.
>
> **3.** Veja os ângulos do quadrilátero $A$, $B$, $E$, $D$.
>
> Em $A$ e em $B$: $D$ e $E$ estão dentro do triângulo, e o ângulo é menor que o do próprio canto. Menos de $180°$.
>
> Em $D$: o ângulo $ADE$ é $180°$ menos o ângulo $ADP$. Menos de $180°$. Em $E$ é igual, com $Q$.
>
> Os quatro ângulos são menores que $180°$: o quadrilátero é **convexo**. Está provado.

**20.** Um triângulo tem cantos $(0, 0)$, $(6, 0)$ e $(0, 4)$. Quantos pontos inteiros há dentro dele? Use a fórmula de Pick: $A = I + \frac{B}{2} - 1$.

> [!resposta] Ver a resolução
>
> **A área.** Triângulo retângulo de catetos 6 e 4:
>
> $$
> A = \frac{6 \cdot 4}{2} = 12
> $$
>
> **Os pontos da borda**, em passos de um ponto inteiro ao seguinte. No lado de baixo são 6, e no lado em pé, 4. Na hipotenusa, o número de passos é o mdc dos dois catetos:
>
> $$
> \mdc(6, 4) = 2
> $$
>
> De fato, ela passa por $(6, 0)$, $(3, 2)$ e $(0, 4)$.
>
> $$
> B = 6 + 4 + 2 = 12
> $$
>
> **A fórmula de Pick:**
>
> $$
> 12 = I + \frac{12}{2} - 1 = I + 5 \quad \Rightarrow \quad I = 7
> $$
>
> Há **7** pontos dentro.
>
> Confira contando por altura, com $2x + 3y < 12$. Em $y = 1$, $x$ vai de 1 a 4: são 4. Em $y = 2$: 2. Em $y = 3$: 1. Total $4 + 2 + 1 = 7$.

## Errou algum? Volte aqui

- **1:** [Orientação de três pontos](/conceitos/orientacao-de-tres-pontos)
- **6:** [Dois segmentos se cruzam?](/conceitos/dois-segmentos-se-cruzam)
- **7:** [Distância de um ponto a um segmento](/conceitos/distancia-de-ponto-a-segmento)
- **2, 11 e 20:** [Ponto dentro de um polígono](/conceitos/ponto-dentro-de-um-poligono)
- **8, 17 e 19:** [Fecho convexo](/conceitos/fecho-convexo)
- **4, 9, 12 e 18:** [Colisão entre formas](/conceitos/colisao-entre-formas)
- **3 e 16:** [Cortar um polígono em triângulos](/conceitos/triangular-um-poligono)
- **5 e 14:** [Diagrama de Voronoi](/conceitos/diagrama-de-voronoi)
- **13:** [Triangulação de Delaunay](/conceitos/triangulacao-de-delaunay)
- **10 e 15:** [Distância na superfície da Terra](/conceitos/distancia-na-superficie-da-terra)
