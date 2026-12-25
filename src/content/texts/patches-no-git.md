> [!definicao]
>
> Um **patch** é uma mudança escrita em um arquivo de texto. Dá para mandar por e-mail, guardar ou aplicar em outro lugar, sem push.

O kernel do Linux recebe contribuições assim até hoje, por lista de e-mail.

## Com o commit inteiro

```bash
git format-patch -1 HEAD                  # o último commit
git format-patch main..feature/login -o patches/
```

```bash
git am patches/*.patch      # aplica e recria os commits
git am --abort              # desiste
```

Vão junto o autor, a data e a mensagem.

## Só a mudança

```bash
git diff > ajuste.patch
git apply --check ajuste.patch    # encaixa?
git apply ajuste.patch
git apply --reverse ajuste.patch  # desfaz
```

Nenhum commit é criado: a mudança aparece na pasta de trabalho.

## Quando é útil

- Uma máquina sem acesso ao repositório.
- Passar um ajuste rápido para um colega.
- Baixar um PR como arquivo: acrescente `.patch` ao final do endereço dele no GitHub.
- Manter uma correção sua em cima de uma dependência, com ferramentas como o `patch-package`.
