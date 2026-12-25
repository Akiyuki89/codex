## O que é?

> [!definicao]
>
> O **React Router** é uma biblioteca de rotas para React. Ele decide **qual componente aparece** de acordo com o endereço no navegador.

O React sozinho não sabe o que é uma página. Em um **SPA** (aplicação de página única), existe um só HTML, e trocar de tela é trocar de componente. Sem um roteador, o endereço não muda, o botão Voltar sai do site e ninguém consegue enviar o link de um produto.

```animacao
rota-troca-so-o-miolo
```

## Como funciona

```fluxo
A pessoa clica em um link
O endereço muda, sem recarregar
O roteador procura a rota
O componente dela aparece
```

## O que ele oferece

- **Rotas aninhadas:** o menu fica parado, e só o conteúdo muda.
- **Rotas dinâmicas:** `/produtos/:id` atende a todos os produtos.
- **Navegação por código:** ir para outra tela depois de salvar, por exemplo.
- **Dados por rota:** carregar o que a tela precisa antes de mostrá-la.
- **Telas de erro:** cada parte trata a própria falha.

## A URL também é estado

Filtro, página atual, aba aberta e termo de busca cabem no endereço. Assim, a pessoa pode atualizar, voltar e compartilhar o link sem perder nada.

```text
/pedidos?status=pendente&pagina=2
```

## Eu preciso dele?

| Projeto | Rotas |
| --- | --- |
| SPA com Vite | React Router é a escolha mais comum |
| Next.js | Já tem rotas próprias, por pastas. Não use os dois |
| Uma tela só | Não precisa |
