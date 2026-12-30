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

## Senhas de tamanhos diferentes

**Um PIN pode ter 4, 5 ou 6 números. Quantos são?**

$$
10^4 + 10^5 + 10^6 = 1\,110\,000
$$

Um PIN não tem 4 e 5 números ao mesmo tempo: os casos não se misturam.

> [!atencao] A soma que conta dobrado
>
> “Quantas cartas de um baralho são reis **ou** de copas?” Não é $4 + 13 = 17$. O rei de copas entrou nas duas contas. A resposta é $17 - 1 = 16$. Quando os casos têm algo em comum, use [inclusão e exclusão](/conceitos/inclusao-e-exclusao).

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
> $7 + 5 = 12$.

**2.** E de quantos jeitos levar um de cada tipo?

> [!resposta] Ver a resposta
>
> $7 \cdot 5 = 35$.

**3.** Quantas palavras de 1, 2 ou 3 letras dá para montar só com A e B?

> [!resposta] Ver a resposta
>
> $2 + 4 + 8 = 14$.
