> [!definicao]
>
> `@extend` compartilha as regras de um seletor com outro. Em vez de copiar as propriedades, ele **junta os seletores**.

> [!analogia] A lista de convidados
>
> O mixin entrega uma cópia do convite a cada pessoa. O `@extend` só escreve mais um nome na lista da portaria: a festa é a mesma, com uma regra só.

```animacao
sass-extend-ou-mixin
```

## Como usar

```scss
%botao-base {
  padding: 10px 16px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
}

.salvar {
  @extend %botao-base;
  background: #0b7a5b;
}

.excluir {
  @extend %botao-base;
  background: #b3261e;
}
```
```css
.excluir, .salvar {
  padding: 10px 16px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
}

.salvar {
  background: #0b7a5b;
}

.excluir {
  background: #b3261e;
}
```

O `%botao-base` é um **placeholder**: sozinho, não gera nada. Você também pode estender uma classe comum, como `.botao-base`, mas aí ela vai junto para o CSS.

## Onde ele surpreende

O `@extend` procura o seletor **no projeto inteiro**, e não só na regra que você tinha em mente:

```scss
.alerta { padding: 12px; }
.rodape .alerta { font-size: 12px; }

.erro { @extend .alerta; }
```
```css
.alerta, .erro {
  padding: 12px;
}

.rodape .alerta, .rodape .erro {
  font-size: 12px;
}
```

`.erro` também entrou na regra do rodapé, sem ninguém pedir.

> [!atencao] Dentro de um `@media`
>
> Uma regra dentro de `@media` não pode estender um seletor de fora: são dois lugares diferentes do CSS, e não há como juntar as listas. A compilação falha.

> [!sim] Se for usar
>
> - Estenda só placeholders (`%nome`)
> - Mantenha os dois no mesmo arquivo
> - Use quando um **é** o outro: um botão de salvar **é** um botão
