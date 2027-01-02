> [!definicao]
>
> Para provar $P$ **por absurdo**: suponha que $P$ é **falsa** e deduza uma **contradição**, algo como $R$ e $\neg R$. Como isso é impossível, a suposição estava errada, e $P$ é verdadeira.

> [!analogia] O álibi
>
> “Suponha que **foi** o mordomo. Então ele estava na biblioteca às 22h. Mas a câmera o mostra no aeroporto às 22h. Ninguém está em dois lugares. Logo, **não** foi o mordomo.” O detetive não mostrou onde está o culpado. Mostrou que uma hipótese não para em pé.

```figura
titulo: A suposição bate no muro
plano: 0 10 0 4.6
altura: 200
eixos: nenhum
retangulo erro: 0.3 1.4 2.6 1.8 | supor ¬P
seta neutro: 3 2.3 4 2.3
retangulo neutro: 4.1 1.4 1.8 1.8 | passos
seta neutro: 6 2.3 7 2.3
retangulo erro: 7.1 1.4 2.6 1.8 | R e ¬R!
seta verde: 8.4 3.4 1.6 3.4
texto verde: 5 4 | então P é verdade
```

## O clássico: $\sqrt{2}$ não é fração

### 1. Suponha o contrário

$\sqrt{2} = \frac{a}{b}$, com a fração já simplificada: $a$ e $b$ **sem** fator comum.

### 2. Eleve ao quadrado

$a^2 = 2b^2$, então $a^2$ é par. Logo $a$ é par: $a = 2c$.

### 3. Ponha de volta

$4c^2 = 2b^2$, então $b^2 = 2c^2$. Logo $b$ é par também.

### 4. O absurdo

$a$ e $b$ são os dois pares: têm o fator 2 em comum. Mas a fração estava simplificada! Contradição. $\blacksquare$

```conta
As contas dos passos 2 e 3
\sqrt{2} = \frac{a}{b} \Rightarrow 2 = \frac{a^2}{b^2} | eleve os dois lados ao quadrado
a^2 = 2b^2 | multiplique por $b^2$: $a^2$ é o dobro de um inteiro
a \text{ é par}:\; a = 2c | se $a$ fosse ímpar, $a^2$ seria ímpar
(2c)^2 = 2b^2 | ponha $2c$ no lugar de $a$
4c^2 = 2b^2 \Rightarrow b^2 = 2c^2 | divida por 2: agora $b^2$ é par
b \text{ é par} | pelo mesmo motivo de antes: os **dois** são pares
```

## Outro clássico: há infinitos primos

Suponha que sejam **finitos**: $p_1, p_2, \dots, p_n$ e mais nenhum. Faça

$$
N = p_1 \cdot p_2 \cdots p_n + 1
$$

```conta
Por que $N$ deixa resto 1
N = p_1 \cdot (p_2 \cdots p_n) + 1 | separe o primeiro primo
N = p_1 \cdot \text{inteiro} + 1 | é a divisão por $p_1$: sobra 1
\text{o mesmo para } p_2, \dots, p_n | qualquer um da lista pode ser separado
\text{nenhum divide } N | e a lista tinha **todos** os primos
```

Mas todo número maior que 1 tem algum divisor primo. Ele não está na lista, que era completa. Absurdo. $\blacksquare$

**Com uma lista pequena:** se os únicos primos fossem 2, 3 e 5, $N = 2 \cdot 3 \cdot 5 + 1 = 31$. E $31 = 2 \cdot 15 + 1 = 3 \cdot 10 + 1 = 5 \cdot 6 + 1$: nenhum dos três divide. Apareceu um primo que não estava na lista, o próprio 31.

> [!atencao] $N$ não precisa ser primo
>
> $2 \cdot 3 \cdot 5 \cdot 7 \cdot 11 \cdot 13 + 1 = 30031 = 59 \cdot 509$. O que a prova garante é um primo **novo**, e ele pode estar dentro de $N$.

## Quando usar

- “**Não existe**…”: suponha que existe e tem um em mãos para examinar.
- “É **infinito**”: suponha finito, faça a lista.
- “É **irracional**”: suponha que é fração.
- “É **o único**”: suponha que há dois.

> [!sim] Negue direito
>
> Todo o trabalho depende da primeira linha. A negação de “todo $x$ tem $P$” é “existe um $x$ sem $P$”, e não “nenhum tem”. Veja [negar para todo e existe](/conceitos/negar-quantificadores).

> [!nao] Não exagere
>
> Muita prova “por absurdo” é uma prova direta com um casaco: supõe o contrário, prova direto e diz “contradição”. Se der para tirar o casaco, tire.

## Treine

**1.** Para provar “não existe o maior número inteiro”, o que você supõe?

> [!resposta] Ver a resposta
>
> Que **existe**: chame-o de $M$.
>
> $M + 1$ também é inteiro, e $M + 1 > M$.
>
> Então $M$ não era o maior. Absurdo.

**2.** Prove: $\log_2 3$ não é fração.

> [!resposta] Ver a resposta
>
> Suponha $\log_2 3 = \frac{a}{b}$, com $a$ e $b$ inteiros positivos.
>
> $$
> 2^{a/b} = 3
> $$
>
> $$
> 2^a = 3^b
> $$
>
> À esquerda, um número **par**. À direita, produto de ímpares: **ímpar**. Absurdo.

**3.** Prove: se cada um de 5 amigos tem no máximo 3 figurinhas, eles não têm 16 juntas.

> [!resposta] Ver a resposta
>
> Suponha que tenham 16 ou mais.
>
> Cada um tem no máximo 3: o total é no máximo $3 + 3 + 3 + 3 + 3 = 15$.
>
> $16 \le 15$ é falso. Absurdo.
