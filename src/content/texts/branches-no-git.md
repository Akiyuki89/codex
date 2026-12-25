> [!definicao]
>
> Um **branch** é uma linha de trabalho separada. Por dentro, é apenas um **ponteiro para um commit**, que avança sozinho a cada commit novo.

Nenhum arquivo é copiado. Por isso criar um branch é instantâneo: use sem dó.

```animacao
branch-e-um-ponteiro
```

## No dia a dia

```bash
git switch -c feature/login     # cria e entra
git switch main                 # volta para a main
git switch -                    # volta para o anterior
git branch                      # lista; o * marca o atual
git branch -m novo-nome         # renomeia o atual
```

Em materiais antigos, aparece `git checkout -b feature/login`. Funciona igual, mas o `switch` faz uma coisa só, e por isso confunde menos.

## HEAD: onde você está

O **HEAD** aponta para o branch atual. Ao trocar de branch, ele muda, e os arquivos da pasta mudam junto.

```ramos
HEAD
main
feature/login
```

Você está sempre em um deles. Se o HEAD aponta direto para um commit, sem branch, isso se chama [detached HEAD](/conceitos/detached-head).

## Apagar

```bash
git branch -d feature/login     # só se já foi integrado
git branch -D feature/login     # força, mesmo com trabalho não integrado
```

> [!atencao] O `-D` não pergunta
>
> Ele remove o ponteiro mesmo se os commits não estão em nenhum outro branch. Dá para recuperar pelo [reflog](/conceitos/recuperar-commits-perdidos), por algum tempo.

## Que nome dar

```text
feature/webhook-de-pagamento
fix/pedido-duplicado
chore/atualiza-node
```

Tipo e assunto, curtos. O Git não exige nada disso, e `main` e `develop` também são só convenções. Veja os modelos em [GitHub Flow](/conceitos/github-flow) e [Git Flow](/conceitos/git-flow).
