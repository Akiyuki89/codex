> [!analogia] Três jeitos de dividir uma receita
>
> **Classe:** todos comem da mesma panela. **Mixin:** cada um leva uma cópia da receita e troca o tempero. **Extend:** todos assinam embaixo da receita original.

## Comparação

| | Classe comum | Mixin | Extend |
| --- | --- | --- | --- |
| Aceita parâmetros | Não | Sim | Não |
| No CSS final | Uma regra | Uma cópia por uso | Seletores agrupados |
| No HTML | Duas classes: `botao salvar` | Uma | Uma |
| Funciona em `@media` | Sim | Sim | Só no mesmo `@media` |
| Resultado previsível | Sim | Sim | Nem sempre |

## Como decidir

```ramos
O que se repete?
Um conjunto fixo → classe comum
Muda por parâmetro → mixin
Embrulha outro código → mixin com @content
Um valor calculado → função
Um "é um tipo de" outro, no mesmo arquivo → extend com placeholder
```

> [!dominio] "Mas o mixin deixa o CSS maior"
>
> Deixa. Só que o servidor envia o arquivo comprimido, e a compressão é ótima justamente com texto repetido. Meça antes de trocar um mixin claro por um `@extend` confuso.
