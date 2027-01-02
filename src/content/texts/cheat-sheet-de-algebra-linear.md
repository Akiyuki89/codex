> [!definicao]
>
> O módulo inteiro em uma ideia: uma **matriz** é uma **transformação** do espaço, e cada assunto é uma pergunta sobre ela.

> [!analogia] A planta da cidade
>
> Você já andou por todas as ruas. Agora vê de cima, e percebe que eram poucas avenidas. São cinco perguntas: aonde chega? tem volta? o que não muda? qual o mais perto? como desmontar?

```figura
titulo: Uma matriz, todas as perguntas
plano: -4.4 4.4 -3.4 3.6
altura: igual
controle: a -2 2 1.5 0.25
controle: b -2 2 0.5 0.25
controle: c -2 2 0.5 0.25
controle: d -2 2 1 0.25
leitura: matriz ({a}, {b}; {c}, {d})   determinante {a*d-b*c}   traço {a+d}
circulo neutro: 0 0 1
poligono verde: 0 0 a c a+b c+d b d
parametrica lilas: a*cos(t)+b*sen(t) c*cos(t)+d*sen(t) 0 6.2832
seta ambar: 0 0 a c
seta ambar: 0 0 b d
```

As setas são as **colunas**. A área verde é o **determinante**. A curva lilás é o que vira o círculo, e os semieixos dela são os **valores singulares**.

## As cinco perguntas

| Pergunta | Assunto |
| --- | --- |
| Aonde chega? | [imagem](/conceitos/nucleo-e-imagem), [posto](/conceitos/posto-de-uma-matriz) |
| Tem volta? | [inversa](/conceitos/matriz-inversa), [determinante](/conceitos/o-que-o-determinante-mede) |
| O que não muda? | [autovetores](/conceitos/autovalores-e-autovetores) |
| Qual o mais perto? | [projeção](/conceitos/projecao-ortogonal), [mínimos quadrados](/conceitos/minimos-quadrados) |
| Como desmontar? | [decomposições](/conceitos/qual-decomposicao-usar) |

## As fórmulas que mais voltam

| | |
| --- | --- |
| sistema | $A\vec{x} = \vec{b}$ |
| inversa $2 \times 2$ | $\frac{1}{ad - bc}\begin{pmatrix} d & -b \\ -c & a \end{pmatrix}$ |
| produto virado | $(AB)^T = B^TA^T$ |
| [posto e núcleo](/conceitos/teorema-do-posto-e-da-nulidade) | somam o nº de colunas |
| autovalor | $\det(A - \lambda I) = 0$ |
| mínimos quadrados | $A^TA\hat{x} = A^T\vec{b}$ |
| SVD | $A = U\Sigma V^T$ |

## “É o mesmo que”

Para $A$ quadrada, ou valem **todas**, ou nenhuma:

- $\det A \neq 0$;
- existe $A^{-1}$;
- $A\vec{x} = \vec{b}$ tem solução única, sempre;
- $A\vec{x} = \vec{0}$ só tem $\vec{x} = \vec{0}$;
- colunas independentes;
- posto $n$;
- zero não é autovalor;
- nenhum valor singular é zero.

É o [teorema da matriz inversível](/conceitos/teorema-da-matriz-inversivel), agora completo.

## Os resumos de cada parte

- [Matrizes e sistemas](/conceitos/cheat-sheet-de-matrizes-e-sistemas)
- [Espaços vetoriais](/conceitos/cheat-sheet-de-espacos-vetoriais)
- [Transformações lineares](/conceitos/cheat-sheet-de-transformacoes-lineares)
- [Ortogonalidade](/conceitos/cheat-sheet-de-ortogonalidade)
- [Autovalores](/conceitos/cheat-sheet-de-autovalores)
- [Decomposições](/conceitos/cheat-sheet-de-decomposicoes)
- [Contas grandes](/conceitos/cheat-sheet-de-contas-grandes)
- [Tensores](/conceitos/cheat-sheet-de-tensores)

## Do problema ao assunto

| Problema | Use |
| --- | --- |
| misturas, circuitos, trocas | [sistemas](/conceitos/montar-um-sistema) |
| dados com erro | [ajuste](/conceitos/ajustar-uma-reta-aos-dados) |
| “e daqui a 20 anos?” | [autovalores](/conceitos/sistemas-dinamicos-discretos) |
| girar, mover, desenhar | [transformações](/conceitos/matriz-de-uma-transformacao) |
| muita coluna, pouca ideia | [SVD](/conceitos/aproximacao-de-posto-baixo) e [PCA](/conceitos/pca) |
| textos, imagens, gostos | [IA](/conceitos/palavras-como-vetores) |

## Os erros que atravessam o módulo

> [!nao] Os seis de sempre
>
> Se só puder reler uma coisa antes da prova, releia isto.

- $AB = BA$: em geral, **falso**.
- $AB = 0$ obriga um deles a ser zero: **falso**.
- $\det(A + B) = \det A + \det B$: **falso**.
- Ler as linhas onde são as **colunas** que dizem para onde vão as setas.
- Usar fórmula de base ortonormal em base torta.
- Escalonar e depois procurar autovalores.

## Treine

**1.** $\det A = 0$ e $A$ é $3 \times 3$. Diga três consequências.

> [!resposta] Ver a resposta
>
> Sem inversa; colunas dependentes; zero é autovalor (e outras).

**2.** Autovalores de $A$: 2 e 5. Traço e determinante de $A^2$?

> [!resposta] Ver a resposta
>
> Os autovalores de $A^2$ são $2^2 = 4$ e $5^2 = 25$.
>
> Traço: $4 + 25 =$ **$29$**. Determinante: $4 \cdot 25 =$ **$100$**.

**3.** 300 medidas, 4 incógnitas. Que caminho?

> [!resposta] Ver a resposta
>
> **Mínimos quadrados**, por QR.
