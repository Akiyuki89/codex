> [!analogia] O adesivo na geladeira
>
> `relative` diz "a geladeira sou eu". `absolute` é o adesivo, colado a tantos centímetros do canto **dela**. Sem ninguém dizendo que é a geladeira, o adesivo vai parar na parede da cozinha.

```html-vivo tailwind
<div class="relative w-56 rounded-xl bg-slate-200 p-6">
  Caixa de entrada
  <span class="absolute -top-2 -right-2 rounded-full bg-red-700 px-2 py-0.5
    text-sm font-bold text-white">
    3 <span class="sr-only">mensagens novas</span>
  </span>
</div>
```

## O mapa

| Classe | Faz |
| --- | --- |
| `relative` | Vira a referência dos filhos |
| `absolute top-0 right-0` | Canto superior direito do pai |
| `absolute inset-0` | Cobre o pai inteiro |
| `fixed bottom-4 right-4` | Preso na tela |
| `sticky top-0` | Rola até o topo e gruda |
| `z-10`, `z-50` | Quem fica por cima |

## Um cabeçalho que gruda

```html-vivo tailwind altura=220
<div class="h-48 overflow-y-auto rounded-md border border-slate-400" tabindex="0" role="region" aria-label="Exemplo com rolagem">
  <div class="sticky top-0 bg-slate-900 p-3 text-white">Eu fico aqui</div>
  <p class="p-3">Role esta caixa.</p>
  <p class="p-3">O título continua no topo.</p>
  <p class="p-3">Ele só sai quando a caixa acabar.</p>
  <p class="p-3">Fim.</p>
</div>
```

> [!atencao] `sticky` que não gruda
>
> Quase sempre é um `overflow-hidden` ou `overflow-auto` em algum elemento em volta. Ele gruda dentro **dessa** caixa. Troque por `overflow-clip`, quando a ideia era só cortar.

> [!nao] `z-[99999]`
>
> Se `z-50` não basta, o problema é outro contexto de empilhamento. Veja [z-index](/conceitos/z-index-e-empilhamento). Para janelas e menus, `<dialog>` e `popover` já ficam por cima de tudo.
