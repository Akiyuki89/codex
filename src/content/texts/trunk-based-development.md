## Definição

> [!definicao]
>
> No **Trunk-Based Development**, todos integram **mudanças pequenas no ramo principal**, pelo menos uma vez por dia. Outros ramos podem existir, mas duram pouco.

## Como funciona

| Ramos longos | Ramo principal |
| --- | --- |
| Semanas separados | Horas ou um dia |
| Conflitos grandes no fim | Conflitos pequenos e raros |
| Surpresas na integração | Problemas aparecem cedo |

Para funcionar, precisa de **testes automáticos** e de um jeito de esconder o que não está pronto, como as [feature flags](/conceitos/feature-flags).

## Exemplo

Duas pessoas mudam o mesmo arquivo. Com ramos de três semanas, passam um dia resolvendo conflitos. Integrando todo dia, a diferença é de poucas linhas.

## Quando usar

> [!sim] Use quando
>
> Juntar o código do time é demorado e arriscado.

> [!nao] Erro comum
>
> Integrar sem testes automáticos. O ramo principal quebra e todos param.
