> [!definicao]
>
> Uma **variável** guarda um valor com nome, para você reaproveitar no projeto inteiro. No Sass, ela começa com cifrão: `$`.

> [!analogia] A etiqueta no pote de tinta
>
> Em vez de decorar "azul 3498", você cola uma etiqueta: **cor da marca**. Se a marca trocar de azul, muda o que está no pote, e a etiqueta continua a mesma.

## Como usar

```scss
$cor-principal: #3498db;
$cor-secundaria: #e74c3c;
$fonte: "Inter", sans-serif;
$tamanho-base: 16px;

body {
  font-family: $fonte;
  font-size: $tamanho-base;
}

.cabecalho { background: $cor-principal; }
.rodape { background: $cor-secundaria; }
```
```css
body {
  font-family: "Inter", sans-serif;
  font-size: 16px;
}

.cabecalho {
  background: #3498db;
}

.rodape {
  background: #e74c3c;
}
```

## A ordem importa

O Sass lê o arquivo **de cima para baixo**. Cada regra usa o valor que a variável tem **naquele momento**.

```animacao
sass-ordem-das-variaveis
```

```scss
$tamanho: 16px;
.antes { font-size: $tamanho; }

$tamanho: 18px;
.depois { font-size: $tamanho; }
```
```css
.antes {
  font-size: 16px;
}

.depois {
  font-size: 18px;
}
```

> [!nao] "Mudei embaixo, então atualiza tudo"
>
> Não atualiza. `.antes` continua com 16px, porque já foi escrita. Para mudar o projeto todo, altere a variável **onde ela nasce** e recompile.

## Sass ou CSS?

| | `$marca` (Sass) | `--marca` (CSS) |
| --- | --- | --- |
| Existe no navegador | Não | Sim |
| Muda com a página aberta | Não | Sim, em tema claro e escuro, por exemplo |
| Serve na condição de um `@media` | Sim | Não |
| Serve em contas e laços do Sass | Sim | Não |
| Erro de digitação | A compilação falha e avisa | Falha em silêncio |

> [!sim] Use os dois juntos
>
> Sass para o que é fixo na construção: breakpoints, listas, contas. [Variáveis CSS](/conceitos/variaveis-css) para o que muda na tela: tema, cor de um componente.

> [!atencao] Hífen e sublinhado são iguais
>
> Para o Sass, `$cor-principal` e `$cor_principal` são a **mesma** variável.
