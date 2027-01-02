> [!analogia] Cadeiras no cinema infinito
>
> No cinema comum, mais gente que cadeira dá briga. No cinema infinito, lotado, sempre cabe mais um: todos pulam uma cadeira. Mas existe uma plateia que **nunca** cabe, nem ali: a dos números reais. Há infinitos e infinitos.

## Um exercício feito do começo ao fim

Uma função que não está na lista: **mostre que $f(x) = \frac{2x + 1}{x - 3}$, para $x \ne 3$, é injetora, e ache a inversa.**

```conta
Um valor, uma origem só
\frac{2a + 1}{a - 3} = \frac{2b + 1}{b - 3} | injetora: suponha saídas iguais e mostre que as entradas são
2ab - 6a + b - 3 = 2ab - 6b + a - 3 | multiplique em cruz e abra
-7a = -7b\ \Rightarrow\ a = b | corte $2ab$ e $-3$, e junte: é **injetora**
y(x - 3) = 2x + 1 | para a inversa, parta de $y = f(x)$ e isole $x$
x(y - 2) = 3y + 1 | passe os termos com $x$ para um lado e ponha em evidência
x = \frac{3y + 1}{y - 2} | a inversa; só o valor 2 nunca é alcançado
f(4) = 9,\quad \frac{27 + 1}{9 - 2} = 4 | prova real: foi ao 9 e voltou ao 4
```

## Fácil

**1.** $f(x) = 2x$ de $\mathbb{Z}$ para $\mathbb{Z}$ é injetora? E sobrejetora?

> [!resposta] Ver a resolução
>
> **Injetora:** se $2a = 2b$, então $a = b$. Saídas iguais pedem entradas iguais: **sim**.
>
> **Sobrejetora:** todo inteiro teria de ser um dobro. O 1 não é: $2x = 1$ dá $x = \frac{1}{2}$, que não é inteiro. **Não**.
>
> Dos reais para os reais, seria as duas coisas. O conjunto de chegada faz parte da função.

**2.** Para uma função ter inversa, ela precisa ser o quê?

> [!resposta] Ver a resolução
>
> A inversa volta pelo mesmo caminho. Para isso, cada chegada precisa de uma origem (sobrejetora) e de só uma (injetora).
>
> As duas juntas: **bijetora**.

**3.** $f(x) = x^2$ nos reais é injetora?

> [!resposta] Ver a resolução
>
> Procure duas entradas com a mesma saída: $f(1) = 1$ e $f(-1) = 1$.
>
> São entradas diferentes: **não** é injetora. Só nos $x \ge 0$, seria.

**4.** Os números pares são enumeráveis?

> [!resposta] Ver a resolução
>
> Enumerável é poder pôr em fila: o 1º, o 2º, o 3º…
>
> $$
> 0, 2, 4, 6, 8, \ldots
> $$
>
> O $n$ vai para $2n$, e nenhum par fica de fora. **Sim**.
>
> São “metade” dos naturais, e são tantos quanto eles.

**5.** Um mata-mata tem 16 times. Quantos jogos?

> [!resposta] Ver a resolução
>
> Case cada jogo com quem ele elimina. Um jogo elimina exatamente um time, e ninguém é eliminado duas vezes.
>
> Saem todos, menos o campeão: $16 - 1 = 15$ eliminados. Logo, **15** jogos.
>
> Confira pelas fases: $8 + 4 + 2 + 1 = 15$.

## Médio

**6.** Quantas funções há de 3 elementos em 4?

> [!resposta] Ver a resolução
>
> Cada um dos 3 elementos escolhe o seu destino entre 4, sem depender dos outros:
>
> $$
> 4 \cdot 4 \cdot 4 = 4^3 = 64
> $$
>
> A base é o número de destinos.

**7.** E quantas delas são injetoras?

> [!resposta] Ver a resolução
>
> Na injetora, ninguém repete destino. O primeiro tem 4; o segundo, 3; o terceiro, 2:
>
> $$
> 4 \cdot 3 \cdot 2 = 24
> $$

**8.** Quantas bijeções de um conjunto de 5 nele mesmo?

> [!resposta] Ver a resolução
>
> De 5 para 5, sem repetir e sem sobrar. O primeiro tem 5 escolhas, o segundo 4, até 1:
>
> $$
> 5 \cdot 4 \cdot 3 \cdot 2 \cdot 1 = 120
> $$
>
> São os jeitos de embaralhar 5 coisas.

**9.** Prove que $f(x) = 5x - 2$ é injetora nos reais.

> [!resposta] Ver a resolução
>
> Suponha duas entradas com a mesma saída:
>
> $$
> 5a - 2 = 5b - 2
> $$
>
> Some 2 dos dois lados: $5a = 5b$. Divida por 5: $a = b$.
>
> Saídas iguais só vêm de entradas iguais: é injetora. $\blacksquare$

**10.** No hotel de Hilbert lotado chegam 100 pessoas. O que fazer?

> [!resposta] Ver a resolução
>
> Avise no alto-falante: quem está no quarto $n$ vá para o quarto $n + 100$.
>
> Todos têm para onde ir, porque os quartos não acabam, e dois hóspedes não caem no mesmo.
>
> Ficam livres os quartos de 1 a **100**.

## Difícil

**11.** Quantas funções **sobrejetoras** há de 4 elementos em 2?

> [!resposta] Ver a resolução
>
> De 4 para 2, há $2^4 = 16$ funções.
>
> Não é sobrejetora quem deixa um destino vazio: todos para o primeiro, ou todos para o segundo. São 2.
>
> $$
> 16 - 2 = 14
> $$

**12.** E de 4 elementos em 3?

> [!resposta] Ver a resolução
>
> **Todas:** $3^4 = 81$.
>
> **Tire as que perdem um destino.** Escolha qual fica vazio, 3 jeitos; os 4 elementos vão para os outros 2: $3 \cdot 2^4 = 48$.
>
> **Devolva.** As que mandam tudo para um destino só perdem **dois**, e foram tiradas duas vezes. São 3.
>
> $$
> 81 - 48 + 3 = 36
> $$
>
> **Por outro caminho:** uma dupla vai junto. Escolha a dupla, $\binom{4}{2} = 6$, e distribua os 3 blocos, $3! = 6$: $36$.

**13.** Ache uma bijeção de $\mathbb{N} = \{0, 1, 2, \dots\}$ em $\mathbb{Z}$.

> [!resposta] Ver a resolução
>
> Ponha os inteiros em uma fila que alterna os lados:
>
> $$
> 0, -1, 1, -2, 2, -3, 3, \ldots
> $$
>
> Na posição 0 está o 0; na 1, o $-1$; na 2, o 1.
>
> **$n$ par** vai para $\frac{n}{2}$: $4 \mapsto 2$. **$n$ ímpar** vai para $-\frac{n + 1}{2}$: $3 \mapsto -2$.
>
> Os pares cobrem $0, 1, 2, \ldots$ e os ímpares, $-1, -2, \ldots$ Ninguém falta nem se repete: é bijeção.
>
> Contar primeiro todos os positivos não serviria: nunca chegaria a vez dos negativos.

**14.** Prove que, se $g \circ f$ é injetora, então $f$ é injetora.

> [!resposta] Ver a resolução
>
> Quer-se: $f(a) = f(b)$ obriga $a = b$.
>
> **Suponha $f(a) = f(b)$.** Aplique $g$ dos dois lados. A mesma entrada dá a mesma saída:
>
> $$
> g(f(a)) = g(f(b))
> $$
>
> Essa é a $g \circ f$ em $a$ e em $b$. Ela é injetora, e então $a = b$. $\blacksquare$
>
> Em palavras: se $f$ já juntou dois, $g$ não tem como separá-los.

**15.** Ache uma bijeção do intervalo $(0, 1)$ em toda a reta.

> [!resposta] Ver a resolução
>
> A tangente leva o pedaço de $-\frac{\pi}{2}$ a $\frac{\pi}{2}$ em toda a reta. Estique $(0, 1)$ até esse pedaço.
>
> **Ajuste:** multiplicar por $\pi$ dá de $0$ a $\pi$. Tirar $\frac{\pi}{2}$ dá de $-\frac{\pi}{2}$ a $\frac{\pi}{2}$.
>
> $$
> f(x) = \tan\left(\pi x - \frac{\pi}{2}\right)
> $$
>
> Ela só sobe: cada saída vem de um $x$. Perto de 0 vai a $-\infty$; perto de 1, a $\infty$; e não tem saltos: passa por todos os valores.
>
> Confira: $f\left(\frac{1}{2}\right) = \tan 0 = 0$.
>
> Um pedacinho tem tantos pontos quanto a reta inteira.

## Muito difícil

**16.** Quantas partes de $\{1, \dots, 9\}$ têm soma dos elementos **maior** que 22?

> [!resposta] Ver a resolução
>
> A soma de todos é $\frac{9 \cdot 10}{2} = 45$.
>
> **Case cada parte com o seu complemento**, o que ficou de fora. As somas dos dois dão 45.
>
> Se as duas fossem até 22, somariam no máximo 44. Se as duas passassem de 22, somariam pelo menos 46. Então **exatamente uma** do par passa de 22.
>
> Há $2^9 = 512$ partes, e metade passa:
>
> $$
> \frac{512}{2} = 256
> $$
>
> Exemplo: $\{9, 8, 7\}$ soma 24, e o resto, 21.

**17.** Prove que as palavras finitas de um alfabeto de 26 letras são enumeráveis.

> [!resposta] Ver a resolução
>
> Faça a fila por **tamanho**. Primeiro as de 1 letra, depois as de 2, e assim por diante. Dentro de cada tamanho, ordem alfabética.
>
> **Por que toda palavra tem a sua vez:** de tamanho $k$ há $26^k$, um número finito. Antes de uma palavra de 5 letras há no máximo:
>
> $$
> 26 + 26^2 + 26^3 + 26^4 + 26^5
> $$
>
> É muito, mas é finito. A vez dela chega. $\blacksquare$
>
> **Ordem de dicionário não serve:** a, aa, aaa, aaaa… Infinitas antes do “b”, e a vez dele nunca chega.

**18.** Prove que as sequências **infinitas** de 0 e 1 não são enumeráveis.

> [!resposta] Ver a resolução
>
> **Suponha** que alguém conseguiu listar todas: $s_1, s_2, s_3, \ldots$
>
> **Construa uma que falta.** Chame de $t$. O 1º termo de $t$ é o contrário do 1º termo de $s_1$. O 2º, o contrário do 2º de $s_2$. O $n$-ésimo, o contrário do $n$-ésimo de $s_n$.
>
> Exemplo: $s_1 = 0\,1\,1\ldots$, $s_2 = 1\,1\,0\ldots$, $s_3 = 0\,0\,0\ldots$ Os da diagonal são $0, 1, 0$, e $t = 1\,0\,1\ldots$
>
> **$t$ está na lista?** Não é $s_1$: difere no 1º termo. Não é $s_2$: difere no 2º. Não é nenhuma $s_n$: difere no $n$-ésimo.
>
> A lista não tinha todas. Como valia para qualquer lista, nenhuma serve. $\blacksquare$
>
> Acrescentar $t$ não resolve: a mesma receita fabrica outra.

**19.** O conjunto das partes **finitas** de $\mathbb{N}$ é enumerável? E o de todas as partes?

> [!resposta] Ver a resolução
>
> **As finitas, sim.** Dê um número a cada uma, somando potências de 2:
>
> $$
> \{0, 2, 3\} \mapsto 2^0 + 2^2 + 2^3 = 13
> $$
>
> É o número em binário, $1101$, com 1 nas posições dos elementos. Todo natural tem uma escrita binária só: cada parte finita tem o seu número, sem repetir.
>
> **Todas, não.** Uma parte qualquer de $\mathbb{N}$ responde a infinitas perguntas: o 0 está? o 1 está? o 2 está? É uma sequência infinita de 0 e 1.
>
> Pelo exercício anterior, essas não cabem em uma fila.
>
> A soma de potências falha aí porque seria infinita.

**20.** Chegam ao hotel lotado **infinitos ônibus**, cada um com infinitos passageiros. Aloje todos.

> [!resposta] Ver a resolução
>
> Cada hóspede precisa de um quarto seu, sem colisões. Use os **primos**, porque potências de primos diferentes nunca são iguais.
>
> **Quem já está:** o do quarto $n$ vai para $2^n$.
>
> **Ônibus 1:** o passageiro $n$ vai para $3^n$. **Ônibus 2:** para $5^n$. **Ônibus 3:** para $7^n$. O ônibus $k$ usa o $k$-ésimo primo ímpar.
>
> Há infinitos primos, e sempre há um para cada ônibus.
>
> **Sem colisão:** um número como $3^4 = 81$ só tem o fator 3, e diz o ônibus (1) e o passageiro (4).
>
> $$
> 2^n,\ 3^n,\ 5^n,\ 7^n,\ \ldots
> $$
>
> E ainda sobram quartos: o 6, o 10, o 12 e todos os que têm dois primos.

## Errou algum? Volte aqui

- **1, 2, 3, 6, 7, 8, 9, 11, 12 e 14:** [Injetora, sobrejetora e bijetora](/conceitos/injetora-sobrejetora-e-bijetora)
- **4, 10, 13, 17, 19 e 20:** [Infinitos que dá para listar](/conceitos/conjuntos-enumeraveis)
- **5, 15 e 16:** [Contar com pares perfeitos](/conceitos/contar-com-bijecoes)
- **18:** [A diagonal de Cantor](/conceitos/diagonal-de-cantor)
