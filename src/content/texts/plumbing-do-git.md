> [!definicao]
>
> O Git chama os comandos do dia a dia de *porcelain*, a louça do banheiro, e os internos de *plumbing*, o encanamento. Você só mexe no segundo para **entender** ou para **automatizar**.

## Fazer um commit sem git commit

```bash
echo "olá" > ola.txt
git add ola.txt                                  # cria o blob
TREE=$(git write-tree)                           # a preparação vira tree
COMMIT=$(echo "feito à mão" | git commit-tree "$TREE" -p HEAD)
git update-ref refs/heads/main "$COMMIT"         # move o branch
```

É tudo o que o `git commit` faz por dentro.

## Os que valem para scripts

| Comando | Responde |
| --- | --- |
| `git rev-parse --show-toplevel` | Onde é a raiz do projeto? |
| `git rev-parse --short HEAD` | Qual é o commit atual? |
| `git branch --show-current` | Em que branch estou? |
| `git rev-list --count HEAD` | Quantos commits há? |
| `git ls-files` | Que arquivos são versionados? |
| `git diff --quiet` | Há mudança? (código de saída 0 ou 1) |
| `git merge-base main HEAD` | Onde este branch saiu da `main`? |

## Um script que não quebra

```bash
if [ -n "$(git status --porcelain)" ]; then
  echo "Há mudanças sem commit." >&2
  exit 1
fi
```

> [!nao] Ler a saída do `git status` comum
>
> Ela é feita para pessoas: muda com a versão e com o idioma. O `--porcelain` promete um formato estável.
