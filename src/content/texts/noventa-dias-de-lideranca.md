> [!definicao]
>
> Os **primeiros 90 dias** são o período em que quem chega a uma liderança entende a área, escolhe poucas prioridades e conquista confiança. O maior risco não é fazer pouco. É **mudar o que ainda não entendeu**.

> [!analogia] A nova diretora da escola
>
> No primeiro dia, ela recebe um molho de chaves e doze pedidos de reforma. Antes de assinar qualquer um, passa uma semana **andando no recreio**. Descobre que o portão emperrado atrasa trezentas crianças todo dia, e que a quadra coberta, o pedido mais barulhento, é usada duas horas por semana.

```animacao
nova-diretora-da-escola-rei
```

> [!nao] Este caso é fictício
>
> A empresa não existe. Nomes, salários, custos, riscos e resultados foram **criados para o estudo**, e a melhora do dia 90 também foi escrita por nós. Ela não prova que o método funciona, e não é promessa. O que é de verdade são as contas, os programas e o jeito de ler os números.

## O caso

Uma distribuidora de flores atende lojas em três estados, com 41 mil pedidos por mês. A área de tecnologia tem 28 pessoas em quatro equipes. A pessoa que a liderava saiu há dois meses. Você chega na segunda-feira e encontra oito pedidos de projeto, todos urgentes.

| Perigo | O que dá errado | Como resolvemos |
| --- | --- | --- |
| Mudar antes de entender | Você desfaz algo que existia por um bom motivo | Trinta dias de escuta e um diagnóstico com provas |
| Atender quem fala mais alto | A fila segue o volume da voz | Uma conta aberta do custo da espera |
| Depender de uma pessoa só | Férias dela viram risco da empresa | Um mapa do conhecimento, feito com ela |
| Cortar custo no escuro | O corte derruba algo que ninguém sabia que usava | Cada corte com prova e com volta |
| Contar só a parte boa | Na primeira surpresa, a diretoria para de acreditar | Um relato com o que piorou, calculado |

Há uma regra que vale para todos os artigos: **nada aqui depende de enganar, assustar ou jogar uma pessoa contra a outra.** Se uma técnica só funciona quando o outro não a conhece, ela não entra. Todos os modelos podem ser mostrados a qualquer um da equipe.

## As pastas

```arvore
noventa-dias/
├── dados/
│   ├── area.json  # custos, sistemas, pedidos e riscos
│   └── entregas.csv  # mudanças que foram ao ar
├── contas/  # cada pergunta, um programa
├── modelos/  # os documentos prontos
└── testes/
```

```json package.json
{
  "name": "noventa-dias",
  "private": true,
  "type": "module",
  "engines": { "node": ">=24" },
  "scripts": {
    "dados": "node contas/criar-entregas.ts",
    "entregas": "node contas/entregas.ts",
    "fila": "node contas/fila.ts",
    "conhecimento": "node contas/conhecimento.ts",
    "custos": "node contas/custos.ts",
    "riscos": "node contas/riscos.ts",
    "relato": "node contas/relato.ts",
    "test": "node --test testes/*.test.ts"
  }
}
```

```json dados/area.json
{
  "aviso": "EMPRESA INVENTADA. Pessoas, valores e resultados foram criados para o estudo.",
  "pedidosPorMes": 41000,
  "capacidade": { "pessoas": 28, "semanas": 13, "ferias": 0.08, "plantaoEUrgencias": 0.27, "reunioes": 0.15 },
  "custosDoMes": [
    { "item": "Servidores em nuvem", "reais": 74000, "folga": 0.24, "prova": "máquinas de teste ligadas à noite e no fim de semana" },
    { "item": "Licenças de escritório", "reais": 21600, "folga": 0.19, "prova": "46 contas de pessoas que já saíram, em 240" },
    { "item": "Sistema de pedidos alugado", "reais": 38000, "folga": 0, "prova": "contrato até setembro, com multa" },
    { "item": "Ferramentas de monitoramento", "reais": 17400, "folga": 0.4, "prova": "duas ferramentas para a mesma coisa" },
    { "item": "Consultoria de suporte", "reais": 26000, "folga": 0, "prova": "única que conhece o sistema de etiquetas" }
  ],
  "sistemas": {
    "pedidos": ["Aline", "Breno", "Célia", "Davi"],
    "etiquetas": ["Elisa"],
    "rotas de entrega": ["Fábio", "Gina"],
    "notas fiscais": ["Elisa", "Hugo"],
    "loja virtual": ["Ivo", "Joana", "Breno"],
    "acessos": ["Elisa"],
    "relatórios": ["Karen", "Hugo"]
  },
  "iniciativas": [
    { "nome": "Tela nova para o comercial", "pediu": "comercial", "semanas": [6, 10], "perdaPorSemana": [2000, 6000] },
    { "nome": "Aplicativo para lojistas", "pediu": "comercial", "semanas": [14, 22], "perdaPorSemana": [5000, 14000] },
    { "nome": "Painel do presidente", "pediu": "presidência", "semanas": [3, 5], "perdaPorSemana": [500, 1500] },
    { "nome": "Pedido que se perde na integração", "pediu": "atendimento", "semanas": [2, 4], "perdaPorSemana": [9000, 16000] },
    { "nome": "Cópia de segurança testada", "pediu": "ninguém", "semanas": [1, 2], "perdaPorSemana": [2500, 9000] },
    { "nome": "Rotas que ignoram feriado", "pediu": "logística", "semanas": [2, 3], "perdaPorSemana": [4000, 7000] },
    { "nome": "Troca do banco de dados", "pediu": "tecnologia", "semanas": [10, 18], "perdaPorSemana": [1000, 5000] },
    { "nome": "Etiquetas sem depender de uma pessoa", "pediu": "ninguém", "semanas": [4, 6], "perdaPorSemana": [3000, 9000] }
  ],
  "riscos": [
    { "nome": "Perder os dados e a cópia não abrir", "porAno": [0.03, 0.12], "prejuizo": [400000, 1500000], "resposta": "Restaurar uma cópia todo mês", "custoAno": 18000, "sobraDoRisco": 0.15 },
    { "nome": "Sair a única pessoa das etiquetas", "porAno": [0.15, 0.35], "prejuizo": [60000, 240000], "resposta": "Formar uma segunda pessoa", "custoAno": 30000, "sobraDoRisco": 0.25 },
    { "nome": "Conta antiga usada por um invasor", "porAno": [0.05, 0.2], "prejuizo": [80000, 700000], "resposta": "Desligar a conta no dia da saída", "custoAno": 9000, "sobraDoRisco": 0.3 },
    { "nome": "Cair o sistema alugado em data comemorativa", "porAno": [0.1, 0.3], "prejuizo": [50000, 180000], "resposta": "Segundo fornecedor pronto para assumir", "custoAno": 160000, "sobraDoRisco": 0.2 }
  ]
}
```

Repare nas **faixas**, como `[2000, 6000]`. Ninguém sabe quanto a empresa perde por semana sem a tela nova. Escrever um número exato seria fingir. A faixa mostra o tamanho da dúvida, e as contas a carregam até o fim.

## O plano

```text modelos/plano-30-60-90.md
PLANO DOS 90 DIAS                                     versão 1, revista a cada 30 dias

Combinado com: quem me contratou. O que essa pessoa espera ver no dia 90:
  "Os pedidos param de se perder, e eu entendo para onde vai o dinheiro."

DIAS 1 A 30: ENTENDER
  Faço:       ouvir as 28 pessoas da área e 9 de fora; mapa dos sistemas; contas; riscos.
  Não faço:   trocar ferramenta, equipe ou processo. Exceção: o que estiver pegando fogo.
  Entrego:    o diagnóstico em duas páginas, lido antes por quem trabalha nele.

DIAS 31 A 60: ESCOLHER
  Faço:       uma fila só de prioridades, com o critério à vista.
  Entrego:    três problemas pequenos resolvidos, a fila e as decisões registradas.

DIAS 61 A 90: FIRMAR
  Faço:       medir de novo com a mesma régua; combinar o próximo trimestre.
  Entrego:    o relato à diretoria, com o que melhorou, o que não melhorou e o que falta.

COMO SABEREMOS QUE NÃO ESTÁ FUNCIONANDO
  No dia 45, nenhuma das três primeiras entregas saiu: parar e rever o plano.
```

A última parte é a que quase ninguém escreve: **como saberemos que não está funcionando**. Combinada no primeiro dia, ela é uma regra. Inventada no dia 45, parece desculpa.

```bash
npm run dados
npm run fila
npm run riscos
npm run relato
npm test
```

> [!atencao] Noventa dias é um costume, e não uma lei
>
> Se o sistema está fora do ar ou alguém está sendo maltratado, você age no primeiro dia. Em uma empresa de cinco pessoas, o ciclo inteiro cabe em um mês. Em um órgão público, a primeira contratação pode levar mais que isso. O que se mantém é a ordem: entender, escolher, firmar.
