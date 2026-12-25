## O problema

O título da aba, a descrição para buscadores e as folhas de estilo ficam no `<head>`. O componente fica no `<body>`. Durante anos foi preciso um efeito ou a biblioteca `react-helmet` para ligar os dois.

> [!definicao]
>
> Desde o **React 19**, você escreve `<title>`, `<meta>` e `<link>` **dentro do componente**, e o React os leva para o `<head>`.

## Como usar

```tsx
interface Artigo {
  titulo: string;
  resumo: string;
  url: string;
  texto: string;
}

export function PaginaDoArtigo({ artigo }: { artigo: Artigo }) {
  return (
    <article>
      <title>{artigo.titulo}</title>
      <meta name="description" content={artigo.resumo} />
      <link rel="canonical" href={artigo.url} />

      <h1>{artigo.titulo}</h1>
      <p>{artigo.texto}</p>
    </article>
  );
}
```

Quando a página sai da tela, essas tags saem junto. Funciona no navegador, na renderização no servidor e com Server Components.

> [!atencao] O título precisa ser um texto só
>
> `<title>Pedido {numero}</title>` passa **dois** filhos ao `title`, e o título da aba sai **vazio**. O aviso só aparece na renderização no servidor. Monte o texto antes, com uma template string:

```tsx
function PaginaDoPedido({ numero }: { numero: number }) {
  return <title>{`Pedido ${numero}`}</title>;
}
```

> [!nao] Dois títulos ao mesmo tempo
>
> Se dois componentes renderizam `<title>`, os dois vão para o `<head>`. O React não escolhe por você.

## Quando não usar

- **No Next.js:** use o objeto `metadata` ou a função `generateMetadata`. Eles juntam os dados do layout e da página e evitam repetição.
- **Em um site só no navegador:** lembre que o robô que não executa JavaScript recebe o `index.html` sem essas tags. Para ser bem encontrado, a página precisa sair pronta do servidor ou do build.
