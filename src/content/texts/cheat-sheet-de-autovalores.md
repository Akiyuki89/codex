> [!definicao]
>
> Uma página de **consulta** sobre autovalores: $A\vec{v} = \lambda\vec{v}$, com $\vec{v} \neq \vec{0}$.

> [!analogia] A impressão digital
>
> Duas tabelas podem parecer diferentes e ser a mesma transformação vista de outro ângulo. Os autovalores são a impressão digital: não mudam com o ângulo, e dizem quase tudo.

```figura
titulo: O que faz cada autovalor, passo a passo
plano: -2.2 2.2 -1.8 1.8
altura: igual
circulo neutro: 0 0 1
segmento neutro: -2.2 0 2.2 0
ponto verde: 0.5 0 | encolhe @ 0.5 0.3
ponto ambar: 1 0 | fica @ 1.35 0.3
ponto erro: 1.7 0 | explode @ 1.7 -0.35
ponto lilas: -0.6 0 | alterna @ -0.5 0.3
ponto verde: 0.5 0.6 | espiral @ 0.45 0.88
ponto verde: 0.5 -0.6
```

## Achar

| Matriz | Como |
| --- | --- |
| $2 \times 2$ | $\lambda^2 - \text{traço}\,\lambda + \det = 0$ |
| triangular | leia a diagonal |
| $3 \times 3$ | [$\det(A - \lambda I) = 0$](/conceitos/polinomio-caracteristico) |
| grande | [algoritmo QR](/conceitos/algoritmo-qr) |
| só o maior | [método da potência](/conceitos/metodo-da-potencia) |
| só estimar | [Gershgorin](/conceitos/circulos-de-gershgorin) |

Autovetores: resolva $(A - \lambda I)\vec{v} = \vec{0}$.

## Conferir

Soma $=$ traço. Produto $=$ determinante. E $A\vec{v}$ tem de ser múltiplo de $\vec{v}$.

## Sem refazer conta

| Matriz | Autovalor |
| --- | --- |
| $A^k$ | $\lambda^k$ |
| $A^{-1}$ | $1/\lambda$ |
| $A + kI$ | $\lambda + k$ |
| $e^{At}$ | $e^{\lambda t}$ |

Mais em [propriedades](/conceitos/propriedades-dos-autovalores).

## Diagonalizar

$$
A = PDP^{-1} \qquad\text{confira com}\qquad AP = PD
$$

- [Dá](/conceitos/quando-da-para-diagonalizar) se há $n$ autovetores independentes. Autovalores distintos garantem.
- [Simétrica](/conceitos/teorema-espectral): $A = QDQ^T$, sempre.
- Não deu: [Jordan](/conceitos/forma-de-jordan).
- [Potências](/conceitos/potencias-de-matrizes): $A^k = PD^kP^{-1}$.
- [Cayley-Hamilton](/conceitos/teorema-de-cayley-hamilton): $p(A) = 0$.

## Que tipo de matriz, que autovalores

| Matriz | Autovalores |
| --- | --- |
| simétrica | reais |
| ortogonal | módulo 1 |
| projeção | 0 e 1 |
| nilpotente | só 0 |
| de Markov | 1, e o resto até 1 |
| [positiva](/conceitos/teorema-de-perron-frobenius) | um líder positivo |

## O destino

| | Morre | Explode |
| --- | --- | --- |
| [passo a passo](/conceitos/sistemas-dinamicos-discretos) | todo $\lvert\lambda\rvert < 1$ | algum $> 1$ |
| [contínuo](/conceitos/exponencial-de-uma-matriz) | parte real $< 0$ | alguma $> 0$ |

[Complexo](/conceitos/autovalores-complexos) quer dizer giro.

## Os erros mais caros

> [!nao] Os cinco de sempre
>
> Quase todos se pegam multiplicando $A\vec{v}$.

- Escalonar a matriz antes de achar os autovalores.
- Aceitar o vetor zero como autovetor.
- Pôr $P$ e $D$ em ordens diferentes.
- Achar que autovalor repetido impede diagonalizar.
- Usar o teste do passo a passo em sistema contínuo.

## Treine

**1.** Autovalores de $\begin{pmatrix} 3 & 1 \\ 1 & 3 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> $4$ e $2$.

**2.** Traço 0 e determinante $-9$, em $2 \times 2$.

> [!resposta] Ver a resposta
>
> $3$ e $-3$.

**3.** Autovalores $1$ e $0,3$, passo a passo. Destino?

> [!resposta] Ver a resposta
>
> **Estabiliza** na direção do 1.
