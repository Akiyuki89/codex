## Definição

> [!definicao]
>
> Um **ADR** é um texto curto que registra **uma decisão de arquitetura**, o **contexto** e as **consequências**. Ele costuma ficar junto do código.

## Como funciona

- **Título e status:** proposta, aceita ou substituída.
- **Contexto:** qual problema existia.
- **Decisão:** o que foi escolhido.
- **Consequências:** o que melhora e o que piora.

Um ADR aceito não é reescrito. Se a decisão mudar, cria-se outro, que substitui o anterior.

## Exemplo

Um registro completo pode ser pequeno:

```text
ADR 012: Usar PostgreSQL no serviço de pedidos
Status: aceita

Contexto: os pedidos exigem transações e relatórios.
Decisão: usar PostgreSQL, que o time já conhece.
Consequências: ganhamos consistência. Se o volume
crescer muito, vamos precisar dividir os dados.
```

## Quando usar

> [!sim] Use quando
>
> A decisão é importante e alguém vai perguntar “por que fizeram assim?”.

> [!nao] Erro comum
>
> Registrar escolhas triviais. Muitos registros sem importância escondem os que importam.
