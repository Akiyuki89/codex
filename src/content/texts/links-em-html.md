> [!definicao]
>
> O elemento `<a>` cria um **link**. O atributo `href` (*hypertext reference*) diz para onde ele vai.

```html-vivo
<a href="https://www.exemplo.com/cardapio">Ver o cardápio</a>
```

O conteúdo pode ser um texto, uma imagem ou até um cartão inteiro. O que ele não pode ter dentro é outro link nem um botão.

## O texto do link

Quem usa leitor de tela costuma abrir uma **lista só com os links** da página. Fora do contexto, “clique aqui” não diz nada.

> [!nao] Vago
>
> Para ver os preços, `clique aqui`.

> [!sim] Descritivo
>
> Veja a `tabela de preços`.

## Abrir em outra aba

```html
<a href="https://www.exemplo.com" target="_blank">
  Regulamento (abre em outra aba)
</a>
```

O padrão é a **mesma aba**. Assim o botão Voltar funciona, e quem quiser outra aba já sabe como abrir. Reserve o `target="_blank"` para quando sair faria a pessoa perder algo, como um formulário pela metade.

> [!atencao] E o rel noopener?
>
> Navegadores antigos deixavam a página aberta controlar a sua, e por isso se usava `rel="noopener"`. Desde 2021, os principais já aplicam isso sozinhos com `target="_blank"`. Escrever o atributo não faz mal.

## Link ou botão?

### Link

Leva a **outro lugar**: uma página, uma seção, um arquivo.

### Botão

**Faz algo** na página: salvar, abrir um menu, enviar.

---

> [!nao] Link que não vai a lugar nenhum
>
> `<a href="#" onclick="…">` pula para o topo da página e confunde o leitor de tela. Use `<button>`.
