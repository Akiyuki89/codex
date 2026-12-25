> [!definicao]
>
> **Fetch** baixa. **Pull** baixa e já integra. **Push** envia.

```ramos
Seu repositório
fetch: baixa e guarda em origin/main, sem mexer nos seus arquivos
pull: faz o fetch e junta com o seu branch
push: envia os seus commits
```

## Fetch: olhar antes de pular

```bash
git fetch origin
git log --oneline HEAD..origin/main    # o que chegou
git diff HEAD...origin/main            # como mudou
```

O fetch é **seguro**: ele nunca altera a sua pasta nem o seu branch.

## Pull: fetch e integração

```bash
git pull --ff-only    # só avança; recusa se houver divergência
git pull --rebase     # reaplica os seus commits por cima
git pull --no-rebase  # junta com merge
```

Na `main`, em que você não faz commits direto, o `--ff-only` é o ideal. Se ele recusar, é sinal de que há algo estranho para olhar.

## Push: enviar

```bash
git push -u origin feature/login    # a primeira vez
git push                            # as próximas
git push origin --delete feature/login   # apaga o branch no servidor
```

Só vão os **commits**. Mudança sem commit e stash ficam no seu computador.

## Faxina

Os branches apagados no GitHub continuam aparecendo para você como `origin/nome-antigo`:

```bash
git fetch --prune
git config --global fetch.prune true    # sempre
```

> [!nao] `git pull` sem saber o que ele vai fazer
>
> Dependendo da configuração, ele faz merge ou rebase. Combine com a equipe e [configure](/conceitos/rebase-ou-merge).
