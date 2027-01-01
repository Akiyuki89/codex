> [!definicao]
>
> O **ESLint** é o linter mais usado em JavaScript: roda no editor e no terminal, sem servidor. O **SonarQube** analisa, guarda e reprova. Usar os dois funciona bem quando está **combinado** quem cobra o quê. Sem isso, um pede aspas simples e o outro reclama da mesma linha.

> [!analogia] O corretor e o editor
>
> O corretor do teclado sublinha "voce" na hora, e você arruma sem pensar. O **editor** do jornal lê a matéria inteira, lembra do que saiu na semana passada e decide se **publica**. Ninguém dispensa o corretor porque há um editor. E ninguém quer que o editor fique apontando acento.

```animacao
corretor-e-editor-sonar
```

## A divisão que funciona

| Assunto | Quem cuida | Por quê |
| --- | --- | --- |
| Espaços, aspas, quebra de linha | Prettier | Arruma sozinho: não se discute |
| Regras do framework (React, Vue) | ESLint | Há plugins feitos por quem faz o framework |
| Combinados do projeto | ESLint | Uma regra própria leva uma hora |
| Erros comuns e código confuso | Os dois | No editor avisa, no portão barra |
| Segurança e duplicação | SonarQube | Olha o projeto inteiro |
| Histórico, notas e veredito | SonarQube | Só ele guarda |

## Veja a sobreposição

```js src/ordem.js
export function total(ordem) {
  var soma = 0
  const sobra = 1
  if (ordem.itens == null) return 0
  for (const item of ordem.itens) soma += item.preco
  return soma === soma ? soma : 0
}
```

```js eslint.config.js
export default [{
  files: ['src/**/*.js'],
  rules: { 'no-var': 'error', eqeqeq: 'error', 'no-unused-vars': 'error', 'no-self-compare': 'error' },
}]
```

```text o ESLint, em menos de um segundo
linha 2  no-var
linha 3  no-unused-vars
linha 4  eqeqeq
linha 6  no-self-compare
```

```text o SonarQube, no mesmo arquivo
src/ordem.js:2  javascript:S3504  MAINTAINABILITY HIGH
    Replace "var" with "let" or "const", which are scoped to the block that declares them.
src/ordem.js:3  javascript:S1481  MAINTAINABILITY LOW
    Remove the declaration of the unused 'sobra' variable.
src/ordem.js:6  javascript:S6679  RELIABILITY MEDIUM
    Use 'Number.isNaN()' to check for 'NaN' value
```

## O mesmo problema duas vezes

Repetir não é erro: um avisa **cedo**, o outro **garante**. Incomoda quando eles **discordam**. Se o time decidiu que `var` pode ficar em uma pasta antiga, desligue nos dois lugares, ou o portão reprova o que o editor aprovou.

## As regras do Sonar dentro do ESLint

A Sonar publica as regras de JavaScript como um plugin: `eslint-plugin-sonarjs`. Quem não tem servidor ganha boa parte das regras de código confuso direto no ESLint.

## Mostrar o ESLint no SonarQube

```bash
npx eslint src --format json --output-file eslint.json
sonar-scanner -Dsonar.eslint.reportPaths=eslint.json
```

```text a lista junta
external_eslint_repo: 2
javascript: 3
```

Vale a pena para regras que **só** o ESLint tem, como as do framework e as da casa. Para as repetidas, só dobra a lista.

```ramos
Vou usar os dois?
Projeto pessoal em JavaScript -> ESLint basta
Time, com várias linguagens -> Os dois
Quero só um no pull request, de graça -> ESLint no PR, SonarQube na principal
Os dois brigam por formatação -> Tire formatação dos dois e deixe com o Prettier
```

> [!atencao] Corretor e editor
>
> Um sublinha enquanto você digita, e o outro decide se publica. Combine quem corrige acento.
