> [!definicao]
>
> **Potência** é uma multiplicação repetida do mesmo número. **Raiz** é a pergunta de volta: que número foi multiplicado por ele mesmo para chegar aqui?

> [!analogia] O papel dobrado
>
> Dobre uma folha ao meio: ficam 2 camadas. Dobre de novo: 4. De novo: 8. A cada dobra, tudo o que existe se multiplica por 2. Dez dobras já dão 1.024 camadas. A potência é isso: um crescimento que se alimenta dele mesmo.

```figura
titulo: O quadrado e a raiz são o mesmo desenho
plano: -0.5 7.5 -0.7 5.3
altura: igual
eixos: nenhum
passo: Um quadrado de lado 3.
poligono verde: 1 1 4 1 4 4 1 4 | 3² @ 2.5 2.5
texto verde: 2.5 0.5 | 3
texto verde: 0.5 2.5 | 3
passo: Dentro dele cabem 9 quadradinhos: 3 · 3 = 9.
poligono verde: 1 1 4 1 4 4 1 4 | 9 @ 2.5 2.5
segmento neutro: 2 1 2 4
segmento neutro: 3 1 3 4
segmento neutro: 1 2 4 2
segmento neutro: 1 3 4 3
passo: A raiz faz o contrário: a área é 9. Quanto mede o lado?
poligono lilas: 1 1 4 1 4 4 1 4 | 9 @ 2.5 2.5
texto lilas: 2.5 0.5 | √9 = 3
passo: Com área 16, o lado é 4.
poligono lilas: 1 1 5 1 5 5 1 5 | 16 @ 3 3
texto lilas: 3 0.5 | √16 = 4
```

## O que cada número faz

$$
\verde{2}^{\lilas{5}} = \underbrace{\verde{2} \cdot \verde{2} \cdot \verde{2} \cdot \verde{2} \cdot \verde{2}}_{\lilas{5}\text{ vezes}} = 32
$$

O número $\verde{2}$ é a **base**, o que se repete. O $\lilas{5}$ é o **expoente**, quantas vezes ele aparece.

> [!nao] Não é base vezes expoente
>
> $2^5$ não é $2 \cdot 5 = 10$. São cinco números 2 se multiplicando: 32.

## As regras saem de contar

Não decore. Conte quantas vezes a base aparece.

**Multiplicar com a mesma base:** junte as listas.

$$
2^3 \cdot 2^4 = \underbrace{2 \cdot 2 \cdot 2}_{3} \cdot \underbrace{2 \cdot 2 \cdot 2 \cdot 2}_{4} = 2^7
$$

**Dividir com a mesma base:** corte os iguais em cima e embaixo.

$$
\frac{2^5}{2^3} = \frac{\cancel{2} \cdot \cancel{2} \cdot \cancel{2} \cdot 2 \cdot 2}{\cancel{2} \cdot \cancel{2} \cdot \cancel{2}} = 2^2
$$

**Potência de potência:** dois grupos de três são seis.

$$
(2^3)^2 = 2^3 \cdot 2^3 = 2^6
$$

| Regra | Fórmula |
| --- | --- |
| produto | $a^m \cdot a^n = a^{m+n}$ |
| divisão | $\dfrac{a^m}{a^n} = a^{m-n}$ |
| potência de potência | $(a^m)^n = a^{m \cdot n}$ |
| produto dentro | $(a \cdot b)^n = a^n \cdot b^n$ |
| fração dentro | $\left(\dfrac{a}{b}\right)^n = \dfrac{a^n}{b^n}$ |

Cada uma delas, com o motivo, o erro comum e mais exemplos, está em [Propriedades das potências](/conceitos/propriedades-das-potencias).

## Zero, negativo e fração no expoente

Como multiplicar 2 por ele mesmo “zero vezes”? Siga o padrão, dividindo por 2 a cada passo:

$$
2^3 = 8 \;\to\; 2^2 = 4 \;\to\; 2^1 = 2 \;\to\; 2^{\verde{0}} = \verde{1} \;\to\; 2^{\lilas{-1}} = \lilas{\tfrac{1}{2}} \;\to\; 2^{\lilas{-2}} = \lilas{\tfrac{1}{4}}
$$

O padrão não deixa escolha:

$$
a^0 = 1 \qquad\qquad a^{-n} = \frac{1}{a^n} \qquad\qquad (a \neq 0)
$$

> [!atencao] O sinal de menos não deixa o número negativo
>
> $2^{-3}$ é $\frac{1}{8}$, um número **positivo** e pequeno. O expoente negativo joga a potência para **baixo** da fração.

```conta
O mesmo, com as regras
\frac{2^3}{2^3} = 2^{3 - 3} = 2^0 | subtraia os expoentes
\frac{2^3}{2^3} = \frac{8}{8} = 1 | a mesma divisão, feita com números: logo $2^0 = 1$
\frac{2^2}{2^5} = 2^{2 - 5} = 2^{-3} | agora com mais fatores embaixo
\frac{2^2}{2^5} = \frac{4}{32} = \frac{1}{8} = \frac{1}{2^3} | de novo a mesma divisão: logo $2^{-3} = \frac{1}{2^3}$
```

E o expoente $\frac{1}{2}$? Pela regra da potência de potência, $\left(9^{\frac{1}{2}}\right)^2 = 9^{\frac{1}{2} \cdot 2} = 9^1 = 9$. Um número que, ao quadrado, dá 9 é a **raiz**:

$$
a^{\frac{1}{n}} = \sqrt[n]{a} \qquad\qquad a^{\frac{m}{n}} = \sqrt[n]{a^m}
$$

```conta
Calcular $8^{\frac{2}{3}}$ por dois caminhos
8^{\frac{2}{3}} = \sqrt[3]{8^2} = \sqrt[3]{64} = 4 | eleve primeiro, tire a raiz depois: $4^3 = 64$
8^{\frac{2}{3}} = (\sqrt[3]{8})^2 = 2^2 = 4 | ou a raiz primeiro: $2^3 = 8$
```

## Raízes

$$
\sqrt[\lilas{n}]{a} = b \quad\Leftrightarrow\quad b^{\lilas{n}} = a
$$

Quando o $n$ não aparece, é 2: a **raiz quadrada**.

- $\sqrt{25} = 5$, porque $5^2 = 25$.
- $\sqrt[3]{-8} = -2$, porque $(-2)^3 = -8$.
- $\sqrt{-4}$ não existe entre os reais: nenhum número ao quadrado dá negativo. Para isso existem os [números complexos](/conceitos/numeros-complexos).

O sinal $\sqrt{\phantom{a}}$ devolve sempre a raiz **positiva**. Por isso:

$$
\sqrt{x^2} = \lvert x \rvert
$$

Teste com $x = -3$: $\sqrt{(-3)^2} = \sqrt{9} = 3$. Não voltou o $-3$, voltou o valor sem o sinal.

### Simplificar

Procure um quadrado perfeito escondido dentro:

```conta
Simplificar $\sqrt{72}$
72 = 36 \cdot 2 | $36 = 6^2$ é o maior quadrado que divide 72
\sqrt{72} = \sqrt{36} \cdot \sqrt{2} | raiz de produto é produto de raízes
= 6\sqrt{2} | $\sqrt{36} = 6$; o 2 não sai
(6\sqrt{2})^2 = 36 \cdot 2 = 72 | prova: eleve ao quadrado
```

### Tirar a raiz de baixo

Multiplique em cima e embaixo pela mesma raiz:

```conta
Tirar a raiz de $\frac{6}{\sqrt{3}}$
\frac{6}{\sqrt{3}} \cdot \frac{\sqrt{3}}{\sqrt{3}} | multiplicar por 1 não muda nada
= \frac{6\sqrt{3}}{3} | embaixo, $\sqrt{3} \cdot \sqrt{3} = 3$
= 2\sqrt{3} | $6 \div 3 = 2$
```

E se embaixo houver uma soma, como $\frac{4}{\sqrt{5} - 1}$? Multiplique pelo **conjugado**, que é a mesma conta com o sinal do meio trocado.

```conta
Com o conjugado
\frac{4}{\sqrt{5} - 1} \cdot \frac{\sqrt{5} + 1}{\sqrt{5} + 1} | troque o sinal do meio, em cima e embaixo
= \frac{4(\sqrt{5} + 1)}{5 - 1} | $(a - b)(a + b) = a^2 - b^2$: as raízes somem
= \sqrt{5} + 1 | o 4 cancela
```

> [!nao] Raiz e potência não atravessam a soma
>
> $\sqrt{9 + 16} = \sqrt{25} = 5$, e não $3 + 4 = 7$. Do mesmo jeito, $(a + b)^2$ **não é** $a^2 + b^2$. Só multiplicação e divisão deixam separar.

## Notação científica

Para números enormes ou minúsculos, escreva um número de 1 a 10 vezes uma potência de 10:

$$
300.000.000 = 3 \cdot 10^8 \qquad\qquad 0,00042 = 4,2 \cdot 10^{-4}
$$

O expoente diz quantas casas a vírgula andou: para a esquerda, positivo; para a direita, negativo.

```conta
Multiplicar 300.000.000 por 0,00042
(3 \cdot 10^8) \cdot (4,2 \cdot 10^{-4}) | escreva os dois na notação
= (3 \cdot 4,2) \cdot (10^8 \cdot 10^{-4}) | troque a ordem: número com número, potência com potência
= 12,6 \cdot 10^4 | $8 + (-4) = 4$
= 1,26 \cdot 10^5 = 126.000 | o número da frente tem de ficar entre 1 e 10: ande uma casa
```

## Indo mais fundo: comparar sem calculadora

Quem é maior: $2^{40}$ ou $3^{25}$? Deixe os **expoentes iguais**. O maior divisor comum de 40 e 25 é 5:

```conta
Igualar os expoentes
2^{40} = 2^{8 \cdot 5} = (2^8)^5 = 256^5 | separe um 5; $2^8 = 256$
3^{25} = 3^{5 \cdot 5} = (3^5)^5 = 243^5 | o mesmo; $3^5 = 243$
256 > 243 \Rightarrow 256^5 > 243^5 | cinco fatores maiores dão um produto maior
```

Com o mesmo expoente, vence a maior base. $2^{40}$ é maior.

## Treine

**1.** Simplifique $\dfrac{3^5 \cdot 3^2}{3^4}$.

> [!resposta] Ver a resposta
>
> Em cima, some: $3^5 \cdot 3^2 = 3^{5 + 2} = 3^7$.
>
> Divida, subtraindo: $\frac{3^7}{3^4} = 3^{7 - 4} = 3^3$.
>
> **27**.

**2.** Calcule $16^{\frac{3}{4}}$ e $5^{-2}$.

> [!resposta] Ver a resposta
>
> O 4 de baixo é a raiz, e o 3 é a potência: $16^{\frac{3}{4}} = (\sqrt[4]{16})^3$.
>
> $2^4 = 16$, então a raiz é 2, e $2^3$ = **8**.
>
> O negativo leva para baixo: $5^{-2} = \frac{1}{5^2} = \frac{1}{25}$ = **0,04**.

**3.** Simplifique $\sqrt{50} + \sqrt{8}$.

> [!resposta] Ver a resposta
>
> $\sqrt{50} = \sqrt{25 \cdot 2} = 5\sqrt{2}$.
>
> $\sqrt{8} = \sqrt{4 \cdot 2} = 2\sqrt{2}$.
>
> $5\sqrt{2} + 2\sqrt{2}$ = **$7\sqrt{2}$**. Só dá para somar porque a raiz é a mesma, como somar 5 maçãs e 2 maçãs.
