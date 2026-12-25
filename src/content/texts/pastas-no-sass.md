> [!analogia] A cozinha organizada
>
> Panelas de um lado, temperos do outro, talheres na gaveta. Não existe lei que mande assim, mas qualquer pessoa que chega acha a colher.

A estrutura varia com o projeto e com o time. Um bom ponto de partida:

```arvore
src/
├── styles/
│   ├── abstracts/
│   │   ├── _tokens.scss
│   │   ├── _mixins.scss
│   │   └── _index.scss
│   ├── base/
│   │   ├── _reset.scss
│   │   └── _tipografia.scss
│   ├── layout/
│   │   ├── _cabecalho.scss
│   │   └── _rodape.scss
│   ├── components/
│   │   ├── _botao.scss
│   │   └── _formulario.scss
│   └── main.scss
├── dist/
│   └── main.css
└── index.html
```

## O papel de cada pasta

- **abstracts/:** variáveis, funções e mixins. **Não gera CSS** sozinha.
- **base/:** reset, tipografia e estilos dos elementos puros.
- **layout/:** as grandes áreas: cabeçalho, rodapé, grade.
- **components/:** botões, cartões, formulários. Um arquivo para cada.
- **main.scss:** o arquivo principal, que só carrega os outros.
- **dist/:** o CSS gerado. Ninguém edita aqui.

## O arquivo principal

```scss main.scss
@use "base/reset";
@use "base/tipografia";
@use "layout/cabecalho";
@use "layout/rodape";
@use "components/botao";
@use "components/formulario";
```

A ordem é a do CSS final: do mais geral para o mais específico.

> [!atencao] Cada arquivo pede o que usa
>
> Com `@use`, carregar os tokens no `main.scss` **não** os entrega aos outros. O `_botao.scss` precisa do seu próprio `@use "../abstracts"`. Dá uma linha a mais, e fica claro de onde vem cada nome.

## E o padrão 7-1?

É a versão completa dessa ideia: **7 pastas e 1 arquivo**. Soma `pages/` (só de uma página), `themes/` (temas) e `vendors/` (código de terceiros) às quatro de cima.

> [!nao] Sete pastas para três arquivos
>
> Em um site pequeno, `tokens`, `base` e `componentes` em uma pasta só resolvem. Crie a pasta quando a lista começar a incomodar.

> [!dominio] E em projetos com React?
>
> O estilo do componente costuma morar **ao lado do componente**, em um `.module.scss`. Ficam em `styles/` só os abstratos e a base. Veja [Sass com React, Vite e Next.js](/conceitos/sass-no-react-e-no-nextjs).
