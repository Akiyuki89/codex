> [!definicao]
>
> **Next.js** é um **framework** para criar sites e sistemas com [React](/conceitos/o-que-e-o-react). Framework é um conjunto de peças que já vem montado e com regras: onde ficam as páginas, como buscar dados, como publicar.

> [!analogia] O cozinheiro e o restaurante
>
> O React é um **ótimo cozinheiro**: você descreve o prato, ele monta. Mas um cozinheiro sozinho não é um restaurante. Faltam a cozinha, o salão, os garçons, o cardápio na porta e a despensa. O Next.js é o **restaurante inteiro** em volta dele. Guarde esta imagem: na trilha toda, a **cozinha** será o servidor e a **mesa** será o navegador do cliente.

```animacao
cozinheiro-e-restaurante-nextjs
```

## O que falta no React sozinho

React desenha telas. Um site de verdade precisa de mais:

| Você precisa de | React sozinho | Next.js |
| --- | --- | --- |
| Várias páginas, cada uma com seu endereço | Instalar um roteador | Pasta vira endereço |
| Página pronta já no servidor | Montar um servidor | É o padrão |
| Buscar dados do banco | Criar uma API à parte | O componente busca direto |
| Guardar resultado para não repetir trabalho | Outra biblioteca | [Cache](/conceitos/use-cache) incluído |
| Imagens e fontes leves | Na mão | [`next/image`](/conceitos/next-image) e [`next/font`](/conceitos/next-font) |

## A primeira diferença que você vê

Um React comum manda ao navegador uma página **quase vazia**, e o JavaScript monta tudo depois. O Next.js manda o texto **já escrito**. Esta é uma página inteira:

```tsx app/page.tsx
export default function Page() {
  const pratos = ["Moqueca", "Feijoada", "Tapioca"];

  return (
    <main>
      <h1>Cardápio de hoje</h1>
      <ul>
        {pratos.map((prato) => (
          <li key={prato}>{prato}</li>
        ))}
      </ul>
    </main>
  );
}
```

Peça a página pelo terminal, sem navegador e sem JavaScript, e procure os pratos:

```bash
curl -s http://localhost:3000 | grep -o "<li>[^<]*</li>"
```

```text
<li>Moqueca</li>
<li>Feijoada</li>
<li>Tapioca</li>
```

Os pratos estão no HTML. Quem tem internet lenta lê antes, e o buscador lê também. As duas formas de montar a página estão comparadas em [SSR e CSR](/conceitos/ssr-e-csr).

## Quando usar

> [!sim] Combina com
>
> Lojas, blogs, portais, páginas que precisam aparecer no Google, sistemas com banco de dados e login, e qualquer projeto em que o front-end e um pedaço do back-end moram juntos.

> [!nao] Talvez seja demais
>
> Uma ferramenta interna que é uma tela só, um componente para colocar dentro de outro site, ou um time que já tem servidor pronto e quer apenas os arquivos do React. Nesses casos, React com Vite resolve com menos peças.

## App Router e Pages Router

O Next.js tem **dois** jeitos de organizar páginas. O antigo usa a pasta `pages/`. O atual usa a pasta `app/` e se chama [App Router](/conceitos/app-router). Esta trilha usa o atual.

Quando achar um tutorial com `getServerSideProps` ou `pages/_app.js`, você está lendo sobre o antigo. Ele ainda funciona, e há [um artigo para entendê-lo](/conceitos/pages-router).

## O que saber antes

Você precisa de HTML, um pouco de JavaScript e o básico de React: componentes, props e estado. Se algum desses nomes soa estranho, passe antes pela [trilha de React](/tecnologias/react).

> [!atencao] Muda rápido
>
> O Next.js lança versões grandes com frequência, e vídeos de um ano atrás já ensinam coisa que mudou. Esta trilha foi escrita e testada na versão **16.5**, com React 19. Antes de copiar um código da internet, confira a versão dele.
