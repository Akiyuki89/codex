> [!definicao]
>
> Um **catálogo** é a parte da loja que guarda os produtos e responde às buscas. Aqui ele vende de tudo, e cada tipo de produto tem características próprias: tênis tem tamanho, livro tem autor, panela tem litros.

> [!analogia] O mercadão da cidade
>
> No mercadão há barraca de peixe, de tecido e de ferramenta. **Cada barraca anota do seu jeito**: o peixe pelo quilo, o tecido pelo metro. Na entrada, um balcão de informações sabe responder "onde tem algo azul, até cinquenta reais?". O nosso projeto é esse balcão.

```animacao
mercadao-da-cidade-mongodb
```

## Os cinco perigos

| Perigo | O que dá errado | Como resolvemos |
| --- | --- | --- |
| Fichas diferentes | Uma tabela com 200 colunas, quase todas vazias | Um documento por produto, com ficha conferida |
| Busca pesada | Contar cores e tamanhos lê a loja inteira | Etiquetas num índice só, e contagens prontas |
| Última unidade | Duas pessoas compram o mesmo par | Transação com baixa condicionada |
| Aviso perdido | O produto volta, o programa estava desligado, e ninguém é avisado | Fluxo de mudanças com marcador |
| Documento sem fim | Vinte mil avaliações dentro do produto | Só as três últimas ficam na página |

## O caminho de uma compra

**Da busca ao pagamento**

```fluxo
A Ana procura tênis azul, tamanho 42
A loja mostra 20 produtos e quantos há de cada cor
Ela abre a página, que é um documento só
Reserva dois itens: os dois saem do estoque, ou nenhum
Tem dez minutos para pagar
Se não pagar, o zelador devolve tudo ao estoque
Quem esperava o produto recebe um aviso
```

## Por que MongoDB aqui?

O MongoDB guarda **documentos**: fichas parecidas com JSON, que podem ter campos diferentes dentro da mesma coleção. A página de um produto é lida milhares de vezes e muda pouco. Guardá-la pronta, num documento só, combina com esse uso.

O dinheiro e o estoque pedem mais cuidado. Para eles usamos **transação**, um conjunto de gravações em que vale tudo ou não vale nada.

## As pastas

```arvore
catalogo/
├── package.json
├── Dockerfile
├── compose.yaml
├── ligar-replica.js
├── src/
│   ├── dominio/  # fichas e regras do pedido
│   ├── aplicacao/
│   │   ├── portas.ts
│   │   └── loja.ts  # o que a loja sabe fazer
│   ├── infra/  # tudo que fala com o MongoDB
│   ├── http/
│   │   └── servidor.ts
│   ├── montar.ts  # encaixa as peças
│   ├── site.ts
│   └── zelador.ts  # trabalha nos fundos
├── testes/
└── carga/  # 300 mil produtos e a medição
```

São dois programas. O **site** atende as pessoas. O **zelador** devolve reservas vencidas, refaz contagens e manda avisos.

```json package.json
{
  "name": "catalogo",
  "private": true,
  "type": "module",
  "engines": { "node": ">=24" },
  "scripts": {
    "site": "node src/site.ts",
    "zelador": "node src/zelador.ts",
    "test": "node --test --test-concurrency=1 'testes/*.test.ts'",
    "semear": "node carga/semear.ts",
    "carga": "node carga/carga.ts",
    "planos": "node carga/planos.ts"
  },
  "dependencies": { "mongodb": "^8.0.0" }
}
```

```json tsconfig.json
{
  "compilerOptions": {
    "target": "esnext",
    "module": "nodenext",
    "strict": true,
    "noEmit": true,
    "erasableSyntaxOnly": true,
    "allowImportingTsExtensions": true,
    "verbatimModuleSyntax": true,
    "types": ["node"]
  },
  "include": ["src", "testes", "carga"]
}
```

O Node.js 24 ou mais novo roda TypeScript direto. A única dependência é o `mongodb`, o cliente oficial.

## Ligar o banco

```bash
npm install
docker run -d --name loja-banco -p 127.0.0.1:27017:27017 mongo:8 --replSet rs0
docker exec loja-banco mongosh --quiet --eval \
  'rs.initiate({ _id: "rs0", members: [{ _id: 0, host: "localhost:27017" }] })'
```

Espere alguns segundos entre o segundo comando e o terceiro. O `--replSet` liga o modo de [conjunto de réplicas](/conceitos/replica-set), em que várias máquinas guardam cópias. Aqui o conjunto tem **uma máquina só**, e mesmo assim é obrigatório: transações e fluxos de mudanças dependem do diário que esse modo mantém.

## Aonde queremos chegar

| Com 300 mil produtos | Versão ingênua | Este projeto |
| --- | --- | --- |
| Página do produto mais famoso | cerca de 14 ms | 0,6 ms |
| Tênis, sem filtro, com contagens | cerca de 105 ms | cerca de 1 ms |
| Busca com dois filtros | cerca de 58 ms | cerca de 28 ms |
| 200 pessoas, 100 unidades | 200 levam | 100 levam |

> [!nao] "MongoDB não precisa de esquema"
>
> O banco aceita qualquer coisa, mas o programa que lê não. Sem conferência, um dia o preço vem como texto e a tela quebra. Aqui o comum a todos é vigiado pelo banco, e o que é de cada categoria, pelo domínio.

> [!atencao] Também daria para fazer em SQL
>
> O PostgreSQL guarda [JSON](/conceitos/json-no-sql) e faria um bom catálogo. O MongoDB ajuda quando a leitura é sempre "o produto inteiro" e as fichas mudam muito. Se a sua loja vive de relatórios cruzando dez tabelas, comece pelo relacional.
