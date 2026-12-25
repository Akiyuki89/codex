> [!analogia] A conta do restaurante
>
> Pedir é fácil: "mais uma porção". O susto vem na conta. No Sass, uma linha pequena pode virar duzentas. O CSS gerado é a conta: **leia antes de pagar**.

## De onde vem o peso

| Causa | Exemplo | Saída |
| --- | --- | --- |
| Laço dentro de laço | 12 colunas × 5 telas × 4 cores | Gere só o que o HTML usa |
| Mixin grande repetido | 40 botões com 15 linhas cada | Classe base e o mixin só para o que varia |
| Aninhamento fundo | `.a .b .c .d a` | Uma classe direta |
| Biblioteca inteira | Carregar tudo para usar o botão | Carregue só o módulo do botão |

## Medir

```bash
npx sass --style=compressed --no-source-map src/main.scss dist/main.css
wc -c dist/main.css             # tamanho em bytes
gzip -c dist/main.css | wc -c   # perto do que viaja pela rede
```

> [!sim] O segundo número é o que conta
>
> O servidor manda o arquivo comprimido. Um CSS repetitivo encolhe muito, e a diferença costuma surpreender.

## Um fiscal automático

```bash
npm install --save-dev stylelint stylelint-config-standard-scss
```

```json .stylelintrc.json
{
  "extends": "stylelint-config-standard-scss",
  "rules": {
    "max-nesting-depth": 3,
    "declaration-no-important": true
  }
}
```

```bash
npx stylelint "src/**/*.scss"
```

> [!dominio] O navegador liga?
>
> Seletores longos raramente são o gargalo. O que pesa é **baixar** um CSS enorme antes de a página aparecer. Veja [Carregar CSS sem travar](/conceitos/desempenho-de-renderizacao).
