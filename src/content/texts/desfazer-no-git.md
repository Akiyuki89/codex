> [!definicao]
>
> Desfazer no Git sem criar uma cagada maior (o hobby favorito da humanidade) depende de uma pergunta: **o commit já foi compartilhado?**

## Qual comando usar?

| Situação | Comando |
| --- | --- |
| Errei a mensagem ou esqueci um arquivo | `git commit --amend` |
| Quero refazer o último commit | `git reset --soft HEAD~1` |
| Quero escolher de novo o que entra | `git reset HEAD~1` |
| Quero jogar tudo fora | `git reset --hard HEAD` |
| Já enviei para um branch compartilhado | `git revert HASH` |

## Corrigir o último commit

```bash
git commit --amend -m "fix: corrige o cálculo do frete"

git add esquecido.ts
git commit --amend --no-edit     # mantém a mensagem
```

O `--amend` parece uma edição, mas cria um commit **novo**, com outro hash, e abandona o antigo.

## Voltar no tempo com reset

O `reset` move o branch para um commit anterior. A diferença entre os modos é o que acontece com as mudanças:

```animacao
reset-soft-mixed-hard
```

| Modo | Commit | Preparação | Arquivos |
| --- | --- | --- | --- |
| `--soft` | Desfeito | Mantida | Mantidos |
| `--mixed` (padrão) | Desfeito | Esvaziada | Mantidos |
| `--hard` | Desfeito | Esvaziada | **Apagados** |

> [!nao] `--hard` no impulso
>
> Mudança que nunca virou commit não volta. Se você está irritado, guarde antes com `git stash`. O Git pune decisões tomadas com raiva.

O `--hard` também não apaga os arquivos que o Git nunca acompanhou. Para esses, use o [git clean](/conceitos/mover-remover-e-restaurar).

## Apaguei um commit sem querer

```bash
git reflog                       # ache a linha de antes do reset
git reset --hard 'HEAD@{1}'      # volte para ela
```

O [reflog](/conceitos/recuperar-commits-perdidos) lembra onde o branch esteve.

## A lei

> [!atencao] Reset e amend reescrevem a história. Revert escreve uma história nova
>
> Antes do push, ou em um branch só seu, reescreva à vontade. Depois do push em branch compartilhado, use [revert](/conceitos/git-revert). Isso separa quem corrige rápido de quem quebra o time inteiro e finge que foi o Wi-Fi.
