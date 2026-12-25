> [!definicao]
>
> Um **worktree** é uma segunda pasta de trabalho ligada ao **mesmo repositório**. Cada pasta fica em um branch.

Você está com a feature aberta, o servidor rodando, e chega um hotfix. Em vez de guardar tudo no stash, abra outra pasta:

```bash
git worktree add ../loja-hotfix -b hotfix/pagamento main
cd ../loja-hotfix
```

```ramos
Um só histórico (.git)
/loja → feature/carrinho
/loja-hotfix → hotfix/pagamento
/loja-testes → main
```

O que você grava em uma aparece nas outras, porque o histórico é um só.

## Listar e remover

```bash
git worktree list
git worktree remove ../loja-hotfix
git worktree prune      # limpa o registro de pastas apagadas à mão
```

## Quando ajuda

- Corrigir algo urgente sem parar o que está fazendo.
- Rodar duas versões lado a lado para comparar.
- Revisar o branch de outra pessoa.
- Dar uma pasta para cada agente de IA, sem um atrapalhar o outro.

## O que saber antes

- **Dependências:** cada pasta precisa do próprio `npm install`.
- **Arquivos ignorados:** o `.env` não vai junto. Copie.
- **Mesmo branch:** o Git recusa abrir a `main` em duas pastas.
- **Portas:** dois servidores não usam a mesma porta.
