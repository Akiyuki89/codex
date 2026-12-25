> [!definicao]
>
> Você rodou `rm -rf .git` e perdeu o histórico local. Se o projeto está no GitHub, dá para **religar** sem perder o que mudou nos arquivos.

O que se perde são os commits que nunca foram enviados, os stashes e os branches que só existiam aí.

## Religar mantendo os seus arquivos

```bash
git init -b main
git remote add origin git@github.com:empresa/loja.git
git fetch origin
git reset origin/main
git branch -u origin/main
```

O `git reset` sem `--hard` é o segredo: ele aponta o branch para o histórico do servidor e **não toca nos arquivos**. Confira:

```bash
git status
git diff
```

Só aparece o que você tinha mudado. Faça o commit e o push normalmente.

> [!sim] Ainda mais simples
>
> Clone em outra pasta e copie os seus arquivos alterados por cima. Mesmo resultado, com menos chance de erro.

## O remoto está vazio

Se nada foi enviado antes, não há o que recuperar. Comece de novo:

```bash
git add .
git commit -m "chore: reinicia o repositório"
git push -u origin main
```

> [!nao] Commit novo e `push --force` em um remoto com histórico
>
> O histórico inteiro da equipe é trocado por um único commit seu. Se o push foi recusado, volte ao primeiro caminho.

## “refusing to merge unrelated histories”

O Git viu dois históricos **sem nenhum commit em comum**. É o que acontece quando você já fez um primeiro commit novo. Prefira o `git reset origin/main` acima. Só una os dois se eles forem mesmo projetos diferentes:

```bash
git pull --no-rebase --allow-unrelated-histories origin main
```
