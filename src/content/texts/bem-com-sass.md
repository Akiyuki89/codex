> [!definicao]
>
> **BEM** (*Block, Element, Modifier*) é uma metodologia de **nomes** de classes. Não é um recurso do Sass, mas os dois combinam muito bem.

> [!analogia] Endereço completo
>
> "Rua das Flores, casa 12, portão azul." Só de ler o endereço, você sabe de que casa é aquele portão. `.cartao__titulo` já diz a quem pertence.

## As três partes

| Parte | O que é | Exemplo |
| --- | --- | --- |
| **Bloco** | Um componente independente | `.botao` |
| **Elemento** | Uma parte que não faz sentido sozinha | `.botao__icone` |
| **Modificador** | Uma variação do bloco ou do elemento | `.botao--grande` |

## Com Sass

```scss-vivo
@use "sass:color";

$fundo: #1f6f9f;

.botao {
  display: inline-block;
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  background: $fundo;
  color: #fff;
  cursor: pointer;

  &:hover {
    background: color.adjust($fundo, $lightness: -10%, $space: hsl);
  }

  &__icone {
    margin-right: 5px;
  }

  &--grande {
    padding: 15px 30px;
    font-size: 18px;
  }
}
```
```css-vivo
.botao {
  display: inline-block;
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  background: #1f6f9f;
  color: #fff;
  cursor: pointer;
}
.botao:hover {
  background: rgb(8.8937048504%, 31.8452012384%, 45.6160990712%);
}
.botao__icone {
  margin-right: 5px;
}
.botao--grande {
  padding: 15px 30px;
  font-size: 18px;
}
```
```html-vivo
<button class="botao"><span class="botao__icone" aria-hidden="true">★</span>Salvar</button>
<button class="botao botao--grande">Continuar</button>
```

O aninhamento some no resultado: `.botao__icone` é uma classe só, fácil de vencer e de reaproveitar.

> [!nao] Erros comuns
>
> - `<button class="botao--grande">` sem `botao`: o modificador **soma**, e não substitui
> - `.cartao__topo__titulo`: use `.cartao__titulo`. O elemento pertence ao bloco, e não a outro elemento
> - Um bloco para cada tag: `<p>` dentro do cartão não precisa de classe se não tem estilo próprio

> [!dominio] Ainda vale com CSS Modules?
>
> O problema principal que o BEM resolve, nomes que colidem, o [CSS Modules](/conceitos/css-modules-no-react) resolve sozinho. Muitos times usam só `.icone` e `.grande` dentro do módulo.
