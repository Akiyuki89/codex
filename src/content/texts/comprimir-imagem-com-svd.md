> [!definicao]
>
> Uma imagem em tons de cinza é uma **matriz**: cada casa é o brilho de um ponto, de 0 (preto) a 255 (branco). Guardar só as $k$ primeiras camadas da [SVD](/conceitos/decomposicao-em-valores-singulares) é **comprimir** a imagem.

> [!analogia] O pintor de camadas
>
> Ele começa com pinceladas enormes: céu claro em cima, chão escuro embaixo. Depois manchas médias. Só no fim, os fios de cabelo. Se parar no meio, já se sabe o que é o quadro. A SVD pinta nessa ordem, da pincelada mais importante para a menos.

```figura
titulo: Uma cruz precisa de duas camadas
plano: -0.4 10.4 -0.6 5.4
altura: igual
eixos: nenhum
passo: Camada 1: um padrão de linhas vezes um de colunas.
retangulo neutro: 0 0 5 5
retangulo verde: 2 0 1 5
passo: Camada 2: outra barra, deitada.
retangulo neutro: 0 0 5 5
retangulo verde: 2 0 1 5
retangulo neutro: 5.4 0 5 5
retangulo lilas: 5.4 2 5 1
passo: Juntas: a cruz. São 25 pontos, e bastam 2 camadas.
retangulo neutro: 0 0 5 5
retangulo verde: 2 0 1 5
retangulo lilas: 0 2 5 1
```

## O que é uma camada

$\sigma\,\vec{u}\,\vec{v}^{\,T}$: cada linha da imagem é a **mesma** linha $\vec{v}$, mais clara ou mais escura conforme $\vec{u}$. Um xadrez, uma persiana, uma bandeira de listras: posto 1 ou 2.

**A bandeira de três faixas verticais** tem todas as linhas iguais: **posto 1**, seja qual for o tamanho.

## A conta da economia

**Uma foto de $1000 \times 800$, com $k = 40$.**

### 1. Inteira

$1000 \cdot 800 = 800.000$ números

### 2. Por camada

$1000 + 800 + 1 = 1.801$

### 3. Com 40

$72.040$

### 4. Razão

cerca de **11 vezes** menor

## Quantas camadas?

| $k$ | O que se vê |
| --- | --- |
| 1 | faixas borradas |
| 5 | manchas; dá para adivinhar |
| 20 | reconhece-se tudo |
| 50 | quase igual |
| 200 | não se nota diferença |

São valores típicos para uma foto comum, e não uma lei: uma parede lisa pede 2, e uma multidão pede muito mais.

> [!nao] Comprimir demais pode aumentar
>
> Com $k$ grande, $k(m + n + 1)$ **passa** de $mn$. Na foto acima, isso ocorre em $k = 445$. Além daí, guardar camadas é pior que guardar a foto.

## Por que a diagonal é difícil

Uma linha **em pé** é posto 1. A mesma linha, na **diagonal**, é a matriz identidade: posto cheio, todos os $\sigma$ iguais, impossível de resumir. A SVD enxerga linhas e colunas, e se atrapalha com o que está torto. Por isso, girar um pouco a foto pode mudar muito a compressão.

## E o JPEG?

O JPEG não usa SVD. Ele corta a foto em quadrados de $8 \times 8$ e troca de [base](/conceitos/mudanca-de-base) para ondas, parente de [Fourier](/conceitos/transformada-discreta-de-fourier). A vantagem: a base é **fixa**, então não é preciso guardá-la. Na SVD, $U$ e $V$ são feitos sob medida, e isso ocupa lugar. O princípio é o mesmo: uma base boa e poucos coeficientes grandes.

> [!sim] Onde a SVD ganha
>
> Em **muitas** imagens parecidas. Ponha mil rostos em uma matriz, um por linha. As primeiras direções são “rostos médios” que servem para todos, e cada pessoa vira uma lista de uns 100 números. Um dos primeiros sistemas de reconhecimento facial funcionava assim.

## Em cores

São três tabelas, vermelho, verde e azul. Faça a SVD de cada uma.

## Treine

**1.** Posto de um tabuleiro de xadrez $8 \times 8$ de 0 e 1.

> [!resposta] Ver a resposta
>
> $2$: só há dois tipos de linha.

**2.** $500 \times 500$ com $k = 25$. Quantos números?

> [!resposta] Ver a resposta
>
> $25 \cdot 1001 = 25.025$, dez vezes menos que $250.000$.

**3.** Por que uma foto de chuvisco não comprime?

> [!resposta] Ver a resposta
>
> Porque não tem **padrão**: os $\sigma$ quase não caem.
