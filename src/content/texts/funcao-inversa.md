> [!definicao]
>
> A **função inversa**, escrita $f^{-1}$, **desfaz** a $f$. Se a $f$ transforma 3 em 7, a inversa transforma 7 em 3.

> [!analogia] O caminho de volta
>
> Para ir à casa da avó, você vira à direita e depois à esquerda. Para voltar, inverte **a ordem** e **cada ação**. A função inversa é a volta. E há um detalhe: se duas casas diferentes levassem à mesma porta, na volta você não saberia para qual ir.

```figura
titulo: O gráfico e o seu espelho
plano: -4 6 -4 6
altura: igual
tracejado neutro: -4 -4 6 6
passo: f(x) = 2x + 1 leva o 1 ao 3: ponto (1, 3).
curva verde: 2*x+1 | f @ 1.8 5.4
ponto verde: 1 3 | (1, 3) @ -0.2 3.3
passo: A inversa leva o 3 de volta ao 1: ponto (3, 1). Os números trocaram de lugar.
curva verde: 2*x+1 | f @ 1.8 5.4
curva lilas: (x-1)/2 | inversa @ 4.9 1.1
ponto verde: 1 3 | (1, 3) @ -0.2 3.3
ponto lilas: 3 1 | (3, 1) @ 3.3 0.2
segmento ambar: 1 3 3 1
passo: Acontece com todos os pontos: a diagonal y = x é o espelho.
curva verde: 2*x+1 | f @ 1.8 5.4
curva lilas: (x-1)/2 | inversa @ 4.9 1.1
ponto verde: 1 3
ponto lilas: 3 1
ponto verde: -1 -1
ponto lilas: -1 -1
ponto verde: 2 5
ponto lilas: 5 2
segmento ambar: 1 3 3 1
segmento ambar: 2 5 5 2
```

## Ida e volta não mudam nada

$$
f^{-1}(f(x)) = x \qquad\qquad f(f^{-1}(x)) = x
$$

Vestir e tirar o casaco: você termina como começou. Essa é a forma de **conferir** se a inversa está certa.

> [!nao] Não é um sobre f
>
> O $-1$ aqui não é expoente. $f^{-1}(x)$ é a **volta**. O número $\frac{1}{f(x)}$ é outra coisa, e se escreve $[f(x)]^{-1}$.

## Achar a inversa em três passos

Com $f(x) = 2x + 1$.

### 1. Escreva com y

$y = 2x + 1$

### 2. Troque x por y

$x = 2y + 1$. É aqui que a entrada vira saída.

### 3. Isole o y

Tire 1: $x - 1 = 2y$. Divida por 2: $y = \frac{x - 1}{2}$. Então $f^{-1}(x) = \frac{x - 1}{2}$.

### 4. Confira

$f^{-1}(f(5)) = f^{-1}(11) = \frac{10}{2} = 5$. Voltou.

```conta
E para qualquer $x$, nos dois sentidos
f^{-1}(f(x)) = \frac{(2x + 1) - 1}{2} | ponha $2x + 1$ no lugar do $x$ da inversa
= \frac{2x}{2} = x | ida e volta: nada mudou
f(f^{-1}(x)) = 2 \cdot \frac{x - 1}{2} + 1 | agora a volta primeiro
= (x - 1) + 1 = x | também
```

Repare na ordem: a $f$ **multiplica por 2** e depois **soma 1**. A inversa **tira 1** e depois **divide por 2**. Ela desfaz primeiro o que foi feito por último.

Um exemplo mais trabalhoso, com $f(x) = \frac{x + 1}{x - 2}$:

```conta
Inverter $\frac{x + 1}{x - 2}$
x = \frac{y + 1}{y - 2} | troque as letras
x(y - 2) = y + 1 | multiplique por $y - 2$
xy - 2x = y + 1 | abra o parêntese
xy - y = 2x + 1 | os dois termos com $y$ de um lado só
y(x - 1) = 2x + 1 | $y$ em evidência
y = \frac{2x + 1}{x - 1} | divida por $x - 1$
f(5) = \frac{6}{3} = 2 \quad f^{-1}(2) = \frac{5}{1} = 5 | prova: foi ao 2 e voltou ao 5
```

O truque é juntar os dois $y$ de um lado e colocá-lo **em evidência**.

## Quem pode ser desfeita

$f(x) = x^2$ leva o 3 e o $-3$ ao 9. Na volta, o 9 iria para onde? Uma função não pode ter duas respostas. Logo, $x^2$, com todos os reais, **não tem inversa**.

A exigência é ser [bijetora](/conceitos/dominio-contradominio-e-imagem): não repetir saída e não deixar ninguém de fora. No gráfico, nenhuma reta **horizontal** pode tocar a curva duas vezes.

E dá para dar um jeito: **corte o domínio**. Usando só $x \ge 0$, a parábola perde a metade esquerda, para de repetir saída e ganha inversa: $\sqrt{x}$.

```figura
titulo: Meia parábola e a raiz
plano: -1 5 -1 5
altura: igual
tracejado neutro: -1 -1 5 5
curva verde: x^2 0 2.3 | x², com x ≥ 0 @ 3.2 4.5
curva lilas: raiz(x) 0 5 | √x @ 4.3 1.6
ponto verde: 2 4
ponto lilas: 4 2
segmento ambar: 2 4 4 2
```

```conta
A conta do corte
y = x^2, \; x \ge 0 | a parábola, só com a metade direita
x = y^2, \; y \ge 0 | troque as letras: a condição vai junto
y = \sqrt{x} \ \text{ ou }\ y = -\sqrt{x} | há dois números com esse quadrado
y = \sqrt{x} | a condição $y \ge 0$ escolhe
```

É por esse corte que a raiz quadrada devolve só o resultado positivo.

## Os pares famosos

| Faz | Desfaz |
| --- | --- |
| somar 5 | subtrair 5 |
| multiplicar por 3 | dividir por 3 |
| elevar ao quadrado ($x \ge 0$) | raiz quadrada |
| $10^x$ | $\log x$ |
| seno, em um pedaço | arco seno |

E o domínio e a imagem **trocam de lugar**: o que entrava em uma sai da outra. É um atalho para achar a imagem de uma função difícil: ache o domínio da inversa.

## Indo mais fundo: a inversa de uma composta

Para desfazer meia e sapato, tire o sapato **primeiro**:

$$
(f \circ g)^{-1} = g^{-1} \circ f^{-1}
$$

A prova é aplicar uma na outra e ver tudo se cancelar de dentro para fora:

$$
f(\underbrace{g(g^{-1}}_{\text{some}}(f^{-1}(x)))) = f(f^{-1}(x)) = x
$$

```conta
Com números: dobrar, e depois somar 1
g(x) = 2x \quad f(x) = x + 1 \quad f(g(x)) = 2x + 1 | a composta é a função do começo
f^{-1}(x) = x - 1 \qquad g^{-1}(x) = \frac{x}{2} | as duas voltas
g^{-1}(f^{-1}(x)) = \frac{x - 1}{2} | na ordem inversa: é a resposta que achamos antes
f^{-1}(g^{-1}(x)) = \frac{x}{2} - 1 | na mesma ordem dá outra coisa: **errado**
```

Algumas funções são a inversa **delas mesmas**. Em $f(x) = \frac{1}{x}$, inverter duas vezes volta ao começo. O gráfico delas já é simétrico na diagonal.

## Treine

**1.** Ache a inversa de $f(x) = \dfrac{x}{4} - 3$.

> [!resposta] Ver a resposta
>
> Troque as letras: $x = \frac{y}{4} - 3$.
>
> Some 3: $x + 3 = \frac{y}{4}$. Multiplique por 4: $y = 4(x + 3)$.
>
> **$f^{-1}(x) = 4x + 12$**. Prova: $f(8) = -1$ e $4 \cdot (-1) + 12 = 8$.

**2.** A inversa de $f$ leva o 10 ao 4. Quanto é $f(4)$?

> [!resposta] Ver a resposta
>
> $f(4) = 10$. A ida é o contrário da volta.

**3.** Ache a inversa de $f(x) = x^3 - 8$. É preciso cortar o domínio?

> [!resposta] Ver a resposta
>
> Troque as letras: $x = y^3 - 8$.
>
> Some 8: $y^3 = x + 8$. Tire a raiz cúbica: **$f^{-1}(x) = \sqrt[3]{x + 8}$**.
>
> Não é preciso cortar: o cubo nunca repete saída. Prova: $f(3) = 19$ e $\sqrt[3]{27} = 3$.
