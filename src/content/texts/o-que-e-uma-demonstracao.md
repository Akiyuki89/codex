> [!definicao]
>
> Uma **demonstração** é uma sequência de afirmações em que cada uma é um ponto de partida aceito, algo já provado ou consequência **obrigatória** das anteriores. A última é o que se queria provar.

> [!analogia] A fila de dominós
>
> Você pode empurrar cada dominó com o dedo, um por um: isso é testar casos. Ou pode colocá-los tão bem que **cada um derruba o próximo**. Aí basta um toque, e caem todos, até os que estão em outra sala. Demonstrar é arrumar a fila.

```figura
titulo: Do que se sabe ao que se quer
plano: 0 10 0 4.4
altura: 200
eixos: nenhum
retangulo neutro: 0.2 1.3 2 1.8 | sei
seta verde: 2.3 2.2 3 2.2
retangulo verde: 3.1 1.3 1.6 1.8 | passo
seta verde: 4.8 2.2 5.5 2.2
retangulo verde: 5.6 1.3 1.6 1.8 | passo
seta verde: 7.3 2.2 8 2.2
retangulo ambar: 8.1 1.3 1.7 1.8 | quero
texto neutro: 5.1 3.7 | cada seta tem um motivo
```

## Por que não basta testar

Calcule $n^2 + n + 41$ para $n = 0, 1, 2, 3\dots$: dá 41, 43, 47, 53, 61, 71… todos primos! Continua primo até $n = 39$. Quarenta testes, quarenta acertos.

```conta
O que acontece em $n = 40$
40^2 + 40 + 41 | troque $n$ por 40
= 40(40 + 1) + 41 | ponha o 40 em evidência nos dois primeiros
= 40 \cdot 41 + 1 \cdot 41 | agora o 41 aparece nas duas parcelas
= 41 \cdot 41 = 1681 | ponha o 41 em evidência: **não** é primo
```

Uma demonstração não se cansa no caso 40. Ela cobre todos de uma vez.

## O vocabulário

| Palavra | O que é |
| --- | --- |
| Axioma | ponto de partida, aceito sem prova |
| Definição | o combinado sobre o que a palavra quer dizer |
| Teorema | afirmação importante, provada |
| Lema | degrau: um teorema pequeno que ajuda outro |
| Corolário | brinde: sai quase de graça de um teorema |
| Conjectura | parece verdade, mas ninguém provou |

## Uma demonstração pequena

**A soma de dois números pares é par.**

### 1. O que é ser par

$a = 2m$ e $b = 2n$, com $m$ e $n$ inteiros. (Definição.)

### 2. Some

$a + b = 2m + 2n = 2(m + n)$. (Pôr em evidência.)

### 3. Conclua

$m + n$ é inteiro, então $a + b$ é o dobro de um inteiro: é par. (Definição, de novo.) $\blacksquare$

```conta
A mesma prova, com letras e com números
a = 2m \quad (6 = 2 \cdot 3) | o primeiro par
b = 2n \quad (10 = 2 \cdot 5) | o segundo, com a letra dele
a + b = 2m + 2n \quad (16 = 2 \cdot 3 + 2 \cdot 5) | some
= 2(m + n) \quad (16 = 2 \cdot 8) | evidência: é o dobro de um inteiro
```

O exemplo entre parênteses ajuda a acompanhar. Quem prova são as **letras**, porque valem para qualquer par.

O quadradinho diz “acabou”. Antigamente se escrevia **c.q.d.**, “como queríamos demonstrar”.

> [!sim] Como começar uma
>
> Escreva no alto o que você **sabe** e embaixo o que você **quer**. Abra as definições dos dois lados. Muitas vezes o meio aparece sozinho.

> [!atencao] Não use o que quer provar
>
> Se a conclusão aparece escondida no meio do caminho, você andou em círculo.

## Conjecturas famosas

“Todo número par maior que 2 é soma de dois primos” ($8 = 3 + 5$, $20 = 7 + 13$). É a conjectura de **Goldbach**. Computadores testaram até quintilhões. Ninguém demonstrou, então ela **não** é teorema.

## Treine

**1.** Qual a diferença entre conjectura e teorema?

> [!resposta] Ver a resposta
>
> O teorema tem demonstração.

**2.** “Testei até um milhão, e deu certo.” É demonstração?

> [!resposta] Ver a resposta
>
> **Não**. O caso $n^2 + n + 41$ acertou 40 vezes e falhou na seguinte.
>
> Falta garantir de um milhão e um em diante.

**3.** Prove que o dobro de um número ímpar é par.

> [!resposta] Ver a resposta
>
> Seja $n = 2k + 1$ um ímpar. O dobro é $2n = 2(2k + 1)$.
>
> $2k + 1$ é inteiro, então $2n$ é o dobro de um inteiro: **par**.
>
> Nem precisava ser ímpar: o dobro de qualquer inteiro é par.
