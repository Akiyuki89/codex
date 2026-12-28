> [!definicao]
>
> Um **sistema de design** é um conjunto de peças visuais e de regras para combiná-las. Botão, campo, cartão e janela são desenhados uma vez e usados em qualquer página, com qualquer tema.

> [!analogia] O guarda-roupa de viagem
>
> Quem sabe viajar leva seis peças **que combinam entre si** e sai com vinte roupas diferentes. Quem não sabe leva vinte conjuntos fechados, e a calça de um não serve com a camisa do outro. Um CSS sem sistema é a segunda mala: grande, pesada e sem nada para vestir.

```animacao
mala-de-viagem-css
```

## Os cinco perigos

| Perigo | O que dá errado | Como resolvemos |
| --- | --- | --- |
| Briga de seletores | Cada ajuste precisa gritar mais alto, até o `!important` | A ordem é decidida uma vez, em camadas |
| Tema repetido | O tema escuro copia todas as regras e esquece três | Os temas trocam decisões, e não regras |
| Peça presa à página | O cartão só fica bem naquela coluna daquela tela | A peça pergunta quanto espaço recebeu |
| Movimento que incomoda | A animação trava o celular ou dá enjoo | Só se move o que é barato, e quem pede sossego recebe |
| Lista pesada | Três mil itens custam caro mesmo fora da vista | O que está longe não é desenhado |

## O que vamos vestir

O painel mostra vasos de uma estufa. Cada um tem nome, bancada, umidade e um botão de regar. Os que estão com sede ficam em destaque.

```html index.html
<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Estufa</title>
  <link rel="stylesheet" href="estilos/estufa.css">
</head>
<body class="pagina pilha">
  <header class="fila">
    <h1>Estufa</h1>
    <label class="campo fila-empurra">Tema
      <select id="tema">
        <option value="">Do aparelho</option>
        <option value="claro">Claro</option>
        <option value="escuro">Escuro</option>
      </select>
    </label>
    <label class="campo">Marca
      <select id="marca">
        <option value="">Folha</option>
        <option value="barro">Barro</option>
      </select>
    </label>
  </header>

  <main>
    <ul class="grade">
      <li>
        <article class="vaso" data-estado="seco">
          <div>
            <h2 class="vaso-nome">Samambaia</h2>
            <p class="vaso-lugar">Bancada 1</p>
            <span class="etiqueta">Com sede</span>
          </div>
          <div class="medidor" role="meter" aria-label="Umidade" aria-valuemin="0" aria-valuemax="100" aria-valuenow="12" style="--nivel: 0.12"></div>
          <button class="botao" type="button" data-regar>Regar</button>
        </article>
      </li>
      <li>
        <article class="vaso">
          <div>
            <h2 class="vaso-nome">Jiboia</h2>
            <p class="vaso-lugar">Bancada 2</p>
            <span class="etiqueta">Tudo bem</span>
          </div>
          <div class="medidor" role="meter" aria-label="Umidade" aria-valuemin="0" aria-valuemax="100" aria-valuenow="70" style="--nivel: 0.7"></div>
          <button class="botao" type="button" data-tipo="vazado" data-regar>Regar</button>
        </article>
      </li>
    </ul>
  </main>

  <button class="botao" type="button" commandfor="novo" command="show-modal">Novo vaso</button>
  <dialog class="janela" id="novo" aria-labelledby="novo-titulo">
    <form class="pilha" method="dialog">
      <h2 id="novo-titulo">Novo vaso</h2>
      <label class="campo">Nome <input name="nome" required maxlength="40"></label>
      <button class="botao" type="submit">Guardar</button>
    </form>
  </dialog>

  <script type="module">
    for (const nome of ['tema', 'marca']) {
      document.getElementById(nome).addEventListener('change', (e) => {
        if (e.target.value) document.documentElement.dataset[nome] = e.target.value
        else delete document.documentElement.dataset[nome]
      })
    }
    document.addEventListener('click', (e) => {
      const medidor = e.target.closest('[data-regar]')?.parentElement.querySelector('.medidor')
      if (!medidor) return
      medidor.style.setProperty('--nivel', 1)
      medidor.setAttribute('aria-valuenow', 100)
    })
  </script>
</body>
</html>
```

Repare no que o HTML **não** diz: nenhuma cor, nenhum tamanho. Ele conta o que cada coisa é (`vaso`, `medidor`) e em que estado está (`data-estado="seco"`). O pouco de script troca dois atributos e rega. A janela abre pelo próprio HTML, com `command`.

## As pastas

```arvore
estufa/
├── index.html
├── package.json
├── estilos/
│   ├── estufa.css  # a ordem das camadas
│   ├── base.css
│   ├── tokens/
│   │   ├── paleta.css  # as tintas
│   │   └── temas.css  # as decisões
│   ├── leiaute/  # como as peças se arrumam
│   ├── componentes/  # as peças
│   └── ajustes.css  # exceções
├── ferramentas/
│   ├── juntar.js  # um arquivo só para publicar
│   └── conferir.js  # vigia as regras do sistema
├── testes/
└── medir/
```

## Preparar

O CSS não precisa de ferramenta nenhuma: abra o `index.html` no navegador e funciona. O Node.js 24 ou mais novo entra para conferir, testar e juntar.

```json package.json
{
  "name": "estufa",
  "private": true,
  "type": "module",
  "engines": { "node": ">=24" },
  "scripts": {
    "juntar": "node ferramentas/juntar.js",
    "conferir": "node ferramentas/conferir.js",
    "test": "node --test testes/*.test.js",
    "medir": "node medir/medir.js"
  },
  "devDependencies": {
    "playwright": "^1.66.1"
  }
}
```

```bash
npm install
npx playwright install chromium
```

## Aonde queremos chegar

Três mil vasos, processador quatro vezes mais lento, a mesma aparência:

| Trabalho do navegador | Folha única comum | Este projeto |
| --- | --- | --- |
| Abrir | cerca de 0,7 s | cerca de 0,5 s |
| Trocar para o tema escuro | mais de 8 s | cerca de 0,2 s |
| Regar os 20 primeiros | cerca de 0,5 s | cerca de 0,1 s |

A primeira versão em camadas abriu **mais devagar** do que a comum. O [artigo de desempenho](/conceitos/muitos-temas-em-css-desempenho) conta por quê e o que mudou.

> [!nao] Começar pelas cores
>
> A paleta é a parte gostosa, e por isso todo mundo começa por ela. Comece pela **ordem das camadas**. Cor se troca numa tarde. Ordem errada se paga em cada ajuste, por anos.

> [!atencao] Leia na ordem
>
> Cada artigo mostra os arquivos inteiros. A página já abre com os primeiros, e vai ganhando roupa.
