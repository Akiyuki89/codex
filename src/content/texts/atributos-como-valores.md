O uso antigo continua valendo: mostrar o texto de um atributo.

```css-vivo
.selo::after { content: attr(data-novos) " novos"; }
```

```html-vivo
<span class="selo" data-novos="3">Mensagens: </span>
```

## Agora com tipo

O valor pode virar largura, cor, ângulo… Assim o dado fica no HTML, e o visual, no CSS.

```css-vivo
.barra {
  width: attr(data-valor %, 0%);
  background: attr(data-cor type(<color>), teal);
}
```

```html-vivo
<div class="barra" data-valor="80" data-cor="#0f766e">HTML</div>
<div class="barra" data-valor="55" data-cor="#7c3aed">CSS</div>
<div class="barra" data-valor="30">JavaScript</div>
```

```css-oculto
.barra { color: #fff; padding: 8px 10px; border-radius: 8px; margin-bottom: 6px; box-sizing: border-box; font-weight: 600; }
```

| Escreva | Lê como |
| --- | --- |
| `attr(data-nome)` | Texto |
| `attr(data-valor %)` | Número, com `%` no fim |
| `attr(data-lado px, 10px)` | Medida, com reserva de `10px` |
| `attr(data-cor type(<color>))` | Cor |

> [!atencao] Endereços não funcionam
>
> Por segurança, o resultado não pode ser usado em `url()`. Uma imagem vinda de um atributo continua sendo trabalho do `<img>`.

## Pode usar?

O último navegador principal recebeu o recurso em **dezembro de 2026**. Por enquanto, a variável no `style` é a opção mais segura:

```html
<div class="barra" style="--valor: 80%">HTML</div>
```
