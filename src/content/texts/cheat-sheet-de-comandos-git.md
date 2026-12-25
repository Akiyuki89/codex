Uma página para deixar aberta ao lado do terminal. Procure pelo que você **quer fazer** e troque os nomes em maiúsculas pelos seus.

## Rotina de uma tarefa

```bash
git switch main && git pull --ff-only
git switch -c feature/NOME
git add -p
git commit -m "feat(ESCOPO): MENSAGEM"
git push -u origin feature/NOME
gh pr create
```

Depois do merge:

```bash
git switch main && git pull --ff-only
git fetch --prune
git branch -d feature/NOME
```

## Emergência

| Aconteceu | Faça |
| --- | --- |
| Mensagem do último commit errada | `git commit --amend` |
| Esqueci um arquivo no último commit | `git add ARQUIVO` e `git commit --amend --no-edit` |
| Preparei o arquivo errado | `git restore --staged ARQUIVO` |
| Commit cedo demais, quero refazer | `git reset --soft HEAD~1` |
| Commit ruim já está na `main` | `git revert HASH` |
| Merge que deu errado, sem terminar | `git merge --abort` |
| Rebase que deu errado, sem terminar | `git rebase --abort` |
| `reset --hard` no lugar errado | `git reflog` e `git branch resgate HASH` |
| Apaguei um branch | `git reflog` e `git branch NOME HASH` |
| Estou em detached HEAD com commits | `git switch -c NOME` |
| Push rejeitado com `fetch first` | `git pull --rebase` e `git push` |
| Enviei uma senha | **Troque a senha agora.** Depois, limpe o histórico |

Fiz o commit no branch errado, e ainda não enviei:

```bash
git branch feature/NOME        # guarda os commits em um branch novo
git reset --keep HEAD~1        # tira o último do branch atual
git switch feature/NOME
```

## Configurar

| Quero | Comando |
| --- | --- |
| Definir nome | `git config --global user.name "NOME"` |
| Definir e-mail | `git config --global user.email "EMAIL"` |
| Começar com `main` | `git config --global init.defaultBranch main` |
| Escolher o editor | `git config --global core.editor "code --wait"` |
| Ver tudo e de onde vem | `git config list --show-origin` |
| Criar um atalho | `git config --global alias.st "status -sb"` |

## Começar

| Quero | Comando |
| --- | --- |
| Criar um repositório | `git init` |
| Clonar | `git clone URL` |
| Clonar só o último commit | `git clone --depth 1 URL` |
| Clonar com submodules | `git clone --recurse-submodules URL` |

## Preparar e gravar

| Quero | Comando |
| --- | --- |
| Ver a situação | `git status -sb` |
| Preparar um arquivo | `git add ARQUIVO` |
| Preparar tudo | `git add -A` |
| Escolher trecho por trecho | `git add -p` |
| Gravar | `git commit -m "MENSAGEM"` |
| Renomear | `git mv ANTIGO NOVO` |
| Apagar | `git rm ARQUIVO` |
| Parar de versionar, sem apagar | `git rm --cached ARQUIVO` |
| Saber por que um arquivo é ignorado | `git check-ignore -v ARQUIVO` |

## Ver mudanças e histórico

| Quero | Comando |
| --- | --- |
| O que ainda não preparei | `git diff` |
| O que vai entrar no commit | `git diff --staged` |
| O que o branch mudou desde a `main` | `git diff main...HEAD` |
| Histórico em desenho | `git log --oneline --graph --all` |
| Ver um commit | `git show HASH` |
| Histórico de um arquivo | `git log --follow -p -- ARQUIVO` |
| Quem mexeu nestas linhas | `git blame -L 10,30 ARQUIVO` |
| Quando um texto entrou ou saiu | `git log -S"TEXTO" --oneline` |
| Procurar no código | `git grep -n "TEXTO"` |
| Achar o commit do bug | `git bisect start HEAD BOM` e `git bisect run TESTE` |

## Branches e merge

| Quero | Comando |
| --- | --- |
| Listar | `git branch -vv` |
| Criar e entrar | `git switch -c NOME` |
| Trocar | `git switch NOME` |
| Voltar ao anterior | `git switch -` |
| Renomear o atual | `git branch -m NOVO` |
| Apagar | `git branch -d NOME` |
| Apagar no remoto | `git push origin --delete NOME` |
| Trazer outro branch | `git merge NOME` |
| Só avançar, sem commit de merge | `git merge --ff-only NOME` |
| Saber se vai dar conflito | `git merge-tree main NOME` |

## Rebase e afins

| Quero | Comando |
| --- | --- |
| Atualizar com a `main` | `git fetch` e `git rebase origin/main` |
| Arrumar os últimos 3 commits | `git rebase -i HEAD~3` |
| Continuar depois do conflito | `git rebase --continue` |
| Pular este commit | `git rebase --skip` |
| Copiar um commit para cá | `git cherry-pick HASH` |
| Outro branch em outra pasta | `git worktree add ../PASTA NOME` |

## Desfazer

| Quero | Comando |
| --- | --- |
| Descartar mudanças de um arquivo | `git restore ARQUIVO` |
| Trazer a versão de outro commit | `git restore --source=HASH ARQUIVO` |
| Voltar um commit, manter preparado | `git reset --soft HEAD~1` |
| Voltar um commit, manter na pasta | `git reset HEAD~1` |
| Desfazer com um commit novo | `git revert HASH` |
| Ver o diário do HEAD | `git reflog` |

## Guardar para depois

| Quero | Comando |
| --- | --- |
| Guardar, com arquivos novos | `git stash push -u -m "NOTA"` |
| Listar | `git stash list` |
| Ver o conteúdo | `git stash show -p` |
| Aplicar e remover da lista | `git stash pop` |
| Aplicar e manter | `git stash apply` |

## Remotos

| Quero | Comando |
| --- | --- |
| Ver os endereços | `git remote -v` |
| Trocar o endereço | `git remote set-url origin URL` |
| Baixar novidades, sem mexer nos arquivos | `git fetch --prune` |
| Baixar e integrar | `git pull --rebase` |
| Primeiro envio | `git push -u origin NOME` |
| Forçar com segurança | `git push --force-with-lease` |
| Trazer do original para o fork | `git fetch upstream` e `git merge upstream/main` |

## Tags

| Quero | Comando |
| --- | --- |
| Criar | `git tag -a v1.0.0 -m "Versão 1.0.0"` |
| Enviar uma | `git push origin v1.0.0` |
| Listar as mais novas | `git tag --sort=-v:refname` |
| Apagar no remoto | `git push origin --delete v1.0.0` |

## GitHub no terminal

| Quero | Comando |
| --- | --- |
| Entrar na conta | `gh auth login` |
| Abrir um PR | `gh pr create --fill` |
| Testar o PR de alguém | `gh pr checkout NÚMERO` |
| Acompanhar os testes | `gh pr checks --watch` |
| Juntar e apagar o branch | `gh pr merge --squash --delete-branch` |
| Ver por que o CI falhou | `gh run view --log-failed` |
| Criar uma release | `gh release create v1.0.0 --generate-notes` |
| Abrir no navegador | `gh browse` |

## Avançado

| Quero | Comando |
| --- | --- |
| Baixar submodules | `git submodule update --init --recursive` |
| Guardar arquivos grandes com LFS | `git lfs track "*.psd"` |
| Trabalhar com parte do repositório | `git sparse-checkout set PASTA` |
| Repetir soluções de conflito | `git config --global rerere.enabled true` |
| Backup completo | `git clone --mirror URL` |
| Repositório em um arquivo | `git bundle create repo.bundle --all` |
| Exportar o último commit | `git format-patch -1` |
| Tirar um arquivo de todo o histórico | `git filter-repo --invert-paths --path ARQUIVO` |
| Aplicar um patch com o commit | `git am ARQUIVO.patch` |
| Aplicar só a mudança | `git apply ARQUIVO.patch` |
| Atualizar um subtree | `git subtree pull --prefix=PASTA URL main --squash` |
| Baixar os arquivos de uma versão | `git archive --format=zip -o versao.zip v1.0.0` |

## Manutenção e scripts

| Quero | Comando |
| --- | --- |
| Conferir a integridade | `git fsck` |
| Ver o tamanho | `git count-objects -vH` |
| Agendar a limpeza | `git maintenance start` |
| Ver um objeto por dentro | `git cat-file -p HASH` |
| Listar os arquivos versionados | `git ls-files` |
| Ver os finais de linha | `git ls-files --eol` |
| Saber a raiz do projeto | `git rev-parse --show-toplevel` |
| Saber o commit atual | `git rev-parse --short HEAD` |
| Saber a versão pela tag | `git describe --tags` |
| Saber onde o branch começou | `git merge-base main HEAD` |
| Contar os commits | `git rev-list --count HEAD` |
| Contar commits por pessoa | `git shortlog -sn HEAD` |
| Listar branches e tags | `git for-each-ref` |
| Conferir a assinatura | `git verify-commit HASH` |

## Comandos perigosos

> [!atencao] Leia duas vezes antes do Enter
>
> - `git reset --hard`: apaga as mudanças que não viraram commit.
> - `git clean -fd`: apaga arquivos novos, sem lixeira. Ensaie com `git clean -nd`.
> - `git push --force`: pode apagar commits dos colegas.
> - `git restore .`: descarta tudo o que você mudou na pasta.
> - `git stash clear`: apaga todos os stashes.
> - `git branch -D NOME`: apaga mesmo sem merge.

## O que estudar, por nível

- **Iniciante:** `status`, `add`, `commit`, `log`, `diff`, `switch`, `push` e `pull`.
- **Intermediário:** `merge`, `restore`, `reset`, `revert`, `stash`, `fetch` e `tag`.
- **Avançado:** `rebase -i`, `cherry-pick`, `reflog`, `bisect` e `worktree`.
- **Especialista:** `filter-repo`, `rerere`, `sparse-checkout`, `cat-file` e `maintenance`.
