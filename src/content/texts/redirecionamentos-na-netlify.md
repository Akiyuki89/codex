> [!definicao]
>
> Uma **regra de redirecionamento** diz o que fazer quando alguém pede um endereço. Ela pode **mandar a pessoa para outro lugar** ou **entregar outro conteúdo** sem que ela perceba.

> [!analogia] O porteiro do prédio
>
> "O doutor mudou para a sala 12, **vá lá**": isso é um redirecionamento. "Espere aqui que eu **trago** o papel": isso é uma reescrita. Nos dois casos você é atendido; em um deles, nem saiu do lugar.

```animacao
porteiro-do-predio-netlify
```

## O F5 que dá 404

Crie o arquivo `_redirects` na pasta `public` do Vite. O build copia o arquivo para `dist`:

```text web/public/_redirects
/*    /index.html   200
```

Leia assim: "qualquer endereço, entregue o `index.html`, com status 200". Testado no servidor local da Netlify, o pedido por `/sobre` respondeu **200** com a página do app.

Quem prefere tudo em um lugar escreve a mesma regra no [netlify.toml](/conceitos/netlify-toml).

## Esconder a API atrás do site

```text web/public/_redirects
/api/*    https://api.recados.exemplo.com/:splat   200
/*        /index.html                              200
```

O `:splat` é o pedaço que o `*` pegou. O navegador pede `/api/recados`, a Netlify busca em `https://api.recados.exemplo.com/recados` e devolve. Para o navegador, é tudo o mesmo site, e **não há CORS**.

O proxy espera a resposta por até 26 segundos.

## Mudar de endereço para sempre

```text
/blog/*   /artigos/:splat   301
```

| Status | Significa |
| --- | --- |
| `200` | Entregue isto, sem mudar o endereço |
| `301` | Mudou para sempre |
| `302` | Mudou por enquanto |
| `404` | Mostre esta página de erro |

## A ordem importa

A Netlify lê de cima para baixo e usa **a primeira** regra que combina. Se `/*` vier antes de `/api/*`, a API nunca será chamada.

> [!sim] Regras específicas em cima
>
> Primeiro `/api/*`, depois `/*`. O caso geral fecha a lista.

> [!nao] Criar `_redirects` na raiz do repositório
>
> Ele precisa estar na pasta **publicada**. No Vite, isso quer dizer dentro de `public/`.

> [!atencao] A regra de SPA esconde erros
>
> Um arquivo JavaScript que não existe também recebe o `index.html`, com status 200. No teste, pedir `/nao-existe.js` devolveu HTML. O sintoma no console é "Unexpected token '<'": o navegador esperava código e recebeu uma página.
