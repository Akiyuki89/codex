> [!definicao]
>
> O histórico responde a três perguntas: **o que** mudou, **quando e por quem**, e **por quê**.

## Ver o histórico

```bash
git log --oneline --graph --all
```

```text
*   31a4b35 Merge branch 'login'
|\
| * e8bc853 feat: valida a senha
* | efaa13f fix: corrige o rodapé
|/
* df4d36a feat: cria a página inicial
```

Cada `*` é um commit, e as linhas mostram os branches que se separaram e se juntaram. O mais recente fica em cima.

## Filtrar

| Quero ver | Comando |
| --- | --- |
| Os 10 últimos | `git log --oneline -10` |
| De uma pessoa | `git log --author="Ana"` |
| Desde uma data | `git log --since="2 weeks ago"` |
| Com um texto na mensagem | `git log --grep="login"` |
| De um arquivo | `git log --follow -- src/app.ts` |
| Os meus, que a `main` não tem | `git log main..HEAD` |

O `--follow` continua a busca mesmo se o arquivo mudou de nome.

## Abrir um commit

```bash
git show a1b2c3d              # mensagem e mudanças
git show --stat a1b2c3d       # só os arquivos alterados
git show a1b2c3d:src/app.ts   # o arquivo inteiro, como era naquele commit
```

O último é excelente para ver uma versão antiga sem mexer nos seus arquivos.

## Falar de um commit sem o hash

- **`HEAD`:** o commit em que você está.
- **`HEAD~1`:** o anterior. `HEAD~3` volta três.
- **`main`:** o último commit do branch `main`.
- **`v1.2.0`:** o commit marcado com essa tag.

> [!sim] Receita: o que entrou esta semana?
>
> ```bash
> git log --oneline --since="1 week ago"
> ```
