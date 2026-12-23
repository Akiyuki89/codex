## Definição

> [!definicao]
>
> Um **Blameless Postmortem** é a análise de uma falha focada em **entender o que o sistema permitiu**, e não em **quem errou**. Sem medo de punição, as pessoas contam o que aconteceu de verdade.

## Como funciona

O documento costuma ter:

- **Resumo e impacto:** o que houve, por quanto tempo e quem foi afetado.
- **Linha do tempo:** os fatos, em ordem.
- **Causas:** as condições que levaram à falha.
- **Ações:** melhorias com responsável e prazo.

## Exemplo

Uma pessoa apagou a tabela errada. Em vez de “fulano errou”, a pergunta é: por que era possível apagar dados de produção sem confirmação? A ação é restringir o acesso e testar o backup.

## Quando usar

> [!sim] Use quando
>
> Houve uma falha importante, ou quase houve.

> [!nao] Erro comum
>
> Listar ações que ninguém executa. A mesma falha volta, e as pessoas perdem a confiança no processo.
