> [!definicao]
>
> Em uma página que muda de tela **sem recarregar**, o endereço precisa acompanhar, para dar para copiar o link e usar o botão Voltar. A **History API** permite mexer no endereço e no histórico.

> [!analogia] O livro com marcadores
>
> Cada tela é uma página do livro. `pushState` **vira a página** e deixa um marcador na anterior. `replaceState` **cola uma folha por cima** da atual: voltar não a encontra. E, quando alguém volta pelo marcador, o `popstate` grita "**voltaram!**" para você mostrar a página certa.

```animacao
livro-com-marcadores-js
```

## Uma navegação completa

```html rotas.html
<nav><a href="/uva">Uva</a> <a href="/coco">Coco</a></nav>
<h1 id="tela">Início</h1>
<script>
  function desenhar() {
    tela.textContent = { '/uva': 'Uva', '/coco': 'Coco' }[location.pathname] ?? 'Início'
    console.log(location.pathname, '→', tela.textContent)
  }

  document.querySelector('nav').addEventListener('click', (e) => {
    const link = e.target.closest('a')
    if (!link || e.ctrlKey || e.metaKey) return
    e.preventDefault()
    history.pushState({}, '', link.href)
    desenhar()
  })

  addEventListener('popstate', desenhar)
</script>
```

Clicando em Uva, em Coco, e depois Voltar, Voltar, Avançar:

```text saída
/uva → Uva
/coco → Coco
/uva → Uva
/rotas.html → Início
/uva → Uva
```

A página carregou **uma vez só**. Repare que `pushState` não dispara `popstate`: por isso `desenhar()` é chamado nos dois lugares.

O teste de `ctrlKey` deixa funcionar o "abrir em outra aba". Quem esquece irrita muita gente.

## push ou replace?

| Situação | Use |
| --- | --- |
| Foi para outra tela | `pushState` |
| Mudou um filtro ou a ordem da lista | `replaceState` |
| Cada letra digitada na busca | `replaceState` |
| Depois de entrar na conta | `replaceState` |

Regra de bolso: a pessoa esperaria que **Voltar** desfizesse isto?

## O que mais uma troca de tela precisa

1. Mudar `document.title`.
2. Mover o **foco** para o título novo, ou quem usa leitor de tela não percebe a mudança.
3. Rolar para o topo, e **devolver** a rolagem ao voltar.

É bastante coisa. Por isso se usa um roteador pronto, como o do React Router ou do Next.js.

> [!nao] A sucessora
>
> A **Navigation API** (`navigation.addEventListener('navigate', …)`) trata links, formulários e Voltar em um lugar só. Ela é mais nova: confira a compatibilidade antes de depender dela.

> [!atencao] Recarregar em /uva dá 404
>
> O endereço `/uva` só existe no seu JavaScript. Se a pessoa recarrega, o **servidor** recebe o pedido e não conhece esse arquivo. Configure-o para responder com o `index.html` nessas rotas.
