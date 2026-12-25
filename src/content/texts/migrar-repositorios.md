> [!definicao]
>
> O histórico do Git viaja fácil. O resto, como issues, PRs e pipelines, é **do serviço** e precisa de cuidado à parte.

## Levar o código

```bash
git clone --mirror git@gitlab.com:empresa/loja.git
cd loja.git
git push --mirror git@github.com:empresa/loja.git
```

> [!nao] `push --mirror` em repositório com conteúdo
>
> Ele deixa o destino **igual** à origem, e apaga os branches que só existem lá. O destino precisa estar vazio.

Tem LFS? Rode `git lfs fetch --all` antes e `git lfs push --all` com o endereço novo.

## Levar o resto

- **Entre repositórios do GitHub:** use *Transfer ownership*. Leva issues e PRs, e o endereço antigo redireciona.
- **De GitLab, Bitbucket ou Azure DevOps:** o GitHub Enterprise Importer cobre parte dos casos.
- **Pipelines:** o GitHub Actions Importer converte o básico. Revise à mão.
- **De SVN:** o `git svn` converte os commits. Prepare um arquivo que liga cada usuário antigo a um nome e e-mail.

## No dia da mudança

1. Avise a equipe e deixe o antigo **só para leitura**.
2. Faça a cópia final e confira branches, tags e o último commit.
3. Recrie segredos, regras dos branches, webhooks e acessos.
4. Teste o deploy a partir do novo.
5. Cada pessoa troca o endereço:

```bash
git remote set-url origin git@github.com:empresa/loja.git
git fetch origin
```

Mantenha o antigo guardado por alguns meses.
