## Definição

> [!definicao]
>
> **Chaos Engineering** é **provocar falhas de propósito, com controle**, para descobrir fraquezas antes que elas apareçam sozinhas. Ficou conhecida com a Netflix.

## Como funciona

```fluxo
Definir o que é funcionamento normal
Prever o que deve acontecer na falha
Provocar uma falha pequena
Comparar com o previsto
Corrigir e repetir
```

## Exemplo

O time desliga um dos três servidores de busca e espera que nada mude. A página inteira trava, porque o site esperava a resposta sem limite de tempo. O problema é corrigido com um tempo máximo.

## Quando usar

> [!sim] Use quando
>
> O sistema já é monitorado e precisa resistir a falhas.

> [!nao] Erro comum
>
> Começar em produção, sem botão de parada. Inicie em um ambiente de teste e com alcance pequeno.
