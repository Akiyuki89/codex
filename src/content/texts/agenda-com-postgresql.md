> [!definicao]
>
> Uma **agenda de consultas** para uma rede de clínicas. Cada clínica marca os próprios pacientes. O mesmo médico pode atender em duas clínicas, e nunca em dois lugares ao mesmo tempo.

> [!analogia] O quadro de giz da quadra
>
> Na parede da escola há **um quadro** com os horários da quadra. Quem quer jogar escreve o nome. Se cada turma tivesse o próprio caderno, duas apareceriam às dez com a bola na mão. Um quadro só, e a regra de que **não se escreve por cima**, resolvem a briga.

```animacao
quadro-da-quadra-postgresql
```

## Os cinco perigos

| Perigo | O que dá errado | Como resolvemos |
| --- | --- | --- |
| Horário cruzado | Dois pacientes às 10h com a mesma médica | Uma restrição do banco que entende períodos |
| Clínica curiosa | Um erro no programa mostra pacientes da outra clínica | O banco filtra as linhas por clínica |
| Tabela gigante | Milhões de consultas antigas atrapalham as de hoje | Uma gaveta por mês |
| Lembrete perdido | O programa cai e ninguém avisa o paciente | Fila na mesma transação da consulta |
| Pergunta lenta | O banco lê a tabela inteira para mostrar um dia | O índice certo para cada pergunta |

## O caminho de uma consulta

**Do telefone ao lembrete**

```fluxo
A recepção procura horários livres de cardiologia
Escolhe 10h com a Dra. Lia
O programa confere expediente e duração
O banco confere se o horário está livre e grava
Na mesma transação, grava o lembrete para a véspera
No dia seguinte, um trabalhador pega o lembrete e envia
```

## Por que tanta coisa no banco?

Uma agenda costuma ter vários programas gravando: o site, o aplicativo, a recepção, uma planilha importada às pressas. Se a regra “não cruzar horários” morar em um deles, os outros a ignoram. No banco, ela vale **para todos**, inclusive para quem abrir o `psql` no sábado à noite.

## As pastas

```arvore
agenda/
├── package.json
├── Dockerfile
├── compose.yaml
├── sql/
│   ├── 001-tabelas.sql
│   ├── 002-particoes.sql
│   └── 003-isolamento.sql
├── src/
│   ├── dominio/
│   │   └── consulta.ts  # as regras
│   ├── aplicacao/
│   │   ├── portas.ts
│   │   └── recepcao.ts  # marcar, remarcar, lembrar
│   ├── infra/  # tudo que fala com o banco e a rede
│   ├── montar.ts  # encaixa as peças
│   ├── migrar.ts  # atualiza o banco
│   ├── demonstrar.ts  # mostra funcionando
│   └── trabalhador.ts  # envia lembretes
├── testes/
└── carga/  # dois milhões de consultas e a medição
```

Usamos **PostgreSQL 17**, Node.js 24 ou mais novo e um pacote só, o `pg`, que é o cliente do banco.

```json package.json
{
  "name": "agenda",
  "private": true,
  "type": "module",
  "engines": { "node": ">=24" },
  "scripts": {
    "migrar": "node src/migrar.ts",
    "demonstrar": "node src/demonstrar.ts",
    "trabalhador": "node src/trabalhador.ts",
    "test": "node --test --test-concurrency=1 'testes/*.test.ts'",
    "carga": "node carga/carga.ts"
  },
  "dependencies": { "pg": "^8.23.1" }
}
```

```bash
npm install
docker run -d --name agenda-banco -p 127.0.0.1:5432:5432 \
  -e POSTGRES_PASSWORD=dono -e POSTGRES_DB=agenda postgres:17-alpine
```

## Aonde queremos chegar

| Pergunta, com 2 milhões de consultas | Uma tabela sem índice | Este projeto |
| --- | --- | --- |
| Agenda de um dia da clínica | cerca de 35 ms | 0,6 ms |
| Histórico de um paciente | cerca de 30 ms | 1,3 ms |
| 50 pessoas no mesmo horário | Todas marcam | Uma marca |

> [!atencao] O que você não vai encontrar aqui
>
> Não há tela nem servidor HTTP. O projeto entrega o coração do sistema: o banco, as regras e o trabalhador de lembretes. Quem chamar a `recepcao` precisa já ter provado, no login, a que clínica pertence.
