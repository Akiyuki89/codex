> [!definicao]
>
> **Princípio da casa dos pombos:** se $n + 1$ objetos vão para $n$ gavetas, alguma gaveta recebe **pelo menos dois**. Em geral, com $N$ objetos em $n$ gavetas, alguma tem pelo menos

$$
\left\lceil \frac{N}{n} \right\rceil
$$

onde $\lceil\;\rceil$ é arredondar para cima.

> [!analogia] As meias no escuro
>
> A gaveta tem meias pretas e brancas misturadas, e a luz acabou. Quantas pegar para **garantir** um par da mesma cor? Três. As duas primeiras podem ser uma de cada, no pior azar. A terceira não tem como ser de cor nova.

```figura
titulo: Sete pombos, seis casas
plano: 0 9 0 4.4
altura: 240
eixos: nenhum
passo: O melhor jeito de evitar repetição: um em cada casa.
retangulo neutro: 0.6 1 1.2 1.4
retangulo neutro: 1.9 1 1.2 1.4
retangulo neutro: 3.2 1 1.2 1.4
retangulo neutro: 4.5 1 1.2 1.4
retangulo neutro: 5.8 1 1.2 1.4
retangulo neutro: 7.1 1 1.2 1.4
disco verde: 1.2 1.6 0.3
disco verde: 2.5 1.6 0.3
disco verde: 3.8 1.6 0.3
disco verde: 5.1 1.6 0.3
disco verde: 6.4 1.6 0.3
disco verde: 7.7 1.6 0.3
disco ambar: 4.4 3.5 0.3 | 7º @ 5.2 3.5
passo: O sétimo não tem para onde ir: alguma casa fica com dois.
retangulo neutro: 0.6 1 1.2 1.4
retangulo neutro: 1.9 1 1.2 1.4
retangulo neutro: 3.2 1 1.2 1.4
retangulo erro: 4.5 1 1.2 1.4
retangulo neutro: 5.8 1 1.2 1.4
retangulo neutro: 7.1 1 1.2 1.4
disco verde: 1.2 1.6 0.3
disco verde: 2.5 1.6 0.3
disco verde: 3.8 1.6 0.3
disco verde: 4.8 1.6 0.27
disco ambar: 5.4 1.6 0.27
disco verde: 6.4 1.6 0.3
disco verde: 7.7 1.6 0.3
```

## Por que é verdade

Suponha o contrário e veja a conta quebrar.

```conta
Se nenhuma gaveta repetisse
\text{cada gaveta tem no máximo 1} | é o contrário do que queremos provar
\text{total} \le \underbrace{1 + 1 + \cdots + 1}_{n \text{ gavetas}} = n | some o máximo de cada gaveta
n + 1 \le n | mas há $n + 1$ objetos: a frase fica impossível
\text{alguma gaveta tem 2 ou mais} | o contrário não pode acontecer
```

```conta
A versão forte, com 50 pombos em 12 casas
50 \div 12 = 4,1\overline{6} | a média de pombos por casa
12 \cdot 4 = 48 | se toda casa tivesse no máximo 4, caberiam 48 pombos
48 < 50 | faltaria lugar para 2
\left\lceil \frac{50}{12} \right\rceil = 5 | logo, alguma casa tem pelo menos 5
```

## A receita: imagine o pior azar

**Uma caixa tem 10 bolas vermelhas, 8 azuis e 5 verdes. Quantas tirar, sem olhar, para garantir 3 da mesma cor?**

### 1. As gavetas

são as 3 cores

### 2. O pior azar

2 de cada cor: 6 bolas, e nada de trio

### 3. Mais uma

$6 + 1 = 7$

**E para garantir uma verde?** O azar é tirar todas as outras primeiro: $10 + 8 + 1 = 19$.

## Coisas que ele prova

**Em um grupo de 13 pessoas, duas fazem aniversário no mesmo mês.** Doze meses, 13 pessoas.

**Em São Paulo há duas pessoas com o mesmo número de fios de cabelo.** Ninguém tem mais de uns 200 mil fios, e são mais de 11 milhões de pessoas. Mais pombos que casas.

**Entre 5 pontos dentro de um quadrado de lado 2, dois estão a no máximo $\sqrt{2}$ um do outro.** Corte o quadrado em 4 quadradinhos de lado 1: dois pontos caem no mesmo.

```conta
A maior distância dentro do quadradinho
d^2 = 1^2 + 1^2 | a diagonal é a hipotenusa de catetos 1 e 1
d^2 = 2 | some
d = \sqrt{2} \approx 1,41 | dois pontos no mesmo quadradinho não passam disso
```

## Um clássico com números

**Escolha 6 números de 1 a 10. Sempre haverá dois que somam 11.**

As gavetas: $\{1,10\}, \{2,9\}, \{3,8\}, \{4,7\}, \{5,6\}$. São 5 gavetas e 6 números. Alguma gaveta foi escolhida inteira.

A parte difícil é sempre a mesma: **descobrir quais são as gavetas**.

> [!nao] Garantir não é ter chance
>
> Com 23 pessoas já há mais de 50% de [chance de aniversário repetido](/conceitos/problema-do-aniversario). Mas para **garantir**, são necessárias 367, por causa do 29 de fevereiro.

> [!sim] No computador
>
> Um resumo de arquivo (hash) tem tamanho fixo, e existem mais arquivos que resumos. Logo, **existem** dois arquivos com o mesmo hash. O bom algoritmo só torna impossível, na prática, achar esses dois.

## Treine

**1.** Quantas pessoas garantem duas que nasceram no mesmo dia da semana?

> [!resposta] Ver a resposta
>
> As gavetas são os 7 dias. No pior azar, 7 pessoas ocupam um dia cada. A próxima repete.
>
> $$
> 7 + 1 = 8
> $$

**2.** Em uma escola de 1000 alunos, pelo menos quantos nasceram em um mesmo mês?

> [!resposta] Ver a resposta
>
> $1000 \div 12 = 83,33\ldots$
>
> Se todo mês tivesse no máximo 83, seriam $12 \cdot 83 = 996$ alunos. Faltam 4.
>
> $$
> \left\lceil \frac{1000}{12} \right\rceil = 84
> $$

**3.** Um baralho de 52 cartas: quantas tirar para garantir 4 do mesmo naipe?

> [!resposta] Ver a resposta
>
> Pior azar: 3 cartas de cada um dos 4 naipes, sem nenhum quarteto.
>
> $$
> 4 \cdot 3 = 12
> $$
>
> A carta seguinte completa 4 de algum naipe: $12 + 1$ = **13**.
