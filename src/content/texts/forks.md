> [!definicao]
>
> Um **fork** é uma cópia de um repositório na **sua** conta. Você muda a cópia à vontade e propõe a mudança ao original com um pull request.

É assim que se contribui com projetos em que você não tem permissão de escrita.

```animacao
fork-e-upstream
```

## Passo a passo

```bash
gh repo fork projeto/original --clone    # cria o fork, clona e configura
cd original
git switch -c corrige-link-do-readme
# muda, commit
git push -u origin corrige-link-do-readme
gh pr create
```

Sem o GitHub CLI, use o botão *Fork* no site e configure o original à mão:

```bash
git remote add upstream https://github.com/projeto/original.git
```

- **`origin`:** o seu fork, para onde você envia.
- **`upstream`:** o original, de onde você traz as novidades.

## Manter o fork em dia

O fork **não** se atualiza sozinho:

```bash
git switch main
git fetch upstream
git merge --ff-only upstream/main
git push origin main
```

No site, o botão *Sync fork* faz o mesmo.

## Antes de contribuir

- Leia o `CONTRIBUTING.md` e veja se já existe uma issue sobre o assunto.
- Para algo grande, combine antes. Ninguém gosta de recusar uma semana de trabalho.
- Um pull request, um assunto.
- Marque a opção que deixa os mantenedores editarem o seu branch.

> [!nao] Trabalhar direto na `main` do fork
>
> Ela se afasta da original, e o próximo pull request leva junto commits que não têm nada a ver.
