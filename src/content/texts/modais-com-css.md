O comportamento é do HTML: veja [O elemento dialog](/conceitos/elemento-dialog). Aqui, a **aparência**.

```css-vivo altura=300
dialog {
  width: min(90vw, 320px);
  max-height: 80dvh;
  padding: 20px;
  border: 0;
  border-radius: 16px;
  box-shadow: 0 20px 50px rgb(0 0 0 / 35%);
}

dialog::backdrop {
  background: rgb(15 23 42 / 60%);
  backdrop-filter: blur(3px);
}
```

```html-vivo
<button commandfor="aviso" command="show-modal">Excluir conta</button>

<dialog id="aviso" aria-labelledby="titulo">
  <h3 id="titulo">Excluir a conta?</h3>
  <p>Essa ação não pode ser desfeita.</p>
  <button commandfor="aviso" command="close">Cancelar</button>
</dialog>
```

```css-oculto
button { font: inherit; padding: 8px 14px; border: 0; border-radius: 8px; background: #0f766e; color: #fff; } h3 { margin: 0; }
```

Os botões abrem e fecham sem JavaScript, com `command` e `commandfor`.

- **`min(90vw, 320px)`:** cabe no celular e não fica enorme no computador.
- **`max-height: 80dvh`:** um conteúdo longo rola dentro do modal.
- **`::backdrop`:** existe só enquanto o modal está aberto.

> [!nao] Mudar o display do dialog
>
> `dialog { display: flex }` vence o `display: none` do navegador, e o modal fica **sempre visível**. Escreva `dialog[open] { display: flex }`.

## Travar a página atrás

```css
html:has(dialog:modal) { overflow: hidden; }
```

`:modal` só vale para o que foi aberto como modal, então um `dialog` comum não trava a rolagem.

## Abrir e fechar com animação

```css-vivo altura=260
dialog, dialog::backdrop {
  opacity: 0;
  transition: opacity 300ms, translate 300ms,
              display 300ms allow-discrete, overlay 300ms allow-discrete;
}
dialog { translate: 0 24px; }

dialog[open], dialog[open]::backdrop { opacity: 1; }
dialog[open] { translate: 0 0; }

@starting-style {
  dialog[open], dialog[open]::backdrop { opacity: 0; }
  dialog[open] { translate: 0 24px; }
}
```

```html-oculto
<style>button{font:inherit;padding:8px 14px;border:0;border-radius:8px;background:#7c3aed;color:#fff}dialog{border:0;border-radius:14px;padding:20px}dialog::backdrop{background:rgb(15 23 42/60%)}</style>
<button commandfor="m" command="show-modal">Abrir com animação</button><dialog id="m" aria-label="Exemplo"><p>Abri subindo.</p><button commandfor="m" command="close">Fechar</button></dialog>
```

O `@starting-style` é o ponto de partida da entrada. Veja a explicação em [Animações de entrada](/conceitos/animacoes-de-entrada).

> [!atencao] A saída varia
>
> A transição de `overlay`, que mantém o modal por cima enquanto ele some, só funciona no Chrome e no Edge. Nos outros, a entrada anima, e a saída pode ser cortada.

Para uma galeria em tela cheia, o conhecido lightbox, é a mesma receita: um `<dialog>` com a imagem em `object-fit: contain`.
