> [!definicao]
>
> O **Portal do Bairro** publica notícias para qualquer pessoa: quem lê num celular antigo, quem usa um leitor de tela, quem não consegue usar o mouse e quem está com a internet no fim.

> [!analogia] A rampa da biblioteca
>
> A biblioteca trocou os três degraus da entrada por uma rampa. Ela foi feita para a cadeira de rodas. No primeiro dia, passaram por ali um **carrinho de bebê, uma mala e um senhor de bengala**. Ninguém perdeu nada com a troca. HTML bem escrito é essa rampa.

```animacao
rampa-da-biblioteca-html
```

## Os cinco perigos

| Perigo | O que dá errado | Como resolvemos |
| --- | --- | --- |
| Página muda | O leitor de tela lê “clicável, clicável, imagem” | Cada parte usa a etiqueta que diz o que ela é |
| Peso | A foto de 1 MB aparece num quadro de 390 pixels | Três tamanhos e formatos modernos, e o navegador escolhe |
| Tela que pula | A notícia desce quando você ia tocar nela | O espaço é reservado antes de a foto chegar |
| Formulário que perde texto | Um erro apaga o comentário inteiro | A página volta preenchida e diz o que corrigir |
| Código no comentário | Alguém publica um *script* disfarçado de opinião | Todo texto de fora é trocado por texto inofensivo |

## O caminho de uma página

**Do pedido à leitura**

```fluxo
O navegador pede /noticia/onibus-eletrico
O servidor junta a notícia com o molde e devolve HTML pronto
O navegador já mostra o texto, sem esperar mais nada
Só então chegam a foto, no tamanho certo, e as melhorias
```

## As pastas

```arvore
portal/
├── package.json
├── conteudo/
│   └── noticias.json  # o que aconteceu no bairro
├── moldes/
│   ├── paginas/  # capa, notícia, busca
│   └── partes/  # topo, cartão, foto, formulário…
├── publico/
│   ├── estilo.css
│   └── melhorias.js  # opcional para quem lê
├── src/
│   ├── regras/
│   │   └── comentario.js
│   ├── infra/
│   │   └── comentarios-em-arquivo.js
│   ├── moldes.js  # preenche as lacunas
│   ├── portal.js  # monta cada página
│   └── servidor.js  # encaixa as peças e atende
├── ferramentas/
│   └── imagens.js
├── testes/
└── medir/
```

## O conteúdo

As notícias são dados, sem nenhuma etiqueta de HTML dentro. Assim, a mesma notícia pode virar cartão, página inteira ou resultado de busca.

```json conteudo/noticias.json
[
  {
    "slug": "ponte-reabre", "editoria": "Cidade", "autor": "Rosa Lima", "publicadaEm": "2026-12-27T07:30:00-03:00",
    "titulo": "Ponte de ferro reabre depois de dois anos",
    "resumo": "Pedestres e bicicletas já podem atravessar. Carros voltam em março.",
    "foto": { "nome": "ponte", "alt": "Ponte de ferro sobre um rio, com barcos de pesca parados na margem" },
    "corpo": [
      { "paragrafo": "A ponte ganhou piso novo, corrimão dos dois lados e luz de baixo consumo." },
      { "paragrafo": "As obras custaram menos que o previsto, e o dinheiro que sobrou vai para as calçadas." },
      { "citacao": { "texto": "Meu avô atravessava aqui para trabalhar. Hoje trouxe minha neta.", "autor": "Lúcia, moradora da margem direita" } }
    ]
  },
  {
    "slug": "horta-na-escola", "editoria": "Educação", "autor": "Davi Rocha", "publicadaEm": "2026-12-26T08:30:00-03:00",
    "titulo": "Alunos trocam a cantina por uma horta",
    "resumo": "Metade do almoço da escola municipal agora sai do quintal.",
    "foto": { "nome": "escola", "alt": "Pátio de escola com uma horta em canteiros de madeira" },
    "corpo": [
      { "paragrafo": "São quarenta canteiros cuidados por turmas do quarto ao nono ano." },
      { "paragrafo": "A merendeira escolhe o cardápio com as crianças toda sexta-feira." }
    ]
  },
  {
    "slug": "feira-noturna", "editoria": "Cidade", "autor": "Rosa Lima", "publicadaEm": "2026-12-25T09:30:00-03:00",
    "titulo": "Feira de rua passa a funcionar também à noite",
    "resumo": "Nova turma de barracas abre às quintas, das 18h às 22h.",
    "foto": { "nome": "feira", "alt": "Barracas coloridas de uma feira de rua vistas do alto" },
    "corpo": [
      { "paragrafo": "Trinta barracas foram sorteadas entre moradores do bairro." },
      { "paragrafo": "A prefeitura vai avaliar o barulho depois de três meses." }
    ]
  },
  {
    "slug": "time-sobe", "editoria": "Esporte", "autor": "Joana Prado", "publicadaEm": "2026-12-24T07:30:00-03:00",
    "titulo": "Time do bairro sobe de divisão pela primeira vez",
    "resumo": "O gol saiu aos 47 do segundo tempo, de cabeça.",
    "foto": { "nome": "estadio", "alt": "Arquibancada cheia de um estádio pequeno ao entardecer" },
    "corpo": [
      { "paragrafo": "O estádio tinha pouco mais de quatro mil pessoas, e ninguém foi embora no intervalo." },
      { "paragrafo": "O elenco volta aos treinos em janeiro." }
    ]
  },
  {
    "slug": "biblioteca-aberta", "editoria": "Cultura", "autor": "Davi Rocha", "publicadaEm": "2026-12-23T08:30:00-03:00",
    "titulo": "Biblioteca infantil abre no fim de semana",
    "resumo": "Horário novo atende quem trabalha de segunda a sexta.",
    "foto": { "nome": "biblioteca", "alt": "Estante de livros infantis ao lado de uma janela grande" },
    "corpo": [
      { "paragrafo": "Aos sábados e domingos, as portas abrem às 9h e fecham às 17h." },
      { "paragrafo": "Há hora da história às 10h, com lugar para trinta crianças." }
    ]
  },
  {
    "slug": "onibus-eletrico", "editoria": "Cidade", "autor": "Joana Prado", "publicadaEm": "2026-12-22T09:30:00-03:00",
    "titulo": "Primeiros ônibus elétricos começam a rodar",
    "resumo": "São doze veículos em três linhas, com viagem mais silenciosa.",
    "foto": { "nome": "onibus", "alt": "Ônibus elétrico azul parado em um terminal coberto" },
    "corpo": [
      { "paragrafo": "Cada veículo roda cerca de 250 quilômetros antes de voltar à tomada." },
      { "paragrafo": "As outras linhas trocam de ônibus até o fim do ano que vem." },
      { "subtitulo": "Horários das linhas novas" },
      { "tabela": {
        "titulo": "Primeira e última viagem de cada linha, em dias úteis",
        "colunas": ["Linha", "Primeira", "Última"],
        "linhas": [
          { "nome": "10 Centro", "valores": ["5h10", "23h40"] },
          { "nome": "22 Hospital", "valores": ["4h50", "0h20"] },
          { "nome": "31 Praia", "valores": ["6h00", "22h00"] }
        ]
      } }
    ]
  },
  {
    "slug": "chuva-forte", "editoria": "Tempo", "autor": "Rosa Lima", "publicadaEm": "2026-12-21T07:30:00-03:00",
    "titulo": "Chuva forte deve durar até sexta",
    "resumo": "Defesa Civil pede atenção em ruas perto do rio.",
    "foto": { "nome": "chuva", "alt": "Rua de paralelepípedos molhada, com guarda-chuvas ao fundo" },
    "corpo": [
      { "paragrafo": "O nível do rio subiu quarenta centímetros desde domingo." },
      { "paragrafo": "Quem mora em área de risco deve ligar para 199." }
    ]
  },
  {
    "slug": "teatro-de-graca", "editoria": "Cultura", "autor": "Davi Rocha", "publicadaEm": "2026-12-20T08:30:00-03:00",
    "titulo": "Teatro municipal terá sessões de graça",
    "resumo": "Os ingressos saem uma hora antes, na bilheteria.",
    "foto": { "nome": "teatro", "alt": "Fachada de um teatro antigo iluminada à noite" },
    "corpo": [
      { "paragrafo": "Cada pessoa pode retirar dois ingressos por sessão." },
      { "paragrafo": "Há sessão com intérprete de Libras no primeiro domingo do mês." }
    ]
  }
]
```

O campo `alt` descreve a foto para quem não a vê. Ele mora junto da foto, e não no molde, porque quem sabe o que ela mostra é a redação.

## Preparar

Você precisa do Node.js 24 ou mais novo.

```json package.json
{
  "name": "portal",
  "private": true,
  "type": "module",
  "engines": { "node": ">=24" },
  "scripts": {
    "imagens": "node ferramentas/imagens.js",
    "start": "node src/servidor.js",
    "test": "node --test testes/*.test.js",
    "medir": "node medir/medir.js"
  },
  "devDependencies": {
    "axe-core": "^4",
    "html-validate": "^10",
    "playwright": "^1.66.1",
    "sharp": "^0"
  }
}
```

```bash
npm install
npx playwright install chromium
npm run imagens
npm start
```

Nenhuma dessas quatro ferramentas vai para o site: elas geram fotos, controlam um navegador nos testes e procuram falhas.

## Aonde queremos chegar

A mesma capa, com as mesmas oito notícias, num celular simulado com rede 4G ruim:

| Medida | Versão comum | Este projeto |
| --- | --- | --- |
| Peso para abrir | 8,3 MB | 174 KB |
| Tempo até a maior parte aparecer (LCP) | 32 s | 1,1 s |
| Chegar à primeira notícia pelo teclado | impossível | 11 toques em Tab |
| Falhas no verificador de acessibilidade | 5 tipos | nenhuma |

[No último artigo](/conceitos/portal-de-noticias-em-html-desempenho-e-entrega) você repete a medição.

> [!nao] Acessibilidade no fim
>
> Deixar para “passar o verificador antes de publicar” custa caro, porque quase tudo nasce da escolha da etiqueta. Trocar uma `<div>` clicável por um `<a>` depois de pronta mexe no estilo, no código e nos testes. No começo, custa o mesmo digitar um ou outro.

> [!atencao] Leia na ordem
>
> Cada artigo resolve um perigo e mostra os arquivos inteiros. O `npm start` só abre o portal quando todos estiverem no lugar.
