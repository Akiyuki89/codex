Se cada componente usa `#0f766e` direto, trocar a marca é caçar a cor em cem lugares. Um tema bem feito muda **um bloco** de variáveis.

## Duas camadas de nomes

- **Paleta:** as cores que existem. `--verde-600`, `--roxo-600`
- **Papel:** para que servem. `--cor-acao`, `--cor-texto`, `--cor-fundo`

Os componentes usam **só o papel**.

```css-vivo
:root {
  --verde-600: #0f766e;   --roxo-600: #6d28d9;      /* paleta */

  --acao: var(--verde-600);                         /* papel */
  --fundo: #f8fafc;
  --texto: #0f172a;
}

[data-tema="noite"] {
  --acao: #5eead4; --fundo: #0f172a; --texto: #f1f5f9; --sobre-acao: #0f172a;
}
[data-tema="marca-b"] { --acao: var(--roxo-600); --fundo: #faf5ff; }

.cartao { background: var(--fundo); color: var(--texto); }
.botao  { background: var(--acao); color: var(--sobre-acao, white); }
```

```html-vivo
<div class="cartao">Padrão <button class="botao">Comprar</button></div>
<div class="cartao" data-tema="noite">
  Noite <button class="botao">Comprar</button>
</div>
<div class="cartao" data-tema="marca-b">
  Marca B <button class="botao">Comprar</button>
</div>
```

```css-oculto
.cartao { display: flex; justify-content: space-between; align-items: center; padding: 14px; border: 1px solid #cbd5e1; border-radius: 12px; margin-bottom: 8px; } .botao { font: inherit; border: 0; border-radius: 8px; padding: 8px 14px; }
```

As regras de `.cartao` e `.botao` não mudaram. Só as variáveis.

> [!nao] Papel com nome de cor
>
> `--verde` como cor de ação vira mentira quando a marca B é roxa. Prefira `--acao`.

## Além das cores

Espaços, cantos, sombras e fontes também entram: `--raio`, `--espaco-2`, `--fonte-titulo`. Esse conjunto costuma ser chamado de **tokens de design**.

## Trocar com um clique

O JavaScript só muda o atributo. As cores continuam no CSS.

```js
document.documentElement.dataset.tema = "noite";
```

> [!atencao] Cada tema precisa ser conferido
>
> Verifique o contraste de texto, botões, bordas de campos e foco **em todos**. Um tema bonito com texto ilegível não está pronto.

Para claro e escuro com pouca coisa, `light-dark()` resolve em menos linhas: veja [Tema claro e escuro](/conceitos/tema-claro-e-escuro).
