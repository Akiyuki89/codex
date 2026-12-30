> [!definicao]
>
> O **histograma** divide a reta em faixas de mesma largura e desenha, em cada uma, uma barra com altura igual à quantidade de dados que caíram ali.

> [!analogia] Caixas embaixo da peneira
>
> Ponha uma fileira de caixas lado a lado no chão e deixe os dados caírem de cima. Cada um cai na caixa do seu valor. No fim, as pilhas mostram onde caiu mais. Caixas largas demais: tudo em duas pilhas. Estreitas demais: uma aqui, outra ali, e nenhuma forma.

```figura
titulo: As mesmas 60 alturas, três larguras de faixa
plano: 148 192 -2 34
altura: 280
eixos: x
marcas: 10 0
passo: Faixas de 10 cm: grosseiro, mas já se vê o centro.
retangulo verde: 150 0 10 6 | 6 @ 155 7.6
retangulo verde: 160 0 10 27 | 27 @ 165 28.6
retangulo verde: 170 0 10 19 | 19 @ 175 20.6
retangulo verde: 180 0 10 8 | 8 @ 185 9.6
passo: Faixas de 4 cm: a forma aparece.
retangulo verde: 150 0 4 1 | 1 @ 152 2.6
retangulo verde: 154 0 4 3 | 3 @ 156 4.6
retangulo verde: 158 0 4 2 | 2 @ 160 3.6
retangulo verde: 162 0 4 7 | 7 @ 164 8.6
retangulo verde: 166 0 4 20 | 20 @ 168 21.6
retangulo verde: 170 0 4 10 | 10 @ 172 11.6
retangulo verde: 174 0 4 7 | 7 @ 176 8.6
retangulo verde: 178 0 4 6 | 6 @ 180 7.6
retangulo verde: 182 0 4 2 | 2 @ 184 3.6
retangulo verde: 186 0 4 2 | 2 @ 188 3.6
passo: Faixas de 1 cm: só ruído.
retangulo verde: 152 0 1 1
retangulo verde: 154 0 1 1
retangulo verde: 155 0 1 1
retangulo verde: 157 0 1 1
retangulo verde: 158 0 1 2
retangulo verde: 162 0 1 4
retangulo verde: 163 0 1 1
retangulo verde: 164 0 1 1
retangulo verde: 165 0 1 1
retangulo verde: 166 0 1 4
retangulo verde: 167 0 1 7
retangulo verde: 168 0 1 5
retangulo verde: 169 0 1 4
retangulo verde: 170 0 1 3
retangulo verde: 171 0 1 2
retangulo verde: 172 0 1 3
retangulo verde: 173 0 1 2
retangulo verde: 174 0 1 4
retangulo verde: 175 0 1 3
retangulo verde: 178 0 1 1
retangulo verde: 179 0 1 1
retangulo verde: 180 0 1 2
retangulo verde: 181 0 1 2
retangulo verde: 182 0 1 1
retangulo verde: 184 0 1 1
retangulo verde: 187 0 1 1
retangulo verde: 188 0 1 1
```

## Passo a passo

### 1. Ache o menor e o maior

152 e 188

### 2. Escolha a quantidade de faixas

$\sqrt{60} \approx 8$ ou $1 + \log_2 60 \approx 7$

### 3. Largura

$\frac{36}{8} = 4{,}5$: arredonde para um número simples, 4

### 4. Conte e desenhe

sem espaço entre as barras

Com dados muito tortos, a regra de Freedman e Diaconis funciona melhor: largura $= \frac{2 \cdot \text{IQR}}{\sqrt[3]{n}}$.

## O que procurar

| Você vê | Pode ser |
| --- | --- |
| um morro no meio | dados em sino |
| cauda para um lado | [assimetria](/conceitos/assimetria-e-curtose) |
| dois morros | [dois grupos](/conceitos/moda-estatistica) |
| barra isolada longe | [valor atípico](/conceitos/valores-atipicos) |
| corte seco na ponta | um limite (nota mínima, prazo) |
| picos em 5, 10, 15 | gente arredondando |

## De contagem a densidade

Divida cada altura por $n \cdot \text{largura}$. Agora a **área total é 1**, e dá para desenhar uma [curva de densidade](/conceitos/funcao-densidade) por cima. É também o único jeito honesto de usar faixas de larguras **diferentes**: o olho lê a área, e não a altura.

> [!atencao] Não é gráfico de barras
>
> No de barras, cada uma é uma **categoria** (marca, cidade): há espaço entre elas, e a ordem é livre. No histograma, o eixo é uma **régua**: sem espaço, e a ordem é obrigatória.

> [!nao] Onde começa a primeira faixa também muda
>
> Com poucos dados, começar em 150 ou em 152 pode fazer aparecer ou sumir um pico. Se a sua conclusão depende disso, ela é fraca.

> [!sim] Uma versão lisa
>
> Troque cada dado por um pequeno sino e some todos. Sai uma curva contínua, sem faixas: a **estimativa de densidade por núcleo**. A largura dos sinos faz o papel da largura das faixas.

## Treine

**1.** 400 dados, de 20 a 100. Sugira a largura das faixas.

> [!resposta] Ver a resposta
>
> $\sqrt{400} = 20$ faixas de 4, ou umas 10 de 8.

**2.** O histograma do tempo de prova termina de repente em 120 minutos, com a maior barra lá. O que houve?

> [!resposta] Ver a resposta
>
> O tempo acabou: muitos usaram até o limite.

**3.** A barra de 10 a 30 tem 40 dados, e a de 30 a 40 tem 30. Qual é mais densa?

> [!resposta] Ver a resposta
>
> A segunda: 3 por unidade, contra 2.
