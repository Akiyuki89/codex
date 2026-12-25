> [!definicao]
>
> No **GitHub Flow**, só há um branch permanente: a `main`, **sempre pronta para ir ao ar**. Cada mudança passa por um branch curto e um pull request.

```fluxo
Branch a partir da main
Commits
Pull request
Revisão e testes
Merge
Deploy
```

## Na prática

```bash
git switch main
git pull --ff-only
git switch -c fix/frete-zerado
# commits
git push -u origin fix/frete-zerado
gh pr create
```

## O que ele exige

- **Testes automáticos** em que você confia, porque o merge vai para o ar.
- **Branches curtos**, de poucos dias.
- **Voltar atrás rápido**, com um [revert](/conceitos/git-revert) ou o deploy anterior.
- **Feature flags** para o que ainda não está pronto: o código entra desligado.

## Quando usar

> [!sim] Combina com
>
> Site, API ou SaaS: uma versão só no ar, publicada a qualquer momento. É o melhor ponto de partida para a maioria das equipes.

> [!nao] Não combina com
>
> Produto com várias versões em uso ao mesmo tempo, como um app instalado no cliente. Aí o [Git Flow](/conceitos/git-flow) ajuda.

## Os fluxos lado a lado

| | GitHub Flow | Git Flow | Trunk-based |
| --- | --- | --- | --- |
| Branches permanentes | `main` | `main` e `develop` | `main` |
| Vida de um branch | Dias | Semanas | Horas |
| Publicação | A cada merge | Por versão | Contínua |
| Exige | Testes | Disciplina | Testes fortes e flags |

O terceiro está em [Trunk-Based Development](/conceitos/trunk-based-development).
