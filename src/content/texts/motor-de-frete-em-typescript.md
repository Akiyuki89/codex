> [!definicao]
>
> O **motor de frete** recebe um pacote (peso, tamanho, valor, estado) e devolve quanto custa enviá-lo por cada serviço. Ele também contrata o envio e acompanha a entrega.

> [!analogia] As formas de encaixar
>
> No brinquedo de bebê, a estrela só passa no buraco da estrela. Ninguém precisa explicar: **a peça errada não entra**. Os tipos deste projeto são os buracos. A regra “frete grátis para quem pesa mais que São Paulo” não passa por nenhum deles.

```animacao
formas-de-encaixar-typescript
```

## Os cinco perigos

| Perigo | O que dá errado | Como resolvemos |
| --- | --- | --- |
| Regra sem sentido | “Some 10%”, mas sobre o quê? | O tipo exige a resposta, ou não compila |
| Dado de fora | O JSON promete número e traz texto | Tudo o que entra é conferido por um esquema |
| Contrato que diverge | O servidor muda, e o cliente descobre em produção | Uma lista de rotas gera os dois lados |
| Rede que falha | A resposta se perde, e o envio é contratado em dobro | O pedido tem número, e repetir devolve o mesmo envio |
| Volume | Mil pacotes por pedido, centenas de regras cada | A tabela é compilada antes de ser usada |

## Uma tabela de verdade

Quem decide o preço é o time comercial, e ele muda de ideia toda semana. Por isso as regras são **dados**, e não `if` no meio do programa:

```json dados/tabela.json
{
  "versao": "2026-12-a",
  "servicos": [
    {
      "id": "economico",
      "destinos": [
        {
          "ufs": ["SP", "RJ", "MG", "ES", "PR", "SC", "RS"],
          "prazoDias": 5,
          "faixas": [{ "ate": 1000, "preco": 1590 }, { "ate": 5000, "preco": 2390 }, { "ate": 30000, "preco": 5990 }]
        },
        {
          "ufs": ["DF", "GO", "MS", "MT", "BA", "SE", "AL", "PE", "PB", "RN", "CE", "PI", "MA", "PA", "AP", "AM", "RR", "RO", "AC", "TO"],
          "prazoDias": 9,
          "faixas": [{ "ate": 1000, "preco": 2690 }, { "ate": 5000, "preco": 4190 }, { "ate": 30000, "preco": 9990 }]
        }
      ],
      "regras": [
        { "nome": "frágil", "quando": { "campo": "fragil", "igual": true }, "faca": { "tipo": "somar", "valor": 700 } },
        { "nome": "seguro", "quando": { "campo": "valor", "acimaDe": 20000 }, "faca": { "tipo": "porcentagem", "pontos": 50, "sobre": "mercadoria" } },
        {
          "nome": "grátis no Sul e Sudeste",
          "quando": { "todas": [
            { "campo": "uf", "em": ["SP", "RJ", "MG", "ES", "PR", "SC", "RS"] },
            { "campo": "valor", "acimaDe": 29900 },
            { "nao": { "campo": "fragil", "igual": true } }
          ] },
          "faca": { "tipo": "gratis" }
        }
      ]
    },
    {
      "id": "expresso",
      "destinos": [
        { "ufs": ["SP", "RJ", "MG", "PR", "DF"], "prazoDias": 1, "faixas": [{ "ate": 1000, "preco": 2990 }, { "ate": 10000, "preco": 5490 }] }
      ],
      "regras": [
        {
          "nome": "carga cara não voa",
          "quando": { "campo": "valor", "acimaDe": 500000 },
          "faca": { "tipo": "recusar", "motivo": "O seguro aéreo não cobre" }
        },
        { "nome": "dezembro", "quando": { "nao": { "campo": "uf", "em": ["SP"] } }, "faca": { "tipo": "porcentagem", "pontos": 1000, "sobre": "frete" } }
      ]
    }
  ]
}
```

Dinheiro está em **centavos**: `1590` são R$ 15,90. Peso está em gramas. `pontos` são centésimos de um por cento: `50` é 0,5%. Números inteiros evitam que `0.1 + 0.2` vire `0.30000000000000004` na conta de alguém.

As regras são aplicadas **na ordem em que aparecem**. Um pacote de R$ 350,00 para o Rio paga o seguro e depois ganha frete grátis:

```text
[{"servico":"economico","preco":0,"prazoDias":5,"aplicadas":["seguro","grátis no Sul e Sudeste"]},
 {"servico":"expresso","preco":3289,"prazoDias":1,"aplicadas":["dezembro"]}]
```

## As pastas

```arvore
motor-de-frete/
├── package.json
├── tsconfig.json
├── Dockerfile
├── dados/
│   └── tabela.json
├── src/
│   ├── dominio/  # medidas, regras, cálculo, situações do envio
│   ├── contrato/  # esquemas e lista de rotas
│   ├── aplicacao/
│   │   └── fretes.ts  # cotar, contratar, registrar
│   ├── http/
│   │   └── servidor.ts
│   ├── cliente/
│   │   └── cliente.ts  # o SDK que outros programas usam
│   ├── infra/  # banco e tabela em arquivo
│   ├── montar.ts  # encaixa as peças
│   └── main.ts  # liga
├── testes/
└── carga/  # mede antes e depois
```

Um **SDK** é um pacote pronto para conversar com o seu serviço: em vez de montar o pedido HTTP, a pessoa chama uma função.

## Preparar

Você precisa do Node.js 24 ou mais novo, que executa TypeScript direto quando os tipos podem ser simplesmente apagados. As duas dependências servem só para conferir tipos.

```json package.json
{
  "name": "motor-de-frete",
  "private": true,
  "type": "module",
  "engines": { "node": ">=24" },
  "scripts": {
    "start": "node src/main.ts",
    "tipos": "tsc",
    "test": "tsc && node --test testes/*.test.ts",
    "carga": "node carga/carga.ts"
  },
  "devDependencies": {
    "@types/node": "^26.6.12",
    "typescript": "^7.1.2"
  }
}
```

```json tsconfig.json
{
  "compilerOptions": {
    "target": "esnext",
    "module": "nodenext",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true,
    "noEmit": true,
    "erasableSyntaxOnly": true,
    "allowImportingTsExtensions": true,
    "verbatimModuleSyntax": true,
    "types": ["node"]
  },
  "include": ["src", "testes", "carga"]
}
```

- `noUncheckedIndexedAccess` lembra que `lista[5]` pode não existir.
- `erasableSyntaxOnly` proíbe o que não pode ser apagado, como `enum`.

## Aonde queremos chegar

Doze serviços, trinta faixas de peso e quarenta regras em cada um. Cem mil pacotes sorteados:

| Situação | Primeira versão | Final |
| --- | --- | --- |
| Pacotes cotados por segundo | cerca de 17 mil | cerca de 75 mil |
| 10 mil pacotes pela rede | cerca de 2 s, um por pedido | cerca de 26 ms, mil por pedido |

[No último artigo](/conceitos/motor-de-frete-em-typescript-desempenho-e-entrega) você roda a medição na sua máquina.

> [!nao] Tipo não é vigia
>
> Tipos somem quando o programa roda. Escrever `as Pacote` num JSON que chegou da rede não confere nada: só cala o compilador. Quem confere em tempo de execução é o esquema, e o [artigo da fronteira](/conceitos/motor-de-frete-em-typescript-fronteira) mostra os dois trabalhando juntos.

> [!atencao] Leia na ordem
>
> Cada artigo mostra os arquivos inteiros. O `npm test` só passa quando todos estiverem no lugar.
