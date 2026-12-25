> [!definicao]
>
> Um atributo que começa com `data-` guarda **uma informação sua** no elemento. O navegador ignora, e o seu JavaScript e o seu CSS usam.

```html-vivo
<ul>
  <li data-estoque="alto">Pão francês</li>
  <li data-estoque="baixo">Bolo de fubá</li>
  <li data-estoque="zero">Torta de limão</li>
</ul>
```

```css-vivo
li[data-estoque="baixo"]::after { content: " (últimas unidades)"; color: #9a5b00; }
li[data-estoque="zero"] { opacity: 0.5; text-decoration: line-through; }
```

## No JavaScript

```html
<button data-id="42" data-preco-kg="39.9">Comprar</button>

<script>
  const botao = document.querySelector("button");
  botao.dataset.id;               // "42"
  botao.dataset.precoKg;          // "39.9"
  botao.dataset.comprado = "sim"; // cria data-comprado="sim"
</script>
```

O nome perde o `data-`, e cada hífen vira uma letra maiúscula: `data-preco-kg` → `precoKg`.

> [!atencao] Tudo é texto
>
> `dataset.id` é `"42"`, e não o número 42. Converta com `Number()` antes de fazer contas.

> [!nao] Inventar atributos
>
> `<li estoque="baixo">` até funciona, mas é inválido, e o HTML pode criar um atributo com esse nome no futuro.

> [!nao] Guardar o que ninguém pode ver
>
> Tudo o que está no HTML é público. Margem de lucro, chave de API e dados de outros clientes ficam no servidor.

Se a informação importa para a pessoa, ela deve estar no **conteúdo**, e não só em um `data-`: o leitor de tela não lê esses atributos.
