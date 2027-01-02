> [!definicao]
>
> O **número de Catalan** $C_n$ conta as sequências com $n$ aberturas e $n$ fechamentos em que nunca se fecha mais do que se abriu.

$$
C_n = \frac{1}{n+1}\binom{2n}{n}
$$

> [!analogia] O caixa sem troco
>
> O ingresso custa R\$ 5. Na fila, metade das pessoas tem nota de 5, e metade, nota de 10. O caixa começa vazio. Se alguém com 10 chegar e não houver nota de 5 no caixa, trava tudo. Em quantas ordens a fila anda até o fim? Nota de 5 “abre”, nota de 10 “fecha”: é Catalan.

```figura
titulo: Montanhas que não descem abaixo do chão
plano: -0.3 6.5 -1.5 3.4
altura: 250
eixos: nenhum
segmento neutro: 0 0 6 0
passo: ((())): sobe três, desce três.
segmento verde: 0 0 3 3
segmento verde: 3 3 6 0
passo: (()()): também vale.
segmento verde: 0 0 2 2
segmento verde: 2 2 3 1
segmento verde: 3 1 4 2
segmento verde: 4 2 6 0
passo: ()()(): encosta no chão, mas não passa.
segmento verde: 0 0 1 1
segmento verde: 1 1 2 0
segmento verde: 2 0 3 1
segmento verde: 3 1 4 0
segmento verde: 4 0 5 1
segmento verde: 5 1 6 0
passo: ())((): fechou sem ter aberto. Proibido.
segmento erro: 0 0 1 1
segmento erro: 1 1 3 -1
segmento erro: 3 -1 5 1
segmento erro: 5 1 6 0
```

## Os primeiros

| $n$ | $C_n$ | Exemplos |
| --- | --- | --- |
| 1 | 1 | () |
| 2 | 2 | (()) e ()() |
| 3 | 5 | ((())), (()()), (())(), ()(()), ()()() |
| 4 | 14 | |
| 5 | 42 | |

## Por que essa fórmula

### 1. Sem a regra

escolha onde ficam os “abre”: $\binom{2n}{n}$

### 2. Quantas quebram a regra?

espelhando a partir do primeiro erro, são $\binom{2n}{n+1}$

### 3. Tire

$\binom{2n}{n} - \binom{2n}{n+1} = \frac{1}{n+1}\binom{2n}{n}$

**Com $n = 3$:** $20 - 15 = 5$ ✓

Falta ver como a subtração do passo 3 vira uma fração só:

```conta
Da subtração à fórmula
\binom{2n}{n+1} = \frac{(2n)!}{(n+1)!\,(n-1)!} | pois $2n - (n + 1) = n - 1$
= \frac{(2n)!}{(n+1)\,n!\,(n-1)!} \cdot \frac{n}{n} | abra $(n+1)!$ e multiplique em cima e embaixo por $n$
= \frac{n}{n+1} \cdot \frac{(2n)!}{n!\,n!} = \frac{n}{n+1}\binom{2n}{n} | $n \cdot (n-1)!$ é $n!$
\binom{2n}{n} - \frac{n}{n+1}\binom{2n}{n} | as sequências todas menos as ruins
= \frac{(n+1) - n}{n+1}\binom{2n}{n} | ponha a combinação em evidência, com denominador comum
= \frac{1}{n+1}\binom{2n}{n} | em cima, $n$ cancela com $-n$ e sobra 1
```

```conta
Com $n = 4$, pelos dois caminhos
\binom{8}{4} = \frac{8 \cdot 7 \cdot 6 \cdot 5}{24} = 70 | todas as filas de 4 “abre” e 4 “fecha”
\binom{8}{5} = \binom{8}{3} = 56 | as que furam o chão
70 - 56 = 14 | as boas, pela subtração
\frac{1}{5} \cdot 70 = 14 | as boas, pela fórmula
```

O espelho do passo 2: no ponto em que o caminho fura o chão, vire tudo o que vem depois de cabeça para baixo. Cada caminho ruim vira um caminho qualquer que termina dois andares abaixo, e vice-versa.

## A recorrência

$$
C_n = C_0C_{n-1} + C_1C_{n-2} + \cdots + C_{n-1}C_0
$$

**Por quê:** o primeiro “abre” fecha em algum lugar. Dentro dele há um arranjo menor, e depois dele, outro. Para $C_4$, some todos os jeitos de repartir os 3 pares que sobram entre **dentro** e **depois**:

```conta
Montar $C_4$
C_0 \cdot C_3 = 1 \cdot 5 = 5 | nada dentro, 3 pares depois
C_1 \cdot C_2 = 1 \cdot 2 = 2 | 1 par dentro, 2 depois
C_2 \cdot C_1 = 2 \cdot 1 = 2 | 2 dentro, 1 depois
C_3 \cdot C_0 = 5 \cdot 1 = 5 | 3 dentro, nada depois
C_4 = 5 + 2 + 2 + 5 = 14 | os quatro casos somados
```

## Onde eles aparecem

- **Fatiar um polígono em triângulos:** o pentágono tem $C_3 = 5$ jeitos.
- **Ordem de fazer contas:** $a \cdot b \cdot c \cdot d$ tem $C_3 = 5$ jeitos de pôr parênteses.
- **Árvores binárias** com 4 nós: $C_4 = 14$ formatos.
- **Mesa redonda** com $2n$ pessoas dando as mãos aos pares, sem cruzar braços: $C_n$.

> [!sim] Quando desconfiar de Catalan
>
> Você listou os casos pequenos e deu 1, 2, 5, 14? Pare de listar. É quase certo que o próximo é 42.

> [!atencao] Crescimento rápido
>
> Cada número é quase 4 vezes o anterior, e fica mais perto de 4 quanto maior o $n$. Com $n = 15$ já são mais de 9 milhões. Contar é fácil, listar não.

## Treine

**1.** Quantas sequências bem fechadas com 6 pares de parênteses?

> [!resposta] Ver a resposta
>
> Use a fórmula com $n = 6$: $\binom{12}{6} = 924$.
>
> $$
> C_6 = \frac{1}{7} \cdot 924 = 132
> $$

**2.** Em quantos jeitos se corta um hexágono em triângulos por diagonais?

> [!resposta] Ver a resposta
>
> Um polígono de $n + 2$ lados tem $C_n$ jeitos. No hexágono, $n + 2 = 6$, então $n = 4$.
>
> $$
> C_4 = \frac{1}{5}\binom{8}{4} = \frac{70}{5} = 14
> $$

**3.** Na fila do caixa com 4 pessoas (duas de cada nota), qual a chance de não travar, com a ordem ao acaso?

> [!resposta] Ver a resposta
>
> Filas possíveis: escolha onde ficam as 2 notas de 5, $\binom{4}{2} = 6$.
>
> Filas boas: $C_2 = 2$, que são 5-5-10-10 e 5-10-5-10.
>
> $$
> \frac{2}{6} = \frac{1}{3}
> $$
>
> Em geral, dividir $C_n$ por $\binom{2n}{n}$ deixa $\frac{1}{n+1}$.
