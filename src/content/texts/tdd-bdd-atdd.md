## Definição

> [!definicao]
>
> São três práticas em que **o teste vem antes do código**. O que muda é a pergunta que cada uma faz.

## Como funciona

| Prática | Pergunta | Quem participa |
| --- | --- | --- |
| TDD | O código funciona? | Quem programa |
| BDD | O comportamento é o esperado? | Programação, testes e negócio |
| ATDD | A entrega atende ao que foi pedido? | Time e cliente, antes de começar |

O ciclo do TDD é curto:

```fluxo
Escrever um teste que falha
Escrever o mínimo para passar
Melhorar o código, com os testes passando
```

## Exemplo

Em BDD, o exemplo é escrito em uma linguagem que todos entendem:

```text
Dado que o carrinho soma R$ 200
Quando eu aplico o cupom de 10%
Então o total deve ser R$ 180
```

## Quando usar

> [!sim] Use quando
>
> As regras são importantes e mudam com frequência.

> [!nao] Erro comum
>
> Buscar 100% de cobertura como meta. O que importa é testar o que pode causar prejuízo.
