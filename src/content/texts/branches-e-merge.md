> [!definicao]
>
> O **merge** junta o trabalho de outro branch ao branch em que você está.

```bash
git switch main
git merge feature/login     # traz o login para a main
```

O resultado depende de uma pergunta: a `main` andou desde que o branch foi criado?

```animacao
fast-forward-e-merge-commit
```

## Os três resultados

### Fast-forward

A `main` não andou. O Git só avança o ponteiro até o último commit do branch. Nenhum commit novo.

### Commit de merge

Os dois andaram. O Git combina as mudanças em um commit novo, com **dois pais**, que registra a junção.

### Squash

Todos os commits do branch viram **um só** na `main`. O histórico fica simples, mas os passos intermediários se perdem nela.

---

```bash
git merge --no-ff feature/login     # cria o commit de merge sempre
git merge --ff-only feature/login   # só aceita avançar o ponteiro
git merge --squash feature/login    # junta tudo em um
git commit -m "feat: adiciona login"
```

O `--squash` só prepara as mudanças. O `commit` da última linha é que grava.

## Deu ruim? Volte

```bash
git merge --abort
```

Vale enquanto o merge está parado por causa de um [conflito](/conceitos/conflitos-de-merge). Tudo volta a ser como era antes dele.

## O conflito que o Git não vê

Um branch renomeia `preco` para `valor`. O outro cria uma tela nova que usa `preco`. São linhas diferentes, então o merge passa limpo, e o sistema quebra.

> [!sim] Depois do merge, rode os testes
>
> O Git junta **texto**. Quem confere se o resultado funciona são os testes e o build.
