> [!definicao]
>
> A **álgebra linear** estuda **vetores**, **matrizes** e o que acontece quando se trabalha com **muitos números juntos**. “Linear” significa que a saída acompanha a entrada: dobrou uma, dobra a outra.

> [!analogia] Comprar um pão ou abastecer o mercado
>
> Para um pão, basta multiplicar. Para um mercado, há mil produtos, quarenta fornecedores, preços que mudam. Ninguém faz mil contas soltas: monta-se uma **planilha**, e a planilha inteira é tratada como **uma coisa só**. Álgebra linear é a arte de calcular com planilhas em vez de números.

```figura
titulo: Linear é isto: a folha inteira se move junto
plano: -5 5 -4 4
altura: igual
controle: a 0.5 1.8 1 0.1
controle: b -1 1 0 0.1
leitura: retas continuam retas, a origem não sai do lugar
eixos: nenhum
parametrica neutro: a*t+b*(-3) -3 -3 3
parametrica neutro: a*t+b*(-2) -2 -3 3
parametrica neutro: a*t+b*(-1) -1 -3 3
parametrica neutro: a*t 0 -3 3
parametrica neutro: a*t+b 1 -3 3
parametrica neutro: a*t+b*2 2 -3 3
parametrica neutro: a*t+b*3 3 -3 3
parametrica neutro: a*(-3)+b*t t -3 3
parametrica neutro: a*(-2)+b*t t -3 3
parametrica neutro: a*(-1)+b*t t -3 3
parametrica neutro: b*t t -3 3
parametrica neutro: a+b*t t -3 3
parametrica neutro: a*2+b*t t -3 3
parametrica neutro: a*3+b*t t -3 3
poligono verde: 0 0 a 0 a+b 1 b 1
seta ambar: 0 0 a 0
seta lilas: 0 0 b 1
ponto neutro: 0 0
```

## O que é ser linear

Duas regras, e só duas:

1. **Dobrou, dobra.** Uma receita para 4 pessoas, com tudo em dobro, serve 8.
2. **Juntou, soma.** O preço de duas listas de compras é a soma dos preços de cada uma.

O preço do mercado é linear. O preço com “leve 3, pague 2” **não é**: três não custam o triplo de um. A área de um quadrado também não: dobrar o lado quadruplica a área.

> [!nao] Reta não basta
>
> $y = 2x + 3$ é uma reta, mas não obedece às regras: com $x = 0$ já sai 3, e o dobro de nada devia ser nada. Em álgebra linear, **zero vai para zero**. Ela se chama *afim*.

## Por que gastar tanto tempo no caso mais simples?

Porque o difícil se resolve **fingindo** que é linear, em pedaços pequenos. O chão parece plano, embora a Terra seja redonda. Uma curva, de bem perto, parece uma reta: é a [derivada](/conceitos/o-que-e-a-derivada). A previsão do tempo, o cálculo de uma ponte e o treino de uma rede neural são problemas curvos cortados em milhões de pedacinhos lineares.

E, ao contrário de quase tudo em matemática, os problemas lineares **têm solução conhecida**. Sempre. Mesmo com um milhão de letras.

## Uma pergunta, três olhares

$$
\begin{cases} 2x + y = 5 \\ x - y = 1 \end{cases}
$$

- **Pelas linhas:** duas retas. Onde se cruzam?
- **Pelas colunas:** quanto de $(2, 1)$ e quanto de $(1, -1)$ se deve misturar para dar $(5, 1)$?
- **Pela máquina:** uma transformação levou $(x, y)$ a $(5, 1)$. De onde ele veio?

A resposta é a mesma, $(2, 1)$. Aprender álgebra linear é aprender a **trocar de olhar** conforme o que for mais fácil.

## O caminho deste módulo

| Submódulo | Pergunta que responde |
| --- | --- |
| Sistemas e matrizes | como resolver muitas equações? |
| Espaços vetoriais | quantas informações são de verdade? |
| Transformações | o que uma matriz faz com o espaço? |
| Ortogonalidade | qual é a resposta mais próxima? |
| Autovalores | que direções não mudam? |
| Decomposições | como quebrar em peças simples? |

> [!sim] Não decore, desenhe
>
> Toda ideia daqui funciona no plano, com setas que cabem no papel. Entenda lá. Depois, a mesma conta vale para mil dimensões, e ninguém precisa enxergá-las.

> [!atencao] O que é bom saber antes
>
> [Vetores](/conceitos/o-que-e-um-vetor), [produto escalar](/conceitos/produto-escalar) e [sistemas de duas equações](/conceitos/sistemas-de-equacoes). Cálculo **não** é necessário.

## Treine

**1.** “O táxi cobra 5 reais mais 3 por km.” É linear, no sentido deste módulo?

> [!resposta] Ver a resposta
>
> **Não**: com zero quilômetro já se pagam 5. É afim. Só a parte “3 por km” é linear.

**2.** Converter metros em centímetros é linear?

> [!resposta] Ver a resposta
>
> **Sim**: dobrar os metros dobra os centímetros, e zero dá zero.

**3.** E elevar ao quadrado?

> [!resposta] Ver a resposta
>
> **Não**: $(1 + 2)^2 = 9$, e $1^2 + 2^2 = 5$.
