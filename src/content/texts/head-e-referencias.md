> [!definicao]
>
> Ninguém decora hashes. Uma **referência** (ref) é um nome que aponta para um commit. Branch, tag e `origin/main` são todos isso.

```bash
cat .git/HEAD
```

```text
ref: refs/heads/main
```

```bash
git rev-parse main
```

```text
6116636586d6cff52d4d422c2b3ade23f48c8330
```

```fluxo
HEAD
refs/heads/main
Commit 6116636
```

O HEAD aponta para o branch, e o branch, para o commit. Fazer um commit é criar o objeto e **mover o branch** para ele. Mais nada.

## Onde moram

- **`refs/heads/`:** os seus branches.
- **`refs/tags/`:** as tags.
- **`refs/remotes/`:** a última posição conhecida dos remotos.

```bash
git for-each-ref     # lista todas
```

## Navegar a partir de um commit

| Escrita | Significa |
| --- | --- |
| `HEAD~1` | O pai |
| `HEAD~3` | Três gerações atrás, pela linha principal |
| `HEAD^2` | O segundo pai, em um commit de merge |
| `main..feature` | O que a `feature` tem e a `main` não |
| `main...feature` | O que só um dos dois tem |
| `HEAD@{1}` | Onde o HEAD estava antes |
| `HEAD:src/app.ts` | O arquivo, como está no commit |

> [!atencao] Os três pontos mudam de sentido
>
> No `git log`, `A...B` mostra os commits que só um dos lados tem. No `git diff`, compara o B com o ponto em que os dois se separaram.

## Quando nada aponta para um commit

Ele fica inalcançável. Continua existindo por um tempo, no [reflog](/conceitos/recuperar-commits-perdidos), e depois é apagado na limpeza.
