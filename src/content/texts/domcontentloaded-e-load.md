> [!definicao]
>
> Abrir uma página leva tempo, e o navegador avisa em etapas. **`DOMContentLoaded`**: o HTML foi lido, e todos os elementos existem. **`load`**: chegou **tudo**, inclusive imagens.

> [!analogia] A loja de manhã
>
> Primeiro as **prateleiras** ficam de pé: já dá para trabalhar. Só mais tarde chegam os **quadros** da parede. Quem espera pelos quadros para abrir a porta perde meia manhã de clientes.

```animacao
loja-de-manha-js
```

## A ordem

```html ordem.html
<script>
  const ver = (t) => console.log(t.padEnd(18), document.readyState, '| botão existe?', !!document.querySelector('button'))

  ver('script no topo')
  document.addEventListener('DOMContentLoaded', () => ver('DOMContentLoaded'))
  addEventListener('load', () => ver('load'))
</script>
<script type="module">
  ver('módulo')
</script>
<button>ok</button>
<img src="foto.svg" alt="">
```

```text saída
script no topo     loading | botão existe? false
módulo             interactive | botão existe? true
DOMContentLoaded   interactive | botão existe? true
load               complete | botão existe? true
```

O script comum do topo rodou **antes** de o botão existir. O módulo esperou sozinho. Por isso, hoje, você quase não precisa escrever `DOMContentLoaded`.

## E se eu chegar tarde?

Um código carregado depois pode perder o aviso. Confira o estado:

```js
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', iniciar)
} else {
  iniciar()
}
```

## Qual momento para quê

| Precisa de | Espere |
| --- | --- |
| Achar elementos, ligar ouvintes | Nada, com `defer` ou módulo |
| Medir uma imagem | O `load` **dela**, ou `await img.decode()` |
| Medir texto com fonte própria | `await document.fonts.ready` |
| Tudo pronto mesmo | `load` da janela |

## Ao sair

```js
function avisar(e) {
  e.preventDefault()
}
// ligar só enquanto houver algo não salvo
campo.addEventListener('input', () => addEventListener('beforeunload', avisar))
formulario.addEventListener('submit', () => removeEventListener('beforeunload', avisar))
```

O navegador mostra a pergunta com as palavras **dele**. Você não escolhe o texto.

> [!nao] Voltar pode não carregar de novo
>
> Ao apertar Voltar, o navegador costuma mostrar a página **congelada** de antes, sem `load`. Quem precisa atualizar algo ouve `pageshow` e olha `event.persisted`.

> [!atencao] Não conte com o fim
>
> No celular, o sistema fecha o navegador sem avisar, e `beforeunload` e `unload` muitas vezes não rodam. Salve aos poucos, ou quando a página ficar escondida (`visibilitychange`).
