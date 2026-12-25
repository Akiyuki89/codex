> [!definicao]
>
> O `git status` diz **quais** arquivos mudaram. O `git diff` mostra **o que** mudou dentro deles.

## Qual diff eu quero?

| Pergunta | Comando |
| --- | --- |
| O que mudei e ainda não preparei? | `git diff` |
| O que vai entrar no próximo commit? | `git diff --staged` |
| O que mudei desde o último commit? | `git diff HEAD` |
| O que mudou entre dois commits? | `git diff a1b2c3d e4f5a6b` |

> [!nao] “O diff está vazio, então não mudei nada”
>
> Se você já rodou `git add`, o `git diff` fica vazio mesmo. As mudanças estão no `git diff --staged`.

## Comparar branches: dois ou três pontos?

```bash
git diff main..feature/login     # a ponta de um contra a ponta do outro
git diff main...feature/login    # só o que a feature acrescentou
```

### Dois pontos

Compara as versões atuais. Se a `main` avançou depois que você criou o branch, as novidades dela aparecem como se você as tivesse apagado.

### Três pontos

Compara a feature com o ponto em que ela saiu da `main`. É o que o GitHub mostra em um pull request.

---

Para saber “o que eu fiz neste branch”, use três pontos.

## Reduzir o ruído

```bash
git diff --stat                 # resumo por arquivo
git diff --name-only main...    # só os nomes
git diff --word-diff            # palavra por palavra, bom para textos
git diff -w                     # ignora espaços
git diff -- src/pagamento.ts    # um arquivo só
```
