> [!definicao]
>
> É onde você **edita o filme** dos seus commits: junta, renomeia, reordena e corta cenas antes da estreia.

O normal é o trabalho sair assim: `feat: login`, `ajustes`, `agora vai`, `oops`. Antes do pull request, ele pode virar um commit que faz sentido.

## Abrir a lista

```bash
git rebase -i origin/main     # os commits do seu branch
git rebase -i HEAD~4          # ou os 4 últimos
```

O editor mostra um commit por linha, do mais antigo para o mais novo:

```text
pick 3723cb9 feat: login
pick 10b49ce ajustes
pick 77ab012 feat: menu
pick 5c1de90 oops
```

Troque a palavra no início, salve e feche:

```text
reword 3723cb9 feat: login
fixup 10b49ce ajustes
pick 77ab012 feat: menu
drop 5c1de90 oops
```

## O que cada palavra faz

| Palavra | Efeito |
| --- | --- |
| `pick` | Mantém como está |
| `reword` | Mantém o conteúdo e abre a mensagem para editar |
| `edit` | Para neste commit, para você mudar o conteúdo |
| `squash` | Junta com o de cima e combina as mensagens |
| `fixup` | Junta com o de cima e descarta a mensagem |
| `drop` | Remove o commit |

Para mudar a ordem, mude as linhas de lugar.

## Dividir um commit em dois

Marque com `edit`. Quando o Git parar nele:

```bash
git reset HEAD~1          # desfaz o commit, mantém os arquivos
git add login.ts
git commit -m "feat: login"
git add menu.ts
git commit -m "feat: menu"
git rebase --continue
```

## O jeito rápido: autosquash

Achou um erro no commit `3723cb9`? Corrija, prepare e grave como remendo dele:

```bash
git commit --fixup 3723cb9
git rebase -i --autosquash origin/main
```

A lista já abre com o remendo no lugar certo, marcado como `fixup`.

## E o git history?

A partir do Git 2.54, há um comando experimental para casos simples, como `git history reword HASH` e `git history split HASH`. Ele não abre a lista nem lida com conflitos. Por ser experimental, pode mudar.

> [!atencao] Só no que é seu
>
> Tudo aqui reescreve commits. A [regra do rebase](/conceitos/rebase-ou-merge) continua valendo.
