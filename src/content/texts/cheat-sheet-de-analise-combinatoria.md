> [!definicao]
>
> Esta página junta tudo o que o módulo de **análise combinatória** ensinou. Use para consultar, e volte ao tópico quando algo não fizer sentido.

> [!analogia] O painel de ferramentas
>
> Na oficina, cada ferramenta tem o contorno dela desenhado na parede. Você olha o parafuso e sabe qual pegar. Aqui, a **pergunta** é o parafuso.

```figura
titulo: Qual conta usar?
plano: 0 10 0 7
altura: 300
eixos: nenhum
passo: Primeira pergunta: a ordem importa?
retangulo ambar: 3 5.4 4 1.2 | ordem importa? @ 5 6
passo: Se sim: repete? n elevado a p. Não repete? Arranjo.
retangulo neutro: 3 5.4 4 1.2 | ordem importa? @ 5 6
seta verde: 4 5.3 2.6 4.2 | sim @ 2.6 5
retangulo verde: 0.4 2.8 4.2 1.3 | repete? @ 2.5 3.5
seta verde: 1.6 2.7 1.3 1.5
seta verde: 3.4 2.7 3.7 1.5
texto verde: 1.3 1 | sim: nᵖ
texto verde: 3.7 1 | não: A
passo: Se não: repete? Estrelas e barras. Não repete? Combinação.
retangulo neutro: 3 5.4 4 1.2 | ordem importa? @ 5 6
seta neutro: 4 5.3 2.6 4.2
retangulo neutro: 0.4 2.8 4.2 1.3 | repete? @ 2.5 3.5
seta lilas: 6 5.3 7.4 4.2 | não @ 7.4 5
retangulo lilas: 5.4 2.8 4.2 1.3 | repete? @ 7.5 3.5
seta lilas: 6.6 2.7 6.3 1.5
seta lilas: 8.4 2.7 8.7 1.5
texto lilas: 6.3 1 | sim: CR
texto lilas: 8.7 1 | não: C
```

## As contas principais

| Nome | Fórmula |
| --- | --- |
| Contagem | $a \cdot b \cdot c$ |
| [Permutação](/conceitos/permutacao) | $n!$ |
| [Arranjo](/conceitos/arranjo) | $\frac{n!}{(n-p)!}$ |
| [Combinação](/conceitos/combinacao) | $\frac{n!}{p!(n-p)!}$ |
| Com repetição, em ordem | $n^p$ |
| [Com repetição, sem ordem](/conceitos/combinacao-com-repeticao) | $\binom{n+p-1}{p}$ |
| [Com letras iguais](/conceitos/permutacao-com-repeticao) | $\frac{n!}{a!\,b!}$ |
| [Em roda](/conceitos/permutacao-circular) | $(n-1)!$ |

## As propriedades

$$
\binom{n}{p} = \binom{n}{n-p}
$$

$$
\binom{n}{p} + \binom{n}{p+1} = \binom{n+1}{p+1}
$$

$$
\binom{n}{0} + \cdots + \binom{n}{n} = 2^n
$$

## Os truques

| O problema diz | Faça |
| --- | --- |
| pelo menos um | [total menos nenhum](/conceitos/contar-pelo-contrario) |
| juntos | [bloco](/conceitos/contagem-com-restricoes) |
| separados | [vãos](/conceitos/contagem-com-restricoes) |
| garantir | [pombos](/conceitos/principio-da-casa-dos-pombos): pior azar + 1 |
| um ou outro | [inclusão e exclusão](/conceitos/inclusao-e-exclusao) |
| só direita e cima | $\binom{m+n}{n}$ |
| ninguém no lugar | [desarranjo](/conceitos/desarranjos): $\approx n!/e$ |

## Números que voltam sempre

| Sequência | Nome |
| --- | --- |
| 1, 2, 6, 24, 120, 720 | fatorial |
| 1, 2, 3, 5, 8, 13 | [Fibonacci](/conceitos/contar-com-recorrencia) |
| 1, 2, 5, 14, 42 | [Catalan](/conceitos/numeros-de-catalan) |
| 1, 2, 5, 15, 52 | [Bell](/conceitos/particoes-e-numeros-de-stirling) |
| 0, 1, 2, 9, 44 | desarranjos |

> [!atencao] Os três erros campeões
>
> Contar a mesma coisa duas vezes. Usar arranjo em grupo sem cargo. Deixar o zero na frente de um número.

> [!sim] O último minuto da prova
>
> Troque os números do problema por 3 e 2, liste tudo na mão e veja se a sua conta acerta. Leva trinta segundos e pega quase todo erro.

## Treine

Diga só o nome da conta.

**1.** Escolher 5 cartas de um baralho.

> [!resposta] Ver a resposta
>
> Combinação: $\binom{52}{5} = 2\,598\,960$.

**2.** Distribuir ouro, prata e bronze entre 12 atletas.

> [!resposta] Ver a resposta
>
> Arranjo: $12 \cdot 11 \cdot 10 = 1320$.

**3.** Escolher uma dúzia de rosquinhas entre 5 sabores.

> [!resposta] Ver a resposta
>
> Combinação com repetição: $\binom{16}{4} = 1820$.
