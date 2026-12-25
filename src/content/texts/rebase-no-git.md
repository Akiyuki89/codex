> [!definicao]
>
> O **rebase** pega os commits do seu branch e os **reaplica, um por um**, em cima de outra base. Parece que você começou o trabalho agora.

Você criou o branch na segunda. A `main` recebeu dez commits até sexta. O rebase muda o ponto de partida do seu branch para a `main` de sexta.

```animacao
rebase-reaplica-commits
```

## Como fazer

```bash
git switch feature/login
git fetch origin
git rebase origin/main
```

1. O Git separa os seus commits do ponto antigo.
2. Coloca o branch na ponta da `origin/main`.
3. Reaplica cada commit seu, em ordem.

> [!atencao] São commits novos
>
> O conteúdo parece igual, mas o pai mudou, e com ele o hash. Se você já tinha enviado o branch, vai precisar de um [force push com segurança](/conceitos/force-push-com-seguranca).

## Conflito no meio do rebase

O Git para no commit que bateu com a base. Resolva e continue:

```bash
git status                  # quais arquivos
# edite, apague os marcadores, rode os testes
git add config.ini
git rebase --continue
```

Pode parar **mais de uma vez**, uma para cada commit em conflito. É normal.

| Situação | Comando |
| --- | --- |
| Resolvi, pode seguir | `git rebase --continue` |
| Este commit não é mais necessário | `git rebase --skip` |
| Cansei de ser forte | `git rebase --abort` |

O `--abort` volta tudo ao estado de antes.

> [!nao] Confundir ours e theirs
>
> No rebase, os lados se invertem: `--ours` é a **base**, e `--theirs` é o **seu** commit. Isso acontece porque o Git está em cima da `main`, reaplicando o que é seu.
