> [!definicao]
>
> Link **interno** leva a uma página do seu site. Link **externo** leva a outro site. O que muda é como o endereço é escrito no `href`.

```html
<!-- Externo: endereço completo -->
<a href="https://www.exemplo.com/pagina">Outro site</a>

<!-- Interno: só o caminho -->
<a href="/contato">Contato</a>
```

> [!nao] Esquecer o protocolo
>
> `href="www.exemplo.com"` não abre o outro site. O navegador procura uma página chamada `www.exemplo.com` **dentro do seu**.

## Os três jeitos de escrever um caminho

Imagine que a página aberta é `https://padaria.com/blog/receita.html`.

| No `href` | Parte de onde | Endereço final |
| --- | --- | --- |
| `/fotos/pao.jpg` | da raiz do site | `/fotos/pao.jpg` |
| `fotos/pao.jpg` | da pasta atual | `/blog/fotos/pao.jpg` |
| `../fotos/pao.jpg` | da pasta de cima | `/fotos/pao.jpg` |

`./fotos/pao.jpg` é igual a `fotos/pao.jpg`: o ponto é a pasta atual.

```animacao
caminho-relativo
```

## Qual usar

- **Com barra no início:** o mais seguro em um site publicado. Funciona igual em qualquer página.
- **Sem barra:** bom para arquivos que andam juntos, como uma página e as suas fotos. Se a página mudar de pasta, o link quebra.

> [!atencao] Barra inicial e arquivo local
>
> Abrindo a página com dois cliques, em `file://`, a barra aponta para a raiz do **seu disco**. Use um servidor local para testar.

## Links externos

Um endereço `https://seu-site.com/contato` também é interno: o que conta é o **domínio**, não a forma de escrever.

- **`rel="nofollow"`:** diz aos buscadores que você não recomenda aquele site.
- **`rel="sponsored"`:** marca link pago.
- **`rel="ugc"`:** marca link escrito por usuários, como em comentários.
