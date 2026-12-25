> [!definicao]
>
> O `git stash` guarda as mudanças que ainda não viraram commit e deixa a pasta **limpa**, igual ao último commit.

Cenário clássico: você está no meio do caos, e alguém pede “arruma isso na main AGORA”.

```bash
git stash push -u -m "WIP: validação do DTO"
git switch main
# corrige, faz o commit, envia
git switch feature/validacao
git stash pop
```

## Os comandos

| Comando | O que faz |
| --- | --- |
| `git stash push -m "nome"` | Guarda, com um nome decente |
| `git stash list` | Lista o que está guardado |
| `git stash show -p` | Mostra o conteúdo do último |
| `git stash pop` | Aplica o último e o remove da lista |
| `git stash apply` | Aplica e mantém a cópia |
| `git stash drop` | Remove sem aplicar |

Para um item específico, use o número da lista: `git stash pop 'stash@{2}'`.

## Pop ou apply?

O `pop` remove a cópia só quando tudo se encaixa. Se der conflito, o Git avisa que ela foi mantida:

```text
The stash entry is kept in case you need it again.
```

Resolva o conflito e, no fim, remova a cópia com `git stash drop`. Use `apply` quando quiser aplicar a mesma coisa em mais de um lugar.

## Arquivos novos ficam de fora

> [!nao] “O Git perdeu o meu arquivo!”
>
> O stash simples não guarda arquivos que o Git ainda não acompanha. Eles continuam na pasta e vão junto para o outro branch. Use `-u`.

## Quando o stash não serve

- **Trabalho longo:** faça um branch com um commit “WIP”. Ele pode ir para o GitHub.
- **Duas coisas ao mesmo tempo:** use um [worktree](/conceitos/git-worktree), que abre outra pasta.
- **Stash velho que não encaixa:** `git stash branch nome` cria um branch no ponto em que ele foi feito.
