> [!definicao]
>
> Às vezes é preciso reescrever **tudo**: uma senha que entrou no terceiro commit ou um vídeo de 300 MB que ninguém apaga há anos.

> [!atencao] Pense duas vezes
>
> Todos os hashes mudam. Links, PRs abertos e clones antigos deixam de combinar com o repositório. Se for uma senha, [troque-a primeiro](/conceitos/segredos-no-repositorio).

## A ferramenta certa

Use o `git filter-repo`, recomendado pelo próprio Git. O `filter-branch`, que aparece em tutoriais antigos, é lento e cheio de armadilhas.

```bash
pip install git-filter-repo        # ou o gerenciador do seu sistema
git clone git@github.com:empresa/loja.git loja-limpa
cd loja-limpa
```

Trabalhe sempre em um **clone novo**. A ferramenta se recusa a rodar em outro.

## O que dá para fazer

```bash
git filter-repo --analyze                           # o que ocupa espaço?
git filter-repo --invert-paths --path .env          # tira um arquivo
git filter-repo --strip-blobs-bigger-than 50M       # tira os enormes
git filter-repo --replace-text trocas.txt           # troca um texto
```

```text trocas.txt
sk_live_abc123==>REMOVIDO
```

## Conferir e publicar

```bash
git log --all --oneline -- .env      # não deve mostrar nada
```

O filter-repo remove o `origin`, para você não enviar sem pensar. Quando estiver certo:

```bash
git remote add origin git@github.com:empresa/loja.git
git push --force --mirror origin
```

Depois:

1. **Todos clonam de novo.** Um push de um clone antigo traz tudo de volta.
2. **Forks e PRs antigos** ainda guardam os commits. No GitHub, peça a limpeza ao suporte.
