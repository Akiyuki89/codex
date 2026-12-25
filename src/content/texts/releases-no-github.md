> [!definicao]
>
> Uma **release** é a versão de um jeito que as pessoas conseguem usar: uma [tag](/conceitos/tags-no-git) com página, notas e arquivos para baixar.

## Publicar

```bash
gh release create v1.2.0 --generate-notes
gh release create v1.2.0 app.zip --notes-file notas.md    # com arquivo
gh release create v2.0.0-rc.1 --prerelease --generate-notes
```

O `--generate-notes` lista os PRs que entraram desde a versão anterior e quem contribuiu. Dá para agrupar por etiqueta em `.github/release.yml`.

## Notas que servem para alguém

```text
## Atenção
O campo `preco` da API agora se chama `valor`.

## Novidades
- Frete grátis a partir de R$ 200

## Correções
- O frete não aparece mais zerado para CEPs do Norte
```

> [!nao] Colar a lista de commits
>
> “refactor: extrai helper” não diz nada a quem usa. Comece pelo que **quebra** e conte o resto pelo efeito.

## Versão publicada não muda

Ligue as **releases imutáveis** nas configurações: depois de publicada, ninguém troca os arquivos nem move a tag. Quem baixar a `v1.2.0` hoje ou daqui a um ano recebe a mesma coisa.
