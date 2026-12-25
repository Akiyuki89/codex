> [!definicao]
>
> **Hooks** são portões: você tenta fazer um commit ou um push, e o Git roda um script antes. Se ele falhar, a operação **não acontece**.

É a melhor forma de automatizar a qualidade sem depender do “confia, eu rodei os testes sim” (não rodou).

## Os que mais se usam

| Hook | Quando roda | Bom para |
| --- | --- | --- |
| `pre-commit` | Antes do commit | Formatação, lint, busca por senhas |
| `commit-msg` | Com a mensagem escrita | Conferir o padrão da mensagem |
| `pre-push` | Antes de enviar | Tipos e testes rápidos |

A regra é simples: o script terminou com código **0**, segue. Qualquer outro, bloqueia.

## Compartilhar com a equipe

A pasta `.git/hooks` **não vai para o repositório**. Coloque os scripts em uma pasta versionada e aponte o Git para ela:

```bash
mkdir .githooks
git config core.hooksPath .githooks
chmod +x .githooks/*
```

Cada pessoa precisa rodar o `git config` uma vez. Em projetos Node, o **Husky** e o **Lefthook** fazem isso no `npm install`.

## Exemplo: conferir a mensagem

```bash .githooks/commit-msg
#!/usr/bin/env bash
tipos='feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert'

if ! head -n 1 "$1" | grep -Eq "^($tipos)(\([^)]+\))?!?: .+"; then
  echo "Mensagem inválida. Use: tipo(escopo): mensagem" >&2
  echo "Exemplo: fix(auth): corrige a renovação do token" >&2
  exit 1
fi
```

```bash .githooks/pre-push
#!/usr/bin/env bash
# o Git informa cada branch enviado pela entrada padrão
while read -r local_ref local_sha remote_ref remote_sha; do
  if [ "$remote_ref" = "refs/heads/main" ]; then
    echo "Push direto na main bloqueado. Abra um pull request." >&2
    exit 1
  fi
done
```

O segundo olha o **destino** do push, e não o branch em que você está. Assim, `git push origin HEAD:main` também é barrado.

## Boas práticas

- **Rápido:** poucos segundos no `pre-commit`. O resto fica para o CI.
- **Só o preparado:** confira os arquivos que vão entrar. O `lint-staged` faz isso.
- **Mensagem clara:** diga o que falhou e como corrigir.

> [!nao] Formatar e rodar `git add -A` no hook
>
> Ele prepara tudo o que está na pasta, inclusive o que você deixou de fora de propósito. Prepare de volta só os arquivos do commit.

> [!atencao] Hook não é segurança
>
> `git commit --no-verify` pula tudo. E é código rodando no seu computador: leia antes de instalar os de um repositório desconhecido.
