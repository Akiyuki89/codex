## variaveis-e-aninhamento-no-sass
- O Sass vira CSS comum. A sintaxe SCSS aceita CSS normal e é a mais usada.
- Variáveis do Sass não mudam no navegador. Para trocar o tema, use as do CSS.
- Não aninhe copiando toda a estrutura do HTML.

## mixins-e-modulos-no-sass
- O mixin reaproveita um bloco de declarações e pode receber argumentos. Cada `@include` copia o bloco.
- Um módulo é um arquivo carregado com `@use`, com os nomes protegidos por um prefixo.
- `@import` está obsoleto: migre para `@use`.
