> [!definicao]
>
> Esta é a rotina de **uma tarefa**, do começo ao fim. Depois de algumas vezes, vira automático.

## 1. Começar

```bash
git switch main
git pull --ff-only
git switch -c feature/criar-usuarios
```

## 2. Trabalhar

```bash
git status
git diff
git add -p
git diff --staged
git commit -m "feat(users): adiciona criação de usuário"
```

Repita em passos pequenos. Envie todo dia, mesmo sem terminar: o push também é a sua cópia de segurança.

## 3. Atualizar com a main

```bash
git fetch origin
git rebase origin/main
```

Se outra pessoa também usa o branch, troque o rebase por `git merge origin/main`.

## 4. Publicar

```bash
git push -u origin feature/criar-usuarios
gh pr create
```

Já tinha enviado e fez rebase? Use `git push --force-with-lease`.

## 5. Depois do merge

```bash
git switch main
git pull --ff-only
git fetch --prune
git branch -d feature/criar-usuarios
```

> [!atencao] O `-d` reclamou depois de um squash?
>
> É normal: a `main` recebeu um commit novo, e o Git não reconhece os seus. Confirme que o PR entrou e use `-D`.

## O que separa os cuidadosos

- Um assunto por branch e uma ideia por commit.
- Ler o próprio diff antes de pedir que alguém leia.
- Nunca force push em branch dos outros.
- Nada de senha, build ou `node_modules` no repositório.
- Na dúvida, `git status`. Em pânico, `git reflog`.
