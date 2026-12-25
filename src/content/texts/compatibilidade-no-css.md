> [!definicao]
>
> **Baseline** é um selo que diz se um recurso da web já funciona no Chrome, no Edge, no Firefox e no Safari, no computador e no celular.

- **Disponível há pouco:** funciona na versão atual de todos. Quem não atualizou ainda não tem.
- **Amplamente disponível:** já se passaram 30 meses. Pode usar sem medo na maioria dos projetos.
- **Limitado:** falta algum navegador.

O selo aparece nas páginas do MDN e no site Can I use, que também mostra a porcentagem de usuários.

## A reserva mais simples

O CSS pula o que não entende. Escreva a versão antiga **antes** e a nova depois:

```css
.tela {
  min-height: 100vh;       /* navegadores antigos ficam com esta */
  min-height: 100svh;      /* os atuais usam esta */
}
```

## Perguntar antes — @supports

Quando várias regras dependem do recurso, teste-o:

```css-vivo
.aviso { background: #ffedd5; }
.aviso::before { content: "Sem suporte: versão simples."; }

@supports (position-area: bottom) {
  .aviso { background: #bbf7d0; }
  .aviso::before { content: "Este navegador tem anchor positioning."; }
}
```

```html-vivo
<p class="aviso"></p>
```

```css-oculto
.aviso { padding: 12px 16px; border-radius: 10px; }
```

- **Seletores:** `@supports selector(:has(a))`.
- **Combinações:** aceita `not`, `and` e `or`.

> [!atencao] A armadilha do var()
>
> Com `var()` no valor, o navegador só descobre que ele é inválido na hora de usar, e não volta para a linha anterior. Nesses casos, use `@supports`.

## Como decidir

> [!sim] Pode usar já
>
> - Está amplamente disponível
> - Ou é um enfeite: sem ele, nada deixa de funcionar

> [!nao] Espere ou dê uma alternativa
>
> - A página fica inutilizável sem o recurso
> - Muitos dos seus usuários têm aparelhos antigos

## Prefixos

`-webkit-` e `-moz-` marcavam versões em teste. Quase nenhum é necessário hoje. Se o projeto precisa de navegadores antigos, o **Autoprefixer** acrescenta os que faltam na compilação.
