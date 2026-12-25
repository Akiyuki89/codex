> [!definicao]
>
> O botão de merge do GitHub tem **três formas**, e cada uma deixa a `main` com uma cara diferente.

| Opção | Na `main` fica | Bom para |
| --- | --- | --- |
| Create a merge commit | Todos os commits e a junção | Quem quer o histórico completo |
| Squash and merge | Um commit por PR | A maioria das equipes |
| Rebase and merge | Cada commit, em linha reta | Commits já bem cuidados |

## Squash, o mais comum

Os “ajustes” e “agora vai” somem, e cada PR vira um commit. Reverter uma entrega é um `git revert` simples.

O título do PR costuma virar a mensagem do commit. Vale caprichar nele, com o mesmo padrão dos [commits](/conceitos/commits-de-respeito).

> [!atencao] Não continue no mesmo branch depois do squash
>
> A `main` ganhou um commit novo, que o seu branch não conhece. Se você seguir nele, o próximo PR mostra tudo de novo, com conflitos. Crie outro a partir da `main` atualizada.

## Deixe configurado

Em *Settings → General → Pull Requests*:

- Deixe marcada só a forma escolhida pela equipe.
- Ligue o **auto-merge**: o PR entra sozinho quando a revisão e os testes passam.
- Ligue a exclusão automática do branch depois do merge.

```bash
gh pr merge 128 --squash --auto --delete-branch
```
