> [!analogia] A chamada na escola
>
> "Para **cada aluno** da lista, entregue um crachá." Você não conta de 1 a 30: vai de nome em nome.

## Uma lista

```scss
$lados: top, right, bottom, left;

@each $lado in $lados {
  .borda-#{$lado} { border-#{$lado}: 1px solid gray; }
}
```
```css
.borda-top {
  border-top: 1px solid gray;
}

.borda-right {
  border-right: 1px solid gray;
}

.borda-bottom {
  border-bottom: 1px solid gray;
}

.borda-left {
  border-left: 1px solid gray;
}
```

## Um mapa — nome e valor

```scss-vivo
$cores: (
  sucesso: #0b7a5b,
  aviso: #8a5a00,
  erro: #b3261e,
);

@each $nome, $cor in $cores {
  .selo-#{$nome} {
    background: $cor;
  }
}
```
```css-vivo
.selo-sucesso {
  background: #0b7a5b;
}

.selo-aviso {
  background: #8a5a00;
}

.selo-erro {
  background: #b3261e;
}
```
```html-vivo
<span class="selo-sucesso">Pago</span>
<span class="selo-aviso">Pendente</span>
<span class="selo-erro">Recusado</span>
```

```css-oculto
span { display: inline-block; padding: 4px 12px; border-radius: 99px; color: white; }
```

Para criar um selo novo, basta **uma linha** no mapa.

## Um laço dentro do outro

```scss
$cores: (azul: #3498db, vermelho: #e74c3c);

@each $nome, $cor in $cores {
  @for $i from 1 through 2 {
    .caixa-#{$nome}-#{$i} {
      width: 100px * $i;
      background: $cor;
    }
  }
}
```
```css
.caixa-azul-1 {
  width: 100px;
  background: #3498db;
}

.caixa-azul-2 {
  width: 200px;
  background: #3498db;
}

.caixa-vermelho-1 {
  width: 100px;
  background: #e74c3c;
}

.caixa-vermelho-2 {
  width: 200px;
  background: #e74c3c;
}
```

> [!nao] A cor no nome da classe
>
> `.caixa-#{$cor}` com `#3498db` vira `.caixa-#3498db`. O `#` no meio quebra o seletor, e a compilação falha. Use um mapa e coloque o **nome** na classe.
