> [!definicao]
>
> O **cherry-pick** escolhe a cereja do bolo: copia a mudança de **um commit** para o branch atual, sem trazer o resto.

## O caso típico

A versão 1.4 está em produção, em um branch próprio, com um bug. A correção já foi feita na `main`, junto com dez novidades que ainda não podem sair.

```bash
git switch release/1.4
git cherry-pick -x a1b2c3d
```

O commit criado tem o **mesmo conteúdo** e **outro hash**. O `-x` anota a origem na mensagem:

```text
fix: corrige o cálculo do frete

(cherry picked from commit a1b2c3d...)
```

## Vários e com conflito

```bash
git cherry-pick a1b2c3d e4f5a6b    # dois commits
git cherry-pick a1b2c3d^..e4f5a6b  # do primeiro ao último, em sequência

git cherry-pick --continue         # depois de resolver um conflito
git cherry-pick --abort            # desiste e volta
```

## Quando usar

> [!sim] Bom uso
>
> Levar uma correção a uma versão antiga, ou resgatar um commit feito no branch errado.

> [!nao] Mau uso
>
> Copiar dezenas de commits no lugar de um merge. A mesma mudança passa a existir duas vezes, e o Git não registra a ligação entre elas.
