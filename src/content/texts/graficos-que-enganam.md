> [!definicao]
>
> Um gráfico **engana** quando a impressão que ele causa não combina com os números. Quase sempre os números estão certos: quem mente é a **escala**.

> [!analogia] A foto do peixe
>
> O pescador segura o peixe com os braços esticados para a câmera. O peixe é de verdade, e a foto também. Mas ele parece ter um metro. Nada foi falsificado. Só o **ângulo** foi escolhido com muito carinho.

```figura
titulo: Mova o começo do eixo
plano: 0 10 -0.9 7.4
altura: 270
eixos: nenhum
controle: b 0 48 46 2
leitura: 50 e 52, com o eixo começando em {b}: a segunda barra parece {(52-b)/(50-b)} vezes a primeira
segmento neutro: 1 0 9 0
retangulo verde: 2 0 2.2 (50-b)*6/(52-b) | 50 @ 3.1 -0.5
retangulo ambar: 5.8 0 2.2 6 | 52 @ 6.9 -0.5
```

Com o eixo em 0, a diferença é a verdadeira: 4%. Em 46, a barra âmbar parece 50% maior. Em 48, o **dobro**.

```conta
O mesmo 50 e 52, com três eixos
\frac{52 - 0}{50 - 0} = 1,04 | eixo em 0: 4% mais alta, como nos dados
\frac{52 - 46}{50 - 46} = \frac{6}{4} = 1,5 | eixo em 46: o desenho só mostra o que passa de 46
\frac{52 - 48}{50 - 48} = \frac{4}{2} = 2 | eixo em 48: o dobro
```

## Os truques

**1. Eixo cortado.** Em barras, o eixo **tem de começar no zero**, porque o olho compara comprimentos. Em linhas, cortar pode ser honesto: a febre de 36 a 40 °C some se o eixo começar em 0.

**2. O período escolhido.** “A bolsa subiu 40% desde março!” E desde janeiro? Peça sempre a série inteira.

**3. Área e volume.** Para mostrar o dobro, desenham uma moeda com o dobro da altura. Ela tem **4 vezes** a área e, em 3D, 8 vezes o volume.

```conta
Dobrar a altura dobra tudo
A = \pi r^2 | a área da moeda
\pi(2r)^2 = 4\pi r^2 | raio dobrado: o 2 também vai ao quadrado
\frac{4}{3}\pi(2r)^3 = 8 \cdot \frac{4}{3}\pi r^3 | em 3D, vai ao cubo
\pi(\sqrt{2}\,r)^2 = 2\pi r^2 | para mostrar o dobro, o raio cresce só 1,41 vez
```

**4. Dois eixos.** Uma linha usa a escala da esquerda, e a outra, a da direita. Esticando cada uma, qualquer coisa “acompanha” qualquer coisa.

**5. Acumulado.** O total de vendas desde sempre **nunca** desce. Um gráfico acumulado de uma empresa falindo ainda sobe.

**6. Pizza em 3D.** A fatia da frente parece maior, por causa da perspectiva.

## Truques com números

**Porcentagem sem base.** “O risco dobrou!” De 1 em um milhão para 2 em um milhão.

**Ponto percentual.** Passar de 10% para 12% é subir **2 pontos** ou **20%**. As duas frases são verdadeiras. Cada lado escolhe a sua.

**Sobe e desce não se cancelam.** Cair 50% e subir 50% deixa você com 75%.

```conta
As duas contas
12\% - 10\% = 2 \text{ pontos} | subtrair: pontos percentuais
\frac{12}{10} - 1 = 0,2 = 20\% | dividir: aumento relativo
100 \cdot 0,5 \cdot 1,5 = 75 | cair 50% e subir 50%: os 50% da volta são sobre um número menor
50 \cdot 2 = 100 | para voltar de 50 a 100, é preciso subir 100%
```

## Cinco perguntas de defesa

### 1. Onde começa o eixo?

### 2. Quem fez, e o que ganha com isso?

### 3. O que aconteceu antes e depois?

### 4. Porcentagem de quê?

### 5. Comparado com o quê?

> [!atencao] Você também faz isso sem querer
>
> Programas de planilha cortam o eixo **automaticamente**. Confira antes de mandar para o chefe.

> [!sim] O fator de mentira
>
> Edward Tufte propôs medir: divida o tamanho do efeito **no desenho** pelo tamanho **nos dados**. O ideal é 1. Na figura, com o eixo em 46: o desenho mostra $+50\%$, e os dados, $+4\%$. Fator **12,5**.

```conta
O fator de mentira da figura
\frac{6}{4} - 1 = 0,5 | o aumento que o desenho mostra
\frac{52}{50} - 1 = 0,04 | o aumento que os dados têm
\frac{0,5}{0,04} = 12,5 | o desenho exagera 12,5 vezes
```

## Treine

**1.** Uma figura mostra lucro de 10 e 30 com círculos de raio 1 e 3. O que está errado?

> [!resposta] Ver a resposta
>
> Áreas: $\pi \cdot 1^2 = \pi$ e $\pi \cdot 3^2 = 9\pi$.
>
> A área cresce **9 vezes**, para um lucro 3 vezes maior. O certo seria raio $\sqrt{3} \approx 1{,}73$.

**2.** “90% dos dentistas recomendam.” Que pergunta fazer?

> [!resposta] Ver a resposta
>
> Quantos foram ouvidos, quem escolheu e recomendam em vez de quê.

**3.** Juros foram de 5% para 6%. Quanto subiram?

> [!resposta] Ver a resposta
>
> Subtraindo: $6 - 5 = 1$ ponto percentual.
>
> Dividindo: $\frac{6}{5} - 1 = 0{,}2$, ou **20%**.
