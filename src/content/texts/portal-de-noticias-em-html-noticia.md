> [!definicao]
>
> A mesma notícia tem **três leitores**: a pessoa que olha, a pessoa que escuta e o programa que cataloga. Um HTML bem marcado atende os três com o mesmo texto.

> [!analogia] O embrulho do correio
>
> Por fora do pacote há uma etiqueta: remetente, destino, conteúdo, peso. O carteiro **não abre a caixa** para saber para onde levar. Os dados estruturados são essa etiqueta. A notícia é o que está dentro, e as duas coisas têm de combinar.

```animacao
etiqueta-do-pacote-html
```

## A página

```html moldes/paginas/noticia.html
<!doctype html>
<html lang="pt-BR">
<head>
{{>cabeca}}
</head>
<body>
{{>topo}}
<main id="conteudo" tabindex="-1">
  <article class="noticia">
    <header>
      <p class="editoria">{{editoria}}</p>
      <h1>{{titulo}}</h1>
      <p class="resumo">{{resumo}}</p>
      <p class="quando">Por {{autor}}, <time datetime="{{publicadaEm}}">{{quando}}</time></p>
    </header>
    {{#foto}}
    <figure>
      {{>foto}}
      <figcaption>Foto ilustrativa do Portal do Bairro</figcaption>
    </figure>
    {{/foto}}

    {{#corpo}}
      {{#paragrafo}}<p>{{.}}</p>{{/paragrafo}}
      {{#subtitulo}}<h2>{{.}}</h2>{{/subtitulo}}
      {{#citacao}}
      <figure class="citacao">
        <blockquote><p>{{texto}}</p></blockquote>
        <figcaption>{{autor}}</figcaption>
      </figure>
      {{/citacao}}
      {{#tabela}}
      <div class="rolavel" role="region" aria-labelledby="tabela-titulo" tabindex="0">
        <table>
          <caption id="tabela-titulo">{{titulo}}</caption>
          <thead><tr>{{#colunas}}<th scope="col">{{.}}</th>{{/colunas}}</tr></thead>
          <tbody>
            {{#linhas}}<tr><th scope="row">{{nome}}</th>{{#valores}}<td>{{.}}</td>{{/valores}}</tr>{{/linhas}}
          </tbody>
        </table>
      </div>
      {{/tabela}}
    {{/corpo}}

    <button type="button" popovertarget="compartilhar">Compartilhar</button>
    <div popover id="compartilhar">
      <h2>Compartilhar</h2>
      <ul>
        <li><a href="https://wa.me/?text={{enderecoCodificado}}">WhatsApp</a></li>
        <li><a href="mailto:?subject={{tituloCodificado}}&amp;body={{enderecoCodificado}}">E-mail</a></li>
      </ul>
    </div>
  </article>

  <section aria-labelledby="titulo-comentarios">
    <h2 id="titulo-comentarios">Comentários ({{quantos}})</h2>
    {{#comentarios}}
    <article class="comentario">
      <h3>{{nome}}</h3>
      <p>{{mensagem}}</p>
    </article>
    {{/comentarios}}
    {{>comentar}}
  </section>
</main>
{{>rodape}}
</body>
</html>
```

O que olhar neste arquivo:

- **`<article>` com `<header>` próprio.** O cabeçalho da notícia não é o cabeçalho do site.
- **`<figure>`** une a coisa à legenda. Vale para foto e para citação: o `<figcaption>` diz de quem é a fala.
- **`<section aria-labelledby>`** transforma os comentários num marco com nome, que o leitor de tela lista.
- **Um `<h1>` só**, e depois `<h2>` e `<h3>` em ordem.

## A tabela que se explica

Quem escuta “23h40” no meio de uma tabela precisa saber de qual linha e de qual coluna. É para isso que serve o `scope`:

| No HTML | O leitor de tela diz |
| --- | --- |
| `<td>` sem cabeçalhos | “23h40” |
| `<th scope="col">` e `<th scope="row">` | “10 Centro, Última, 23h40” |

O `<caption>` é o título da tabela, anunciado antes de entrar nela. Em volta, uma caixa com rolagem lateral recebe foco (`tabindex="0"`), para que o teclado também consiga empurrá-la no celular.

## Compartilhar sem script

`popovertarget` liga o botão à janela. O navegador cuida do resto:

- abre e fecha com Enter, Espaço ou toque;
- fecha com Esc ou com um clique fora;
- **devolve o foco ao botão**;
- põe a janela por cima de tudo, sem briga de `z-index`.

Há poucos anos, isso eram cem linhas de JavaScript, e quase sempre faltava a parte do foco.

## A cabeça da página

```html moldes/partes/cabeca.html
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{{#temErros}}Erro: {{/temErros}}{{titulo}} | Portal do Bairro</title>
<meta name="description" content="{{descricao}}">
<link rel="canonical" href="{{endereco}}">
<meta property="og:title" content="{{titulo}}">
<meta property="og:description" content="{{descricao}}">
<meta property="og:type" content="{{tipo}}">
{{#imagemSocial}}<meta property="og:image" content="{{.}}">{{/imagemSocial}}
<style>{{{estilo}}}</style>
<script type="module" src="/publico/melhorias.js"></script>
{{#dadosEstruturados}}<script type="application/ld+json">{{{.}}}</script>{{/dadosEstruturados}}
```

| Linha | Para quem é |
| --- | --- |
| `charset` | O navegador, antes de ler qualquer acento |
| `title` e `description` | A aba e o resultado de busca |
| `canonical` | O buscador, quando a mesma página tem dois endereços |
| `og:` | O cartão que aparece ao colar o link numa conversa |
| `application/ld+json` | O buscador, em forma de dados |

O estilo vai **dentro** da página. São uns 4 KB, e isso poupa uma viagem inteira até o servidor antes da primeira pintura.

## O perigo escondido no JSON

`dadosDaNoticia` escreve um JSON dentro de um `<script>`. Um título com o texto `</script>` fecharia a etiqueta no meio, e o que viesse depois viraria página. Trocar `<` por `\u003c` resolve: para o JSON é o mesmo sinal, e para o HTML não é nada.

> [!nao] Dados que não batem com a página
>
> Declarar uma nota cinco estrelas que ninguém deu, ou uma data mais nova que a verdadeira, quebra as regras dos buscadores e pode tirar o destaque do site. A etiqueta descreve o que está na caixa.

> [!atencao] Estruturar não garante destaque
>
> Os dados tornam a notícia **elegível** a aparecer com foto e data. Quem decide é o buscador. Antes de publicar, passe a página pelo teste de resultados avançados do Google. Não fizemos isso aqui, porque ele precisa de um endereço público.
