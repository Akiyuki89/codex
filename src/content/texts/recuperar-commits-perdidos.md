> [!definicao]
>
> Respire. No Git, o commit que “sumiu” quase sempre **continua lá**, só que sem nenhum branch apontando para ele.

O **reflog** é o diário do seu HEAD: registra cada commit, reset, rebase e troca de branch.

```animacao
reflog-resgata-o-commit
```

## Passo a passo

```bash
git reflog
```

```text
309a43f HEAD@{0}: reset: moving to HEAD~1
fffbfa8 HEAD@{1}: commit: feat: calcula o frete
309a43f HEAD@{2}: commit: feat: cria o carrinho
```

O reset está na linha 0. O commit perdido é o da linha 1, `fffbfa8`. Confira e coloque um branch nele:

```bash
git show fffbfa8
git branch resgate fffbfa8
```

Pronto, está salvo. Se quiser o branch atual de volta naquele ponto:

```bash
git reset --hard fffbfa8
```

## Situações comuns

| O que aconteceu | O que fazer |
| --- | --- |
| `reset --hard` errado | `git reset --hard 'HEAD@{1}'` |
| Rebase que deu errado | `git reset --hard ORIG_HEAD`, logo em seguida |
| Apaguei um branch | Ache no reflog o último commit dele e crie o branch de novo |
| Apaguei um stash | `git fsck --lost-found` e procure entre os commits soltos |

As aspas em `'HEAD@{1}'` evitam que alguns terminais interpretem as chaves.

## Os limites

- É **local**. O reflog não vai para o GitHub nem para outro clone.
- Tem **prazo**: por padrão, 90 dias, ou 30 para commits que nenhum branch alcança.
- Mudança que nunca foi para commit nem stash **não aparece** nele.

> [!nao] Rodar `git gc --prune=now` no desespero
>
> É justamente o comando que apaga os commits soltos. Recupere primeiro, limpe depois.
