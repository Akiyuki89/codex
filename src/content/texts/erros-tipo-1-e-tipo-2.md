> [!definicao]
>
> **Erro tipo I:** rejeitar $H_0$ quando ela é verdadeira. A chance é $\alpha$. **Erro tipo II:** não rejeitar $H_0$ quando ela é falsa. A chance é $\beta$.

> [!analogia] O alarme do carro
>
> Sensível demais: dispara com gato, com vento, com caminhão. É o **tipo I**, e o vizinho não dorme. Surdo demais: o ladrão leva o carro em silêncio. É o **tipo II**. O botãozinho de sensibilidade só troca um problema pelo outro. Para melhorar os dois, é preciso um alarme **melhor**.

```figura
titulo: Mova o limite
plano: -3.6 6.6 -0.05 0.52
altura: 270
eixos: x
marcas: 1 0
controle: c 0.5 3.5 1.65 0.05
leitura: limite em {c}: alarme falso {100*(1-normal(c))}%, deixa passar {100*normal(c-3)}%
area erro: 0.3989*exp(-x^2/2) c 6.6
area ambar: 0.3989*exp(-(x-3)^2/2) -3.6 c
curva neutro: 0.3989*exp(-x^2/2)
curva verde: 0.3989*exp(-(x-3)^2/2)
segmento lilas: c 0 c 0.44
texto neutro: -0.6 0.47 | sem efeito
texto verde: 4 0.47 | com efeito
```

## A tabela

| | $H_0$ verdadeira | $H_0$ falsa |
| --- | --- | --- |
| rejeita | **tipo I** ($\alpha$) | acerto |
| não rejeita | acerto | **tipo II** ($\beta$) |

O acerto de cima, à direita, tem nome: é o [poder](/conceitos/poder-de-um-teste), $1 - \beta$.

Para não trocar: a história do **Pedro e o lobo**. Primeiro os aldeões acreditam em um lobo que não existe (tipo **I**). Depois não acreditam no lobo de verdade (tipo **II**). Nessa ordem.

## Passo a passo

**Com efeito, a estatística tem média 3. Sem efeito, 0. O desvio é 1. Limite em 1,65.**

### 1. Tipo I

$P(Z > 1{,}65) \approx 5\%$

### 2. Tipo II

$P(Z < 1{,}65 - 3) = P(Z < -1{,}35) \approx 8{,}9\%$

### 3. Suba o limite para 2,33

tipo I: 1%. Tipo II: $P(Z < -0{,}67) \approx 25\%$

```conta
De onde vem o $1,65 - 3$
X = 3 + Z | com efeito, a estatística é uma normal empurrada para o 3
P(X < 1,65) = P(3 + Z < 1,65) | tipo II: ficar abaixo do limite, mesmo com efeito
= P(Z < 1,65 - 3) = P(Z < -1,35) | passe o 3 para o outro lado
\Phi(-1,35) \approx 0,089 | na tabela: 8,9%
1 - 0,089 = 0,911 | o poder: 91%
```

## Qual é o pior?

Depende do que custa.

| Situação | Tipo I | Tipo II |
| --- | --- | --- |
| júri | condenar inocente | soltar culpado |
| exame de câncer | susto e biópsia | **doença não tratada** |
| filtro de spam | **e-mail importante no lixo** | ler um anúncio |
| freio do carro | revisão à toa | **acidente** |

Se o tipo I é o pior, baixe o $\alpha$ para 1%. Se o pior é o tipo II, aceite 10%. O 5% de sempre é só um meio-termo.

> [!atencao] Você nunca sabe qual cometeu
>
> Se rejeitou, ou acertou, ou fez um tipo I. Se não rejeitou, ou acertou, ou fez um tipo II. O $\alpha$ e o $\beta$ falam do **método** a longo prazo, e não deste caso.

> [!nao] Outros nomes
>
> Falso positivo e falso negativo, no mundo dos [exames](/conceitos/teste-positivo-e-falso-positivo). Em classificação: o tipo I estraga a precisão, e o tipo II, a cobertura.

> [!sim] Como diminuir os dois
>
> Mais dados afinam as duas curvas, e elas se separam. Medir melhor (menos ruído) faz o mesmo efeito. Mexer no limite só escolhe **quem** vai errar.

```conta
Os dois erros caem com 4 vezes mais dados
3 \cdot \sqrt{4} = 6 | o centro da curva com efeito vai de 3 para 6 erros padrão
\text{limite} = 3 | o meio do caminho
P(Z > 3) \approx 0,0013 | tipo I: 0,13%
P(Z < 3 - 6) = P(Z < -3) \approx 0,0013 | tipo II: 0,13%, também
```

## Treine

**1.** Um teste de gravidez dá positivo em um homem. Que erro?

> [!resposta] Ver a resposta
>
> $H_0$ é “não há gravidez”, e é verdadeira. O teste a rejeitou.
>
> **Tipo I**, alarme falso.

**2.** $\alpha = 5\%$, 200 testes de efeitos que não existem. Quantos alarmes falsos se esperam?

> [!resposta] Ver a resposta
>
> $$
> 200 \cdot 0{,}05 = 10
> $$

**3.** O detector de fumaça não tocou no incêndio. Que erro?

> [!resposta] Ver a resposta
>
> $H_0$ é “não há fogo”, e é falsa. O alarme não a rejeitou.
>
> **Tipo II**: deixou passar.
