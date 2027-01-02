> [!definicao]
>
> Se uma escolha pode ser feita de $a$ jeitos **ou** de outros $b$ jeitos, sem nenhum jeito em comum, o total é $a + b$. Se é feita em etapas, uma **e** outra, o total é $a \cdot b$.

> [!analogia] O almoço de domingo
>
> “Vou comer pizza **ou** massa”: são 6 pizzas e 4 massas, e você escolhe **um** prato, então $6 + 4 = 10$ opções. “Vou comer massa **e** sobremesa”: 4 massas, cada uma com 3 sobremesas, $4 \times 3 = 12$. Você faz as duas coisas ou só uma delas? Essa é a pergunta inteira.

```figura
titulo: Somar é escolher um caminho, multiplicar é andar em trechos
plano: 0 8 0 6.2
altura: 270
eixos: nenhum
passo: OU: de A a B por cima (2 estradas) ou por baixo (3 estradas). Total 2 + 3 = 5.
curva verde: 3+2.2*sen(pi*(x-1)/6) 1 7
curva verde: 3+1.3*sen(pi*(x-1)/6) 1 7
curva lilas: 3-0.6*sen(pi*(x-1)/6) 1 7
curva lilas: 3-1.5*sen(pi*(x-1)/6) 1 7
curva lilas: 3-2.4*sen(pi*(x-1)/6) 1 7
ponto ambar: 1 3 | A @ 0.5 3
ponto ambar: 7 3 | B @ 7.5 3
passo: E: 2 estradas até o meio, e depois 3. Total 2 × 3 = 6.
curva verde: 3+1*sen(pi*(x-1)/3) 1 4
curva verde: 3-1*sen(pi*(x-1)/3) 1 4
curva lilas: 3+1.5*sen(pi*(x-4)/3) 4 7
curva lilas: 3 4 7
curva lilas: 3-1.5*sen(pi*(x-4)/3) 4 7
ponto ambar: 1 3 | A @ 0.5 3
ponto neutro: 4 3
ponto ambar: 7 3 | B @ 7.5 3
```

## Separar em casos

**Com camisa social (2 delas) você só usa calça social (3). Com camiseta (5), usa qualquer das 4 calças jeans. Quantos looks?**

### 1. Caso social

$2 \cdot 3 = 6$

### 2. Caso camiseta

$5 \cdot 4 = 20$

### 3. Um caso ou outro

$6 + 20 = 26$

Dentro de cada caso, multiplique. Entre os casos, some.

```conta
Por que não dá para multiplicar tudo de uma vez
(2 + 5) \cdot (3 + 4) = 49 | misturar as 7 blusas com as 7 calças conta looks proibidos
2 \cdot 4 = 8 | camisa social com jeans: não pode
5 \cdot 3 = 15 | camiseta com calça social: não pode
49 - 8 - 15 = 26 | tirando os proibidos, volta o resultado dos dois casos
```

## Senhas de tamanhos diferentes

**Um PIN pode ter 4, 5 ou 6 números. Quantos são?**

$$
10^4 + 10^5 + 10^6 = 1\,110\,000
$$

```conta
Cada tamanho é um caso
10 \cdot 10 \cdot 10 \cdot 10 = 10\,000 | 4 casas, com 10 opções em cada uma
10\,000 \cdot 10 = 100\,000 | 5 casas: uma casa a mais, dez vezes mais senhas
100\,000 \cdot 10 = 1\,000\,000 | 6 casas: mais dez vezes
10\,000 + 100\,000 + 1\,000\,000 = 1\,110\,000 | um tamanho **ou** outro: some
```

Um PIN não tem 4 e 5 números ao mesmo tempo: os casos não se misturam.

> [!atencao] A soma que conta dobrado
>
> “Quantas cartas de um baralho são reis **ou** de copas?” Não é $4 + 13 = 17$. O rei de copas entrou nas duas contas. A resposta é $17 - 1 = 16$. Quando os casos têm algo em comum, use [inclusão e exclusão](/conceitos/inclusao-e-exclusao).

```conta
Conferir os 16 sem contar dobrado
13 | todas as cartas de copas, com o rei de copas dentro
4 - 1 = 3 | os reis que ainda não entraram: ouros, paus e espadas
13 + 3 = 16 | agora os dois grupos não têm carta em comum
```

## Como não se perder

| A frase diz | Faça |
| --- | --- |
| e, depois, para cada | $\times$ |
| ou, em outro caso | $+$ |
| pelo menos um | [pelo contrário](/conceitos/contar-pelo-contrario) |

> [!sim] Teste rápido
>
> Depois da primeira escolha, a tarefa **acabou**? Então some. Ainda **falta** fazer algo? Então multiplique.

## Treine

**1.** Uma estante tem 7 romances e 5 livros de história. De quantos jeitos levar **um** livro?

> [!resposta] Ver a resposta
>
> Você leva um romance **ou** um de história. Depois de escolher, a tarefa acabou: some.
>
> $$
> 7 + 5 = 12
> $$

**2.** E de quantos jeitos levar um de cada tipo?

> [!resposta] Ver a resposta
>
> Agora são duas etapas: um romance **e** um de história. Para cada romance há 5 livros de história.
>
> $$
> 7 \cdot 5 = 35
> $$

**3.** Quantas palavras de 1, 2 ou 3 letras dá para montar só com A e B?

> [!resposta] Ver a resposta
>
> Cada letra tem 2 opções.
>
> 1 letra: $2$.
>
> 2 letras: $2 \cdot 2 = 4$.
>
> 3 letras: $2 \cdot 2 \cdot 2 = 8$.
>
> Os tamanhos são casos separados, então some: $2 + 4 + 8$ = **14**.
