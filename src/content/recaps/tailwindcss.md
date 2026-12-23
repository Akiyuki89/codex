## classes-utilitarias
- Cada classe faz uma coisa: `p-4` dá preenchimento, e `flex` ativa o flexbox.
- Escreva o nome da classe inteiro. Montado com variáveis, o Tailwind não o encontra.
- Grupo de classes repetido é sinal para extrair um componente.

## tema-no-tailwind
- Desde a versão 4, o tema fica no CSS, dentro de `@theme`, e cada variável cria as suas classes.
- `@theme` fica no nível principal do arquivo, fora de seletores.
- Não recrie uma classe por componente com `@apply`.
