> [!definicao]
>
> Uma **biblioteca de componentes multimarca** é um conjunto de botões, campos e cartões desenhado uma vez e vestido de vários jeitos. A forma é da biblioteca. As cores, os cantos e a letra são de cada marca.

> [!analogia] A máquina de três sorvetes
>
> A sorveteria tem **uma** máquina e três potes de calda. Trocar a calda leva um segundo, e a casquinha sai sempre do mesmo tamanho. Quem compra uma máquina para cada sabor paga três consertos quando uma peça quebra. Aqui a máquina é a biblioteca, e a calda é um mapa do Sass.

```animacao
maquina-de-sorvete-sass
```

## O pedido

Um grupo tem três lojas: **Aurora**, um café amarelo de cantos redondos; **Maré**, uma livraria azul e reta; **Pipoca**, um pet shop rosa em fundo escuro. Hoje cada uma tem uma cópia do CSS. Um conserto no botão precisa ser feito três vezes, e a terceira costuma ser esquecida.

## Os cinco perigos

| Perigo | O que dá errado | Como resolvemos |
| --- | --- | --- |
| Marca incompleta | Falta uma cor, e o CSS sai com um buraco que ninguém vê | Um contrato conferido na compilação |
| Letra ilegível | Texto branco no botão amarelo | O Sass calcula o contraste e escolhe |
| Marca dentro do componente | `@if $marca == 'aurora'` espalhado por todo lado | O componente pede “a cor da marca” e não sabe qual é |
| CSS que incha | Cada marca repete todas as regras | Duas saídas possíveis, medidas |
| Compilação lenta | Salvar o arquivo e esperar | Conta esperta e um compilador que fica ligado |

## A página que vamos vestir

```html index.html
<!doctype html>
<html lang="pt-BR" data-marca="aurora">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width" />
    <title>Três marcas</title>
    <link rel="stylesheet" href="dist/juntas.css" />
  </head>
  <body class="pagina">
    <nav class="navegacao" aria-label="Principal">
      <span class="navegacao__marca">Loja</span>
      <a class="navegacao__item" href="#" aria-current="page">Início</a>
      <a class="navegacao__item" href="#">Pedidos</a>
      <select class="campo__entrada" aria-label="Marca" onchange="document.documentElement.dataset.marca = value">
        <option value="aurora">Aurora</option>
        <option value="mare">Maré</option>
        <option value="pipoca">Pipoca</option>
      </select>
    </nav>
    <main class="grade">
      <h1 class="titulo">Bom dia!</h1>
      <p class="aviso">Entrega grátis até sexta.</p>
      <p class="aviso aviso--perigo">Seu endereço está incompleto.</p>
      <article class="cartao cartao--destaque">
        <h2 class="cartao__nome">Cesta da semana</h2>
        <span class="etiqueta">Novo</span>
        <span class="cartao__preco">R$ 49,90</span>
        <button class="botao botao--principal">Comprar</button>
      </article>
      <article class="cartao">
        <h2 class="cartao__nome">Assinatura</h2>
        <span class="cartao__preco">R$ 29,90 por mês</span>
        <button class="botao botao--contorno">Ver detalhes</button>
        <button class="botao botao--perigo">Cancelar</button>
      </article>
      <form class="cartao">
        <label class="campo">
          CEP
          <input class="campo__entrada" value="0131" aria-invalid="true" aria-describedby="erro-cep" />
        </label>
        <span class="campo__erro" id="erro-cep">Faltam números.</span>
      </form>
    </main>
  </body>
</html>
```

O HTML não diz nada sobre aparência. O seletor troca `data-marca`, e a página inteira muda de roupa.

## As pastas

```arvore
tres-marcas/
├── index.html
├── package.json
├── src/
│   ├── nucleo/  # contas e regras, sem escrever CSS
│   ├── marcas/  # um mapa por marca
│   ├── _tema.scss  # a porta entre marca e componente
│   ├── componentes/
│   ├── _biblioteca.scss  # o que se vê de fora
│   └── saidas/  # as folhas que serão publicadas
├── ferramentas/
│   └── construir.js
├── testes/
└── medir/
```

## Preparar

```json package.json
{
  "name": "tres-marcas",
  "private": true,
  "type": "module",
  "engines": { "node": ">=24" },
  "scripts": {
    "construir": "node ferramentas/construir.js",
    "test": "node --test testes/*.test.js",
    "medir": "node medir/medir.js"
  },
  "devDependencies": {
    "playwright": "^1.66.1",
    "sass": "^2.3.0",
    "sass-embedded": "^2.3.0"
  }
}
```

```bash
npm install
npx playwright install chromium
npm run construir
```

Há dois pacotes do Sass de propósito. O `sass` é escrito em JavaScript. O `sass-embedded` traz o compilador já pronto para o processador. Eles geram o mesmo CSS, e o [artigo de desempenho](/conceitos/tres-marcas-em-sass-desempenho) mostra quando cada um ganha.

## Aonde queremos chegar

| Pergunta | Primeira ideia | Este projeto |
| --- | --- | --- |
| Linhas para criar uma marca | Uma cópia do CSS inteiro | 7 valores num mapa |
| 30 marcas numa folha só | 85 KB | 17 KB |
| Ajustar 300 cores até ficarem legíveis | cerca de 0,5 s | cerca de 0,1 s |

O projeto usa Sass 2.3. Se você vem da versão 1, veja [o que mudou](/conceitos/migrar-para-o-sass-2).

> [!atencao] Leia na ordem
>
> Cada artigo mostra arquivos inteiros. No fim, abra o `index.html`, troque a marca no menu e veja as três lojas saindo da mesma máquina.
