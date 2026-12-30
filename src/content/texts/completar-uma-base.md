> [!definicao]
>
> Dois teoremas irmãos, em dimensão finita:

- todo conjunto **independente** pode ser **completado** até virar uma [base](/conceitos/base-de-um-espaco-vetorial);
- de todo conjunto **gerador** se pode **extrair** uma base.

> [!analogia] Montar o time
>
> São cinco posições. Você já tem dois bons jogadores que não se atrapalham: contrate mais três. Ou o clube tem quinze, com cinco para a mesma vaga: dispense os repetidos até sobrar um por posição. Nos dois casos, o time final tem **cinco**.

```figura
titulo: Dois vetores, falta um para o espaço
plano: -3.4 3.6 -2.2 3.4
altura: igual
eixos: nenhum
passo: Dois vetores independentes geram só um plano.
superficie3 neutro: u v 0.2*u+0.1*v -2 2 -2 2
seta3 verde: 0 0 0 1.6 0.2 0.34
seta3 verde: 0 0 0 0.2 1.6 0.2
passo: Um terceiro dentro do plano não ajuda em nada.
superficie3 neutro: u v 0.2*u+0.1*v -2 2 -2 2
seta3 verde: 0 0 0 1.6 0.2 0.34
seta3 verde: 0 0 0 0.2 1.6 0.2
seta3 erro: 0 0 0 1.3 1.3 0.39
passo: Qualquer um que saia do plano completa a base.
superficie3 neutro: u v 0.2*u+0.1*v -2 2 -2 2
seta3 verde: 0 0 0 1.6 0.2 0.34
seta3 verde: 0 0 0 0.2 1.6 0.2
seta3 ambar: 0 0 0 0.3 0.2 2.1
```

## Extrair: jogar fora os repetidos

Ponha os vetores nas **colunas** e escalone. Ficam os vetores **originais** das colunas com pivô.

**$(1, 2, 1)$, $(2, 4, 2)$, $(0, 1, 1)$, $(1, 3, 2)$:**

### 1. Matriz

$\begin{pmatrix} 1 & 2 & 0 & 1 \\ 2 & 4 & 1 & 3 \\ 1 & 2 & 1 & 2 \end{pmatrix}$

### 2. Escalone

$\begin{pmatrix} 1 & 2 & 0 & 1 \\ 0 & 0 & 1 & 1 \\ 0 & 0 & 0 & 0 \end{pmatrix}$

### 3. Pivôs

colunas 1 e 3

### 4. Base

$(1, 2, 1)$ e $(0, 1, 1)$

E a forma escalonada ainda conta como os outros se escrevem: o 4º é $1$ vez o primeiro mais $1$ vez o terceiro ✓.

> [!nao] Os originais, não os escalonados
>
> As colunas da matriz **escalonada** são outros vetores. Pegue as de cima, na matriz do começo, nas mesmas posições.

## Completar: acrescentar os que faltam

O truque: junte no fim os vetores dos **eixos**, que geram tudo, e extraia. Como os seus estão na frente, eles ganham os primeiros pivôs.

**Completar $(1, 1, 0)$ e $(1, 1, 1)$ a uma base de $\mathbb{R}^3$:**

$$
\begin{pmatrix} 1 & 1 & 1 & 0 & 0 \\ 1 & 1 & 0 & 1 & 0 \\ 0 & 1 & 0 & 0 & 1 \end{pmatrix}
$$

Escalonando:

$$
\begin{pmatrix} 1 & 1 & 1 & 0 & 0 \\ 0 & 1 & 0 & 0 & 1 \\ 0 & 0 & -1 & 1 & 0 \end{pmatrix}
$$

Pivôs nas colunas 1, 2 e 3: a base é $(1, 1, 0)$, $(1, 1, 1)$, $(1, 0, 0)$.

## No olho

Para completar rápido, escalone os seus vetores em **linhas** e acrescente eixos nas colunas **sem** pivô. De $(1, 2, 3, 4)$ e $(0, 0, 1, 5)$: pivôs nas colunas 1 e 3. Faltam a 2 e a 4: acrescente $(0, 1, 0, 0)$ e $(0, 0, 0, 1)$. Pronto, sem conta.

> [!sim] Completar com ângulo reto
>
> Se quer que os novos sejam perpendiculares aos antigos, pegue uma base do [complemento ortogonal](/conceitos/complemento-ortogonal). Com um só vetor no espaço, o [produto vetorial](/conceitos/produto-vetorial) faz o serviço.

## Por que isso importa

É a ferramenta das provas. “Tome uma base do núcleo e **complete-a**” é o começo da demonstração do [teorema do posto e da nulidade](/conceitos/teorema-do-posto-e-da-nulidade), da fórmula da dimensão da soma e da [forma de Jordan](/conceitos/forma-de-jordan). E, na prática, é como se monta um sistema de eixos em torno de uma direção que já se conhece.

> [!nao] A resposta não é única
>
> Há infinitas maneiras de completar. Se a sua não é a do gabarito, confira pelo **determinante**: diferente de zero, está certa.

## Treine

**1.** Complete $(0, 1)$ a uma base do plano.

> [!resposta] Ver a resposta
>
> Por exemplo, com $(1, 0)$.

**2.** Extraia uma base do plano de $(1, 1)$, $(2, 2)$, $(3, 0)$.

> [!resposta] Ver a resposta
>
> $(1, 1)$ e $(3, 0)$.

**3.** 7 vetores geram $\mathbb{R}^4$. Quantos se jogam fora?

> [!resposta] Ver a resposta
>
> $3$.
