> [!definicao]
>
> Um **hook** é um script que o Git roda sozinho em certos momentos, como antes de um commit. **Husky** guarda os hooks dentro do projeto. **lint-staged** roda ferramentas só nos arquivos que vão no commit. **commitlint** confere a **mensagem**.

> [!analogia] A catraca da fábrica
>
> Antes de sair, cada caixa passa pela **catraca**: está lacrada? A etiqueta está legível? Conferem só as caixas **de hoje**, e não o estoque inteiro. Por isso leva segundos.

```animacao
catraca-da-fabrica-js
```

## Montar

```bash
npm install --save-dev husky lint-staged
npx husky init
```

O comando cria a pasta `.husky` e acrescenta um `prepare` ao `package.json`, para que todo mundo ganhe os hooks no `npm install`.

```bash .husky/pre-commit
npx lint-staged
```

```json package.json
{
  "type": "module",
  "scripts": { "prepare": "husky" },
  "lint-staged": {
    "*.js": ["eslint --fix", "prettier --write"],
    "*.{json,md,css}": "prettier --write"
  }
}
```

## Funcionando

Um arquivo malformatado, um `git commit`:

```text saída
$ cat preco.js
export const preco = (n) => n * 8;

$ git commit -m 'feat: total'
⋯ Reverting to original state because of errors…
  1:28  error  'precoo' is not defined  no-undef
✖ 1 problem (1 error, 0 warnings)

$ git log --oneline
feat: preço por bola
```

O primeiro foi **formatado a caminho** do commit. O segundo tem um nome que não existe: o commit foi **recusado**, e por isso não aparece no histórico.

## A mensagem

```text npx commitlint
⧗   --- input ---
arrumei umas coisas
✖   subject may not be empty [subject-empty]
✖   type may not be empty [type-empty]
✖   found 2 problems, 0 warnings
a segunda passou
```

O padrão **Conventional Commits** usa `tipo(assunto): descrição`, e ferramentas geram a lista de novidades a partir dele. Para ligar, ponha `npx --no -- commitlint --edit $1` em `.husky/commit-msg`.

## O que pôr em cada momento

| Momento | O quê | Limite |
| --- | --- | --- |
| `pre-commit` | Formatar e lint dos arquivos alterados | Poucos segundos |
| `commit-msg` | A mensagem | Instantâneo |
| `pre-push` | Testes rápidos, tipos | Até um minuto |
| Servidor (CI) | **Tudo**, sempre | O que precisar |

> [!atencao] Dá para pular
>
> `git commit --no-verify` ignora os hooks, e quem não rodou `npm install` nem os tem. Eles são uma **gentileza** com quem escreve, e não uma garantia. Rode as mesmas conferências no servidor. E, se o hook demorar trinta segundos, todo mundo vai pular.
