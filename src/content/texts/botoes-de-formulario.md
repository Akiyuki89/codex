> [!definicao]
>
> Um formulário aceita três tipos de botão: `submit` **envia**, `reset` **volta aos valores iniciais** e `button` **não faz nada sozinho**.

```html-vivo
<form>
  <label for="cidade">Cidade</label>
  <input id="cidade" name="cidade" value="Santos">
  <button type="submit">Enviar</button>
  <button type="reset">Redefinir</button>
  <button type="button">Usar minha localização</button>
</form>
```

Mude a cidade e clique em **Redefinir**: volta para “Santos”, que é o valor **inicial**, e não para vazio. Nesta demonstração, o envio está desligado.

## button ou input?

`<input type="submit" value="Enviar">` faz o mesmo que `<button>Enviar</button>`. Prefira o `<button>`, porque dentro dele cabem ícones e outros elementos.

> [!atencao] O padrão é submit
>
> Um `<button>` sem `type` dentro do `<form>` **envia o formulário**. É por isso que aquele botão de “mostrar senha” recarrega a página. Escreva `type="button"`.

## Vale a pena ter um botão de limpar?

Quase nunca. Ele fica ao lado do Enviar, e um clique errado apaga tudo o que a pessoa escreveu, sem volta.

## Dois envios no mesmo formulário

```html
<form action="/posts" method="post">
  <!-- campos -->
  <button name="acao" value="publicar">Publicar</button>
  <button name="acao" value="rascunho">Salvar rascunho</button>
</form>
```

Só o botão **clicado** entra nos dados. O servidor lê `acao` e sabe o que fazer.

Se o botão precisa ficar fora do `<form>`, ligue os dois com `form` e o `id` do formulário: `<button form="encomenda">`.

> [!nao] div com clique
>
> Uma `<div onclick>` não recebe foco com Tab, não responde ao Enter e não envia o formulário. O `<button>` faz tudo isso de graça.
