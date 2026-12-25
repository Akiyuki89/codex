> [!definicao]
>
> O **force push** troca o histórico do remoto pelo seu. É necessário depois de um rebase ou amend em um branch que você **já tinha enviado**.

O push comum só aceita **acrescentar** commits. Como o seu histórico foi reescrito, ele recusa.

## Os dois jeitos

```animacao
force-with-lease
```

### `--force`

“Passei por cima de todo mundo.” Se alguém enviou um commit nesse meio-tempo, ele some do branch.

### `--force-with-lease`

Só sobrescreve se o remoto ainda estiver **como você viu pela última vez**. Se mudou, recusa.

---

```bash
git push --force-with-lease
```

```text
! [rejected]        feature/login -> feature/login (stale info)
```

Alguém enviou algo. Faça `git fetch`, veja o que chegou com `git log HEAD..origin/feature/login` e só então decida.

> [!atencao] O fetch automático enfraquece a proteção
>
> Alguns editores fazem `fetch` sozinhos. A sua “última visão” do remoto se atualiza sem você olhar, e o lease deixa passar. Acrescente `--force-if-includes`, que confere se você já **incorporou** aquela novidade.

Para não esquecer, crie um atalho:

```bash
git config --global alias.pushf "push --force-with-lease --force-if-includes"
```

## Onde nunca usar

Em `main`, `develop` e qualquer branch de equipe. O melhor é não depender de disciplina: bloqueie o force push nas [regras do repositório](/conceitos/protecao-de-branches).
