> [!definicao]
>
> O servidor recusou o envio para **não perder o trabalho de alguém**, ou porque uma regra não deixa. A mensagem diz qual dos dois.

```animacao
push-rejeitado
```

## O que a mensagem quer dizer

| Mensagem | Motivo | O que fazer |
| --- | --- | --- |
| `fetch first` | Alguém enviou antes de você | `git pull --rebase` e `git push` |
| `non-fast-forward` | O seu histórico não contém o do servidor | Veja abaixo |
| `stale info` | O remoto mudou desde o seu último fetch | `git fetch` e confira |
| `protected branch` | A regra do branch não deixa | Abra um pull request |
| `GH013` | Regra do repositório ou senha detectada | Leia os detalhes logo abaixo da mensagem |

## Alguém enviou antes

```bash
git pull --rebase
# resolva os conflitos, se houver
git push
```

Os seus commits são reaplicados em cima dos que chegaram.

## Fui eu que reescrevi

Se você fez rebase ou amend em um branch **só seu**, é esperado. Use o [force push com segurança](/conceitos/force-push-com-seguranca).

> [!nao] `git push --force` para “resolver”
>
> Resolve o erro e apaga o commit do colega. Antes de forçar, veja o que há lá: `git log HEAD..origin/main`.

## Não é rejeição, é acesso

- **`Permission denied (publickey)`:** a chave SSH não está na conta.
- **`Repository not found`:** o endereço está errado, ou você não tem acesso. O GitHub não diz qual.
- **`403`:** o token não tem permissão de escrita, ou é de outra conta.

Teste com `ssh -T git@github.com` ou `gh auth status`.
