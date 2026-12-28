> [!definicao]
>
> Uma **fila de tarefas** guarda trabalhos para fazer depois. Quem pede não espera, e quem trabalha pega um de cada vez. O **BullMQ** é a biblioteca que cuida dessa fila no Node.js, usando o Redis para guardar as tarefas.

> [!analogia] A lavanderia do bairro
>
> Você entrega a sacola, recebe um **canhoto** e vai embora. Lá dentro, a roupa passa por lavar, secar e passar. Ninguém fica plantado no balcão esperando a máquina girar. Se quiser saber como está, mostre o canhoto.

```animacao
lavanderia-do-bairro-bullmq
```

## Os cinco perigos

| Perigo | O que dá errado | Como resolvemos |
| --- | --- | --- |
| Nota em dobro | A resposta se perde, o programa tenta de novo e emite outra | Cada nota tem número próprio, e repetir devolve o mesmo resultado |
| Porta estreita | A Secretaria aceita poucas por segundo e recusa o resto | Um limite só para todos os trabalhadores |
| Cliente gigante | Uma rede manda 5 mil notas, e a padaria espera por todas | Uma senha por empresa, que intercala as filas |
| Queda no meio | O trabalhador desliga com a nota na mão | Outro percebe e continua |
| Nota sem conserto | Uma tarefa falha para sempre e ninguém vê | Lista de mortas, com botão de tentar de novo |

## O caminho de uma nota

**Do lote ao e-mail**

```fluxo
A padaria manda um lote com cinco notas
A fábrica numera, salva e responde: recebido
Cada nota é assinada com a chave da fábrica
A Secretaria autoriza e devolve um protocolo
O cliente recebe a nota por e-mail
Quando todas terminam, o lote fecha e a padaria é avisada
```

A Secretaria pode **recusar** uma nota, porque o cliente está bloqueado, por exemplo. Recusa é uma resposta, e o lote segue. Já uma **falha** é não conseguir a resposta, e aí vale insistir.

## As pastas

```arvore
fabrica/
├── package.json
├── Dockerfile
├── compose.yaml
├── src/
│   ├── dominio/
│   │   └── nota.ts  # regras e senha
│   ├── aplicacao/
│   │   ├── portas.ts
│   │   └── fabrica.ts  # o que cada posto faz
│   ├── infra/  # BullMQ, SQLite, assinatura, rede
│   ├── http/
│   │   └── servidor.ts
│   ├── montar.ts  # encaixa as peças
│   ├── site.ts  # o balcão
│   └── operario.ts  # os fundos
├── testes/
└── carga/
```

São dois programas. O **balcão** recebe lotes e responde perguntas. Os **operários** fazem o trabalho, e podem ser vários.

```json package.json
{
  "name": "fabrica",
  "private": true,
  "type": "module",
  "engines": { "node": ">=24" },
  "scripts": {
    "site": "node src/site.ts",
    "operario": "node src/operario.ts",
    "test": "node --test --test-concurrency=1 'testes/*.test.ts'",
    "carga": "node carga/carga.ts"
  },
  "dependencies": { "bullmq": "^6.9.3", "ioredis": "^6.2.0" }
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

O BullMQ 6 pede o `ioredis` à parte. O arquivo das notas usa o SQLite que já vem dentro do Node.js, sem instalar nada.

```bash
npm install
docker run -d --name fabrica-redis -p 127.0.0.1:6379:6379 \
  redis:8-alpine redis-server --maxmemory-policy noeviction
```

O `noeviction` é obrigatório para filas. Sem ele, um Redis com a memória cheia apagaria tarefas para abrir espaço.

## Aonde queremos chegar

| 500 notas da rede de farmácias e 5 da padaria | Versão ingênua | Este projeto |
| --- | --- | --- |
| A padaria fica pronta em | 52 s, ou nunca, conforme a pressa | 0,2 s |
| Tudo pronto em | 6,7 s, com 105 notas perdidas | 11,2 s, sem perder nenhuma |
| Broncas da Secretaria | 1.530 | 0 |

> [!nao] Este não é um emissor de verdade
>
> A Secretaria daqui é um programa de mentira, e o imposto é inventado. A nota fiscal real tem formato, certificado e regras próprias de cada tipo. O que vale levar daqui é o **desenho**: ele serve para qualquer serviço externo lento, limitado e que às vezes cai.

> [!atencao] Quando a fila é exagero
>
> Se você emite dez notas por dia, chame a Secretaria direto e mostre o erro na tela. A fila compensa quando há volume, serviço instável ou várias etapas. Ela traz um Redis para cuidar e um "recebido" que não quer dizer "pronto".
