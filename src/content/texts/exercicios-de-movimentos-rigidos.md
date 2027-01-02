> [!analogia] O adesivo na mesa
>
> Você pode **arrastar** o adesivo, **girar** ou **virar** do avesso. Ele nunca estica. Todo movimento rígido é uma dessas coisas (ou virar e arrastar). E virar é diferente: o texto fica ao contrário, e nenhum giro na mesa conserta.

```figura
titulo: Gire a bandeira
plano: -4.4 4.4 -3.3 3.3
altura: igual
controle: g 0 360 60 15
leitura: giro de {g}°
poligono neutro: 1 0 3 0 3 1 1 0.5
poligono verde: cos(g*pi/180) sen(g*pi/180) 3*cos(g*pi/180) 3*sen(g*pi/180) 3*cos(g*pi/180)-sen(g*pi/180) 3*sen(g*pi/180)+cos(g*pi/180) cos(g*pi/180)-0.5*sen(g*pi/180) sen(g*pi/180)+0.5*cos(g*pi/180)
```

## Um exercício feito do começo ao fim

Girar em torno da origem tem regra pronta: $90°$ leva $(x, y)$ em $(-y, x)$. Se o centro é outro, use três passos: leve o centro para a origem, gire e traga de volta.

Gire de $90°$ em torno de $(1, 2)$ o segmento de $A = (4, 3)$ a $B = (6, 7)$.

```conta
Levar, girar e trazer
A - (1, 2) = (3, 1) | tire o centro: agora ele faz o papel da origem
(3, 1) \to (-1, 3) | gire: troque as coordenadas, e o sinal da nova primeira
A' = (-1, 3) + (1, 2) = (0, 5) | traga de volta, somando o centro
B - (1, 2) = (5, 5) \to (-5, 5) | os mesmos passos com o outro ponto
B' = (-5, 5) + (1, 2) = (-4, 7) | a imagem vai de $(0, 5)$ a $(-4, 7)$
B - A = (2, 4), \quad B' - A' = (-4, 2) | compare os segmentos: antes e depois
\sqrt{4 + 16} = \sqrt{16 + 4} = \sqrt{20} | o **tamanho** não mudou
(2, 4) \cdot (-4, 2) = -8 + 8 = 0 | e os dois são perpendiculares: girou $90°$
```

Essas duas últimas linhas servem de conferência para qualquer giro de $90°$.

## Fácil

**1.** Leve $(4, -2)$ pelo vetor $(-1, 6)$.

> [!resposta] Ver a resolução
>
> Levar por um vetor é somar parte com parte:
>
> $$
> (4 + (-1),\ -2 + 6) = (3, 4)
> $$
>
> Foi 1 para a esquerda e 6 para cima. O ponto vai para **$(3, 4)$**.
>
> Todos os outros pontos da figura andariam o mesmo tanto.

**2.** Gire $(5, 2)$ de $90°$ em torno da origem.

> [!resposta] Ver a resolução
>
> No giro de $90°$, no anti-horário, as coordenadas trocam de lugar, e a nova primeira troca de sinal:
>
> $$
> (x, y) \to (-y, x)
> $$
>
> $$
> (5, 2) \to (-2, 5)
> $$
>
> Confira de dois jeitos. O tamanho: $25 + 4 = 4 + 25$. O ângulo reto: $5 \cdot (-2) + 2 \cdot 5 = 0$.

**3.** Reflita $(3, 8)$ no eixo $x$ e depois no eixo $y$. Que movimento único é esse?

> [!resposta] Ver a resolução
>
> **No eixo $x$**, o que está em cima vai para baixo. Troca o sinal do $y$:
>
> $$
> (3, 8) \to (3, -8)
> $$
>
> **No eixo $y$**, o que está à direita vai para a esquerda. Troca o sinal do $x$:
>
> $$
> (3, -8) \to (-3, -8)
> $$
>
> No total, os dois sinais trocaram. É um **giro de $180°$** em torno da origem.
>
> Dois espelhos que se cruzam sempre dão um giro, com o dobro do ângulo entre eles. Aqui, $2 \cdot 90° = 180°$.

**4.** $(x, y) \to (x + 2, -y)$ conserva as distâncias?

> [!resposta] Ver a resolução
>
> Veja o que ela faz com a distância entre dois pontos. Chame as diferenças entre eles de $a$, no $x$, e $b$, no $y$.
>
> Somar 2 nos dois $x$ não muda a diferença: continua $a$. Trocar o sinal do $y$ faz $b$ virar $-b$.
>
> $$
> \sqrt{a^2 + (-b)^2} = \sqrt{a^2 + b^2}
> $$
>
> **Sim**, conserva.
>
> Ela vira no eixo $x$ e anda 2 ao longo dele: é uma **reflexão com deslizamento**, como pegadas na areia.

**5.** Uma figura foi refletida 3 vezes. O texto dela está legível?

> [!resposta] Ver a resolução
>
> Cada espelho vira a figura do avesso. Dois desviram.
>
> 1 espelho: virada. 2: normal. 3: virada.
>
> Com número **ímpar**, ela fica **espelhada**, e o texto não está legível.
>
> A imagem em um espelho comum é de 1 reflexão. Em dois espelhos em ângulo reto, com 2, o texto volta ao normal.

## Médio

**6.** Gire $(6, 1)$ de $90°$ em torno de $(2, 1)$.

> [!resposta] Ver a resolução
>
> O centro não é a origem. Leve-o para lá, gire e traga de volta.
>
> **Levar:** tire $(2, 1)$.
>
> $$
> (6, 1) - (2, 1) = (4, 0)
> $$
>
> **Girar:** $(x, y) \to (-y, x)$.
>
> $$
> (4, 0) \to (0, 4)
> $$
>
> **Trazer:** some $(2, 1)$.
>
> $$
> (0, 4) + (2, 1) = (2, 5)
> $$
>
> O ponto vai para **$(2, 5)$**.
>
> Confira a distância ao centro: antes, 4 para a direita. Depois, 4 para cima.

**7.** Gire $(2, 0)$ de $60°$ em torno da origem.

> [!resposta] Ver a resolução
>
> O ponto $(2, 0)$ está no eixo $x$, a 2 da origem, com ângulo $0°$. Depois do giro, continua a 2, com ângulo $60°$:
>
> $$
> x = 2\cos 60° = 2 \cdot \frac{1}{2} = 1
> $$
>
> $$
> y = 2\sen 60° = 2 \cdot \frac{\sqrt{3}}{2} = \sqrt{3}
> $$
>
> Vai para **$(1, \sqrt{3})$**.
>
> Confira o tamanho: $\sqrt{1 + 3} = 2$.

**8.** Reflita em $x = 1$ e depois em $x = 5$. Onde vai parar $(0, 3)$? Que movimento é?

> [!resposta] Ver a resolução
>
> Refletir em $x = a$ leva o ponto para o outro lado, à mesma distância: $x \to 2a - x$. O $y$ não muda.
>
> **Em $x = 1$:** $2 \cdot 1 - 0 = 2$.
>
> $$
> (0, 3) \to (2, 3)
> $$
>
> **Em $x = 5$:** $2 \cdot 5 - 2 = 8$.
>
> $$
> (2, 3) \to (8, 3)
> $$
>
> O ponto andou 8 para a direita. Dois espelhos paralelos dão uma **translação**, com o dobro da distância entre eles: $2 \cdot 4 = 8$.
>
> Confira com outro ponto, $(3, 0)$: vai para $(-1, 0)$ e depois para $(11, 0)$. Andou 8 também.

**9.** Escreva a parábola $y = x^2$ depois de girada $180°$ em torno de $(0, 2)$.

> [!resposta] Ver a resolução
>
> Girar $180°$ em torno de um ponto leva cada um ao lado oposto. O centro é o meio entre o ponto e a imagem:
>
> $$
> \frac{x + x'}{2} = 0 \;\Rightarrow\; x' = -x \qquad \frac{y + y'}{2} = 2 \;\Rightarrow\; y' = 4 - y
> $$
>
> **Na equação.** Isole as letras antigas, $x = -x'$ e $y = 4 - y'$, e troque em $y = x^2$:
>
> $$
> 4 - y' = (-x')^2 = x'^2
> $$
>
> $$
> y = 4 - x^2
> $$
>
> É uma parábola de cabeça para baixo, com o vértice em $(0, 4)$.
>
> Confira: o vértice era $(0, 0)$. O meio entre $(0, 0)$ e $(0, 4)$ é $(0, 2)$, o centro.

**10.** Um giro leva $(1, 0)$ em $(0, 1)$ e $(0, 1)$ em $(-1, 0)$. E $(3, 5)$?

> [!resposta] Ver a resolução
>
> Escreva o ponto com os dois vetores conhecidos:
>
> $$
> (3, 5) = 3(1, 0) + 5(0, 1)
> $$
>
> O giro respeita somas e multiplicações. Então a receita é a mesma com as imagens:
>
> $$
> 3(0, 1) + 5(-1, 0) = (0, 3) + (-5, 0) = (-5, 3)
> $$
>
> Vai para **$(-5, 3)$**.
>
> Confira pela regra do giro de $90°$: $(3, 5) \to (-5, 3)$.

## Difícil

**11.** Um movimento leva $(0, 0)$ em $(4, 0)$ e $(1, 0)$ em $(4, 1)$, sem espelhar. Ache o centro do giro.

> [!resposta] Ver a resolução
>
> **Que giro é?** Olhe o vetor entre os dois pontos. Antes, $(1, 0) - (0, 0) = (1, 0)$. Depois, $(4, 1) - (4, 0) = (0, 1)$. De deitado passou a em pé: giro de **$90°$**.
>
> **A regra completa.** O giro é $(x, y) \to (-y, x)$. Depois, a origem ainda tem de ir para $(4, 0)$. Some isso:
>
> $$
> (x, y) \to (-y + 4,\ x)
> $$
>
> **O centro** é o ponto que não se mexe:
>
> $$
> x = 4 - y \qquad y = x
> $$
>
> Troque: $x = 4 - x$, então $x = 2$ e $y = 2$.
>
> O centro é **$(2, 2)$**.
>
> Confira as distâncias: de $(2, 2)$ até $(0, 0)$ e até $(4, 0)$ são iguais, $\sqrt{8}$.

**12.** Gire $90°$ em torno de $(0, 0)$ e depois $-90°$ em torno de $(4, 0)$. O que dá?

> [!resposta] Ver a resolução
>
> Quando se juntam giros, os ângulos se somam: $90° - 90° = 0°$. A figura termina sem girar. Então o total é uma **translação**.
>
> **Qual?** Siga um ponto só. A origem serve.
>
> **Primeiro giro**, em torno dela mesma: fica em $(0, 0)$.
>
> **Segundo giro**, $-90°$ em torno de $(4, 0)$. Leve o centro: $(0, 0) - (4, 0) = (-4, 0)$. Gire no sentido do relógio, $(x, y) \to (y, -x)$: vai para $(0, 4)$. Traga de volta: $(4, 4)$.
>
> A translação é por **$(4, 4)$**.
>
> Confira com $(1, 0)$: vai para $(0, 1)$. Menos o centro, $(-4, 1)$, que gira para $(1, 4)$ e volta a $(5, 4)$. Andou $(4, 4)$.

**13.** Dois espelhos se cruzam a $30°$. Quantas imagens de um objeto entre eles você vê?

> [!resposta] Ver a resolução
>
> Refletir em um espelho e depois no outro gira o objeto pelo **dobro** do ângulo entre eles:
>
> $$
> 2 \cdot 30° = 60°
> $$
>
> **As cópias giradas.** Em uma volta cabem:
>
> $$
> \frac{360°}{60°} = 6
> $$
>
> **As espelhadas.** Cada uma dessas tem uma versão do avesso: mais 6. Ao todo, 12 figuras.
>
> **As imagens.** Uma das 12 é o próprio objeto:
>
> $$
> 12 - 1 = 11
> $$
>
> Você vê **11** imagens. É o caleidoscópio.
>
> Confira com espelhos em ângulo reto: $\frac{360}{90} - 1 = 3$. É o que se vê no canto de dois espelhos.

**14.** Prove que toda translação é a composição de dois giros de $180°$.

> [!resposta] Ver a resolução
>
> **O giro de $180°$ em torno de $A$** leva $P$ ao lado oposto: $A$ é o meio entre $P$ e a imagem.
>
> $$
> \frac{P + P'}{2} = A \quad \Rightarrow \quad P' = 2A - P
> $$
>
> **Depois, em torno de $B$:**
>
> $$
> P'' = 2B - P' = 2B - (2A - P)
> $$
>
> $$
> = P + 2(B - A)
> $$
>
> O $P$ saiu como entrou, somado a um vetor fixo. Isso é uma **translação**, pelo dobro do vetor de $A$ a $B$.
>
> **E ao contrário.** Para uma translação qualquer, por $\vec{v}$, escolha $A$ onde quiser e ponha $B = A + \frac{\vec{v}}{2}$. Então toda translação sai de dois giros. Está provado.
>
> Confira com $A = (0, 0)$, $B = (3, 0)$ e $P = (1, 1)$: vai para $(-1, -1)$ e depois para $(7, 1)$. Andou 6.

**15.** Quantos pontos (e as suas imagens) bastam para saber uma isometria do plano inteira?

> [!resposta] Ver a resolução
>
> **Com um ponto**, sabe-se só para onde ele foi. A figura pode girar em volta dele.
>
> **Com dois**, a direção também fica fixa. Mas ainda há uma dúvida: a figura pode estar **espelhada** na reta que passa pelos dois.
>
> **Com três**, fora da mesma reta, a dúvida acaba.
>
> **Por que três bastam?** Tome outro ponto $P$. As distâncias dele até os três não mudam. No plano, só um lugar tem aquelas três distâncias: três círculos com centros não alinhados se cruzam em no máximo um ponto. Então a imagem de $P$ está decidida.
>
> São **três**, não alinhados.

## Muito difícil

**16.** Ache o ângulo e o centro do movimento $x' = -y + 6$, $y' = x + 2$.

> [!resposta] Ver a resolução
>
> **O ângulo.** Sem os números sozinhos, a regra é $(x, y) \to (-y, x)$: giro de **$90°$**. Somar $(6, 2)$ no fim é uma translação, e ela não muda o ângulo.
>
> **O centro.** Um giro tem um único ponto que não se mexe. Nele, $x' = x$ e $y' = y$:
>
> $$
> x = -y + 6 \qquad y = x + 2
> $$
>
> Troque a segunda na primeira:
>
> $$
> x = -(x + 2) + 6 = -x + 4 \quad \Rightarrow \quad x = 2
> $$
>
> $$
> y = 2 + 2 = 4
> $$
>
> O centro é **$(2, 4)$**.
>
> Confira com um vizinho, $(3, 4)$, que está 1 à direita do centro: vai para $(2, 5)$, que está 1 acima. Girou $90°$.

**17.** Napoleão: em um triângulo qualquer, monte triângulos equiláteros para fora de cada lado. Teste que os centros deles formam um equilátero, com $(0, 0)$, $(6, 0)$ e $(0, 6)$.

> [!resposta] Ver a resolução
>
> **O centro de um equilátero** de lado $L$ fica a $\frac{L}{2\sqrt{3}}$ do lado, a partir do meio dele.
>
> **O lado de $(0, 0)$ a $(6, 0)$.** Meio $(3, 0)$. Para fora é para baixo, por $\frac{6}{2\sqrt{3}} = \sqrt{3}$: centro $(3, -\sqrt{3})$.
>
> **O lado de $(0, 0)$ a $(0, 6)$.** Do mesmo jeito, para a esquerda: $(-\sqrt{3}, 3)$.
>
> **O lado inclinado** mede $6\sqrt{2}$. Meio $(3, 3)$. O afastamento é $\frac{6\sqrt{2}}{2\sqrt{3}} = \sqrt{6}$, na direção $(1, 1)$. Em cada coordenada, $\frac{\sqrt{6}}{\sqrt{2}} = \sqrt{3}$: centro $(3 + \sqrt{3}, 3 + \sqrt{3})$.
>
> **As distâncias.** Entre os dois primeiros, as diferenças são $3 + \sqrt{3}$ e $3 + \sqrt{3}$:
>
> $$
> (3 + \sqrt{3})\sqrt{2} = 3\sqrt{2} + \sqrt{6} \approx 6,69
> $$
>
> Do primeiro ao terceiro, as diferenças são $\sqrt{3}$ e $3 + 2\sqrt{3}$:
>
> $$
> \sqrt{3 + 9 + 12\sqrt{3} + 12} = \sqrt{24 + 12\sqrt{3}} \approx 6,69
> $$
>
> Do segundo ao terceiro, as mesmas diferenças, trocadas. As três são **iguais**: o teste funciona.

**18.** Reflita na reta $y = x$ e depois na reta $y = x + 2$. Que movimento é? Ache o vetor.

> [!resposta] Ver a resolução
>
> Duas reflexões em retas **paralelas** dão uma translação, perpendicular a elas, com o dobro da distância.
>
> **Siga a origem.** Ela está na reta $y = x$. Na primeira reflexão, não se mexe.
>
> **Na segunda**, em $y = x + 2$. A perpendicular pela origem é $y = -x$. Ela encontra a reta em:
>
> $$
> -x = x + 2 \quad \Rightarrow \quad x = -1, \; y = 1
> $$
>
> Esse é o meio do caminho. A imagem é o dobro: $(-2, 2)$.
>
> A origem foi para $(-2, 2)$. Então a **translação** é por **$(-2, 2)$**.
>
> Confira o tamanho. A distância entre as retas é $\frac{2}{\sqrt{2}} = \sqrt{2}$. O vetor mede $\sqrt{4 + 4} = 2\sqrt{2}$, que é o dobro.

**19.** Em um triângulo de ângulos agudos, ponha um ponto em cada lado para formar o triângulo de **menor** perímetro. Como usar reflexão?

> [!resposta] Ver a resolução
>
> **Fixe um ponto $P$** no lado $BC$. Falta escolher $Q$ em $AB$ e $R$ em $AC$.
>
> **Reflita $P$** nos outros dois lados: $P'$ em $AB$ e $P''$ em $AC$. Como o espelho guarda distâncias, $PQ = P'Q$ e $RP = RP''$. O perímetro vira:
>
> $$
> P'Q + QR + RP''
> $$
>
> É um caminho de $P'$ a $P''$. O menor é a linha **reta**, e ela diz onde pôr $Q$ e $R$.
>
> **Quanto mede?** Refletir guarda também a distância até $A$: $AP' = AP'' = AP$. E o ângulo entre $AP'$ e $AP''$ é o dobro de $\hat{A}$. No triângulo isósceles:
>
> $$
> P'P'' = 2 \cdot AP \cdot \sen A
> $$
>
> **Escolha o $P$.** O ângulo $A$ é fixo. Então o perímetro é menor quando $AP$ é o menor possível: a **altura** que sai de $A$.
>
> O argumento vale a partir de qualquer canto. Os três pontos são os **pés das alturas**: é o triângulo órtico, também o caminho de uma bola de bilhar que se repete.

**20.** Mostre que todo giro é a composição de duas reflexões e que toda isometria do plano usa no máximo três.

> [!resposta] Ver a resolução
>
> **O giro.** Para girar $\theta$ em torno de $O$, pegue duas retas por $O$ com $\frac{\theta}{2}$ entre elas. Um ponto a um ângulo $\alpha$ da primeira vai para $-\alpha$. Refletido na segunda, vai para:
>
> $$
> 2 \cdot \frac{\theta}{2} - (-\alpha) = \theta + \alpha
> $$
>
> Andou $\theta$. É o giro.
>
> **Qualquer isometria.** Ela fica decidida por três pontos $A$, $B$ e $C$ e pelas imagens $A'$, $B'$ e $C'$.
>
> **1º espelho:** a mediatriz entre $A$ e $A'$. Põe $A$ no lugar.
>
> **2º espelho:** a mediatriz entre onde $B$ está agora e $B'$. Os dois estão à mesma distância de $A'$, então $A'$ está nesse espelho e **não sai**.
>
> **3º espelho:** se $C$ ainda não está no lugar, está do outro lado da reta $A'B'$. Reflita nela: $A'$ e $B'$ não se mexem, e $C$ chega.
>
> Se algum já estava certo, pule o espelho dele. No máximo **três**. Está mostrado.

## Errou algum? Volte aqui

- **1:** [Translação de figuras](/conceitos/translacao-de-figuras)
- **2, 6, 7, 10, 11 e 16:** [Rotação de figuras por coordenadas](/conceitos/rotacao-de-figuras)
- **3, 5, 8, 9, 13, 18 e 19:** [Reflexão de figuras por coordenadas](/conceitos/reflexao-de-figuras)
- **4:** [Reflexão com deslizamento](/conceitos/reflexao-com-deslizamento)
- **12 e 14:** [Os quatro movimentos do plano](/conceitos/os-quatro-movimentos-do-plano)
- **15, 17 e 20:** [O que é uma isometria](/conceitos/isometrias)
