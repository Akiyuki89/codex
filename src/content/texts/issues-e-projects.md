> [!definicao]
>
> Uma **issue** é um registro de trabalho: um bug, uma ideia ou uma tarefa. A conversa sobre ela fica junto, e não perdida no chat.

## Uma boa issue de bug

```text
Título: Frete aparece zerado para CEP do Norte

O que aconteceu: o carrinho mostra R$ 0,00 para o CEP 69000-000.
O que eu esperava: R$ 34,90, como na tabela.
Como repetir:
  1. Adicione qualquer produto
  2. Informe o CEP 69000-000
Ambiente: produção, Chrome, desde a versão 2.3.0
```

Quem lê consegue **repetir** o problema sem perguntar nada.

## Ligar ao código

Escreva na descrição do pull request:

```text
Closes #42
```

Quando ele entrar no branch padrão, a issue 42 fecha sozinha. Funciona também com `Fixes` e `Resolves`. Só `#42` cria o link, sem fechar.

## Organizar

- **Labels:** etiquetas, como `bug` e `prioridade: alta`.
- **Assignees:** quem está cuidando.
- **Milestones:** o conjunto que precisa ficar pronto até uma data.
- **Sub-issues:** a tarefa grande dividida em menores, com o progresso somado.
- **Templates:** formulários em `.github/ISSUE_TEMPLATE/`, que pedem os dados certos.

## Projects

É a visão geral: as issues e os pull requests de vários repositórios em uma **tabela**, um **quadro** ou uma **linha do tempo**. Os campos, como prioridade e sprint, são seus.

```fluxo
Backlog
A fazer
Em andamento
Em revisão
Pronto
```

> [!nao] Quadro que ninguém atualiza
>
> Automatize: issue nova entra no backlog, e pull request aceito vai para “Pronto”. O Projects já traz essas regras.
