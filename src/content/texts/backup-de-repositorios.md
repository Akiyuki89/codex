> [!definicao]
>
> Cada clone já é uma cópia do histórico, mas só dos branches que a pessoa baixou. Para um **backup de verdade**, copie tudo, com rotina e fora do GitHub.

## Espelho

```bash
git clone --mirror git@github.com:empresa/loja.git
cd loja.git
git remote update --prune    # rode todo dia
```

O `--mirror` traz **todas** as referências: branches, tags e notas.

> [!atencao] O espelho copia também o desastre
>
> Se alguém apagar um branch no servidor, a próxima atualização apaga no espelho. Guarde versões por data, por exemplo com um bundle por semana.

## Um arquivo só

```bash
git bundle create loja-2026-12-24.bundle --all
git bundle verify loja-2026-12-24.bundle
git clone loja-2026-12-24.bundle loja      # restaura
```

O **bundle** é o repositório inteiro em um arquivo. Vai para um disco, um S3 ou uma máquina sem internet.

## Só os arquivos de uma versão

```bash
git archive --format=zip --prefix=loja-1.2.0/ -o loja.zip v1.2.0
```

Não leva o histórico. Serve para entregar o código, não como backup.

## O que não está no Git

Issues, comentários de PR, releases, segredos, regras e arquivos do LFS ficam **fora** do clone. Exporte pela [API](/conceitos/api-do-github) e, para o LFS, rode `git lfs fetch --all`.

> [!sim] Teste a volta
>
> Uma vez por trimestre, restaure em uma pasta vazia e rode o projeto. É aí que se descobre o que faltava.
