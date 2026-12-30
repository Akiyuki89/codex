> [!definicao]
>
> Os testes não competem: cada um tem a sua **especialidade**. Este tópico ensina a reconhecer, pela **cara** do termo geral, qual chamar.

> [!analogia] A triagem do hospital
>
> A enfermeira não pede todos os exames. Olha o paciente: tosse vai para um lado, osso quebrado para outro. A primeira pergunta é igual para todos: “está respirando?”. Aqui, ela é “os termos vão a zero?”. Se não vão, o caso terminou ali.

```figura
titulo: A triagem, em ordem
plano: 0 10 0 12.4
altura: 380
eixos: nenhum
passo: 1. Os termos vão a zero? Se não, diverge.
retangulo erro: 0.5 10.4 9 1.6 | divergência
passo: 2. É geométrica ou série p?
retangulo neutro: 0.5 10.4 9 1.6 | divergência
retangulo verde: 0.5 8.3 9 1.6 | resposta na hora
passo: 3. Tem fatorial ou expoente n?
retangulo neutro: 0.5 10.4 9 1.6 | divergência
retangulo neutro: 0.5 8.3 9 1.6 | resposta na hora
retangulo verde: 0.5 6.2 9 1.6 | razão ou raiz
passo: 4. Só polinômios e raízes?
retangulo neutro: 0.5 10.4 9 1.6 | divergência
retangulo neutro: 0.5 8.3 9 1.6 | resposta na hora
retangulo neutro: 0.5 6.2 9 1.6 | razão ou raiz
retangulo verde: 0.5 4.1 9 1.6 | comparação
passo: 5. Os sinais trocam?
retangulo neutro: 0.5 10.4 9 1.6 | divergência
retangulo neutro: 0.5 8.3 9 1.6 | resposta na hora
retangulo neutro: 0.5 6.2 9 1.6 | razão ou raiz
retangulo neutro: 0.5 4.1 9 1.6 | comparação
retangulo verde: 0.5 2 9 1.6 | módulo e Leibniz
passo: 6. Sobrou? Se dá para integrar, integre.
retangulo neutro: 0.5 10.4 9 1.6 | divergência
retangulo neutro: 0.5 8.3 9 1.6 | resposta na hora
retangulo neutro: 0.5 6.2 9 1.6 | razão ou raiz
retangulo neutro: 0.5 4.1 9 1.6 | comparação
retangulo neutro: 0.5 2 9 1.6 | módulo e Leibniz
retangulo ambar: 0.5 0.1 9 1.5 | integral
```

## Todos os testes em uma tabela

| Teste | Converge se | Diverge se |
| --- | --- | --- |
| [divergência](/conceitos/propriedades-das-series) | – | $a_n \not\to 0$ |
| [geométrica](/conceitos/serie-geometrica) | $\lvert r \rvert < 1$ | $\lvert r \rvert \ge 1$ |
| [série p](/conceitos/serie-harmonica-e-series-p) | $p > 1$ | $p \le 1$ |
| [integral](/conceitos/teste-da-integral) | $\int$ finita | $\int$ infinita |
| [comparação](/conceitos/teste-da-comparacao) | menor que convergente | maior que divergente |
| [Leibniz](/conceitos/teste-de-leibniz) | desce até 0 | – |
| [razão, raiz](/conceitos/teste-da-razao-e-da-raiz) | $L < 1$ | $L > 1$ |

Repare nos traços: a divergência nunca prova que converge, e Leibniz nunca prova que diverge.

## Doze séries

Tape as duas últimas colunas e tente.

| Série | Teste | |
| --- | --- | --- |
| $\sum \frac{n + 1}{2n}$ | divergência | diverge |
| $\sum \frac{3}{4^n}$ | geométrica | converge |
| $\sum \frac{1}{n^{0,9}}$ | série p | diverge |
| $\sum \frac{2^n}{n!}$ | razão | converge |
| $\sum \frac{n}{n^3 + 1}$ | comparação | converge |
| $\sum \frac{(-1)^n}{\sqrt{n}}$ | Leibniz | converge |
| $\sum \left(\frac{n}{2n + 1}\right)^n$ | raiz | converge |
| $\sum \frac{\ln n}{n}$ | comparação | diverge |
| $\sum \frac{1}{n(\ln n)^2}$ | integral | converge |
| $\sum \frac{\cos n}{n^2}$ | módulo | converge |
| $\sum \frac{n!}{n^n}$ | razão | converge |
| $\sum \frac{1}{\sqrt{n^2 + 1}}$ | comparação | diverge |

## Como pensar em uma delas

**$\sum \frac{(-1)^n n^2}{3^n}$.**

### 1. Vai a zero?

Sim: a exponencial vence

### 2. O que chama atenção?

$3^n$: razão

### 3. Calcule

$\left\lvert \frac{(n + 1)^2}{3n^2} \right\rvert \to \frac{1}{3}$

### 4. Conclua

Converge **absolutamente**. Leibniz nem foi preciso

> [!sim] Módulo primeiro
>
> Em série com sinais, tente o módulo antes de Leibniz. Se der certo, você ganha a convergência **absoluta**, que é mais forte.

## Erros de estratégia

> [!nao] Usar razão em polinômios
>
> Dá sempre 1. É tempo perdido.

> [!nao] Concluir algo com L = 1
>
> Não é “converge por pouco”. É “não sei”. Troque de teste.

> [!nao] Leibniz falhou, então diverge
>
> Leibniz só garante convergência. Se os termos vão a zero, mas não descem sempre, tente outro caminho.

> [!atencao] Dois testes podem servir
>
> $\sum \frac{1}{n^2 + n}$ sai por comparação, por integral ou por telescópica. As três concordam. Use a mais curta.

## Indo mais fundo: não há um teste definitivo

Seria bom ter **um** teste que decidisse tudo. Não existe, e dá para provar. Para qualquer série convergente de termos positivos, existe outra, convergente, que vai a zero **mais devagar**. Para qualquer divergente, existe outra divergente ainda **mais lenta**:

$$
\sum \frac{1}{n} \qquad \sum \frac{1}{n\ln n} \qquad \sum \frac{1}{n\ln n\ln(\ln n)} \qquad \ldots
$$

Todas divergem, cada uma mais devagar que a anterior, para sempre. Não há uma “última” divergente nem uma “primeira” convergente. Então nenhuma régua fixa separa os dois lados. Todo teste baseado em comparar com uma família vai, em algum lugar, responder “não sei”.

## Treine

Só o teste e a conclusão.

**1.** $\sum \frac{n^{10}}{2^n}$

> [!resposta] Ver a resposta
>
> Razão, $L = \frac{1}{2}$: converge.

**2.** $\sum \frac{2n^2}{5n^2 + 1}$

> [!resposta] Ver a resposta
>
> Divergência: os termos vão a $\frac{2}{5}$.

**3.** $\sum \frac{(-1)^n}{\ln(n + 1)}$

> [!resposta] Ver a resposta
>
> Leibniz: converge, condicionalmente.
