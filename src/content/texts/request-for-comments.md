## Definição

> [!definicao]
>
> Um **RFC** é um documento curto que **apresenta uma proposta e pede comentários** antes de o trabalho começar.

## Como funciona

```fluxo
Escrever o problema e a proposta
Compartilhar e definir um prazo
Receber perguntas e objeções
Ajustar e decidir
```

Um bom RFC traz **contexto, proposta, alternativas, riscos e dúvidas em aberto**.

O RFC serve para **discutir**. O [ADR](/conceitos/architecture-decision-records) serve para **registrar** o que foi decidido.

## Exemplo

Uma pessoa propõe trocar o formato das mensagens entre serviços. Nos comentários, outro time avisa que um sistema antigo não lê o novo formato. O problema é resolvido antes da primeira linha de código.

## Quando usar

> [!sim] Use quando
>
> A mudança afeta outros times ou é difícil de desfazer.

> [!nao] Erro comum
>
> Deixar a discussão sem prazo e sem quem decida. O documento vira um debate sem fim.
