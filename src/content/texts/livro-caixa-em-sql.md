> [!definicao]
>
> Um **livro-caixa** é o registro de tudo o que entrou e saiu. O de um banco tem uma exigência a mais: a qualquer momento, a soma de **todas** as contas precisa bater, até o último centavo.

> [!analogia] O caderninho do mercadinho
>
> Seu Zé anota fiado num caderno. Ele nunca apaga: se errou, escreve embaixo “devolvi 5 reais”. No fim do mês soma tudo e **passa a limpo o total** numa página nova. Todo banco do mundo é esse caderno, com muita gente escrevendo ao mesmo tempo.

```animacao
caderninho-do-mercadinho-sql
```

## Os cinco perigos

| Perigo | O que dá errado | Como resolvemos |
| --- | --- | --- |
| Dinheiro inventado | Dois envios juntos gastam o mesmo saldo | Travar a conta antes de olhar o saldo |
| Pedido repetido | O celular reenvia, e a pessoa paga duas vezes | Uma chave única por pedido |
| Fila na mesma linha | Toda tarifa cai na mesma conta, e todos esperam por ela | Dividir essa conta em dezesseis |
| Soma sem fim | O saldo de hoje relê dez anos de história | Uma foto do saldo por mês |
| Erro escondido | Uma diferença de um centavo cresce sem ninguém notar | Uma auditoria que precisa dar zero |

## O caminho de uma transferência

**Trinta reais da Ana para a padaria**

```fluxo
Trava as duas contas, sempre na mesma ordem
Anota o pedido com a chave dele
Escreve no livro: sai da Ana, entra na padaria
Escreve no livro: sai da Ana, entra na tarifa
Atualiza os três saldos
Confirma tudo de uma vez, ou desfaz tudo
```

## As pastas

```arvore
livro/
├── compose.yaml
├── livro.sh  # atalho para rodar um arquivo
├── sql/
│   ├── montar.sql  # junta as peças, em ordem
│   ├── 01-tabelas.sql
│   ├── 02-vocabulario.sql
│   ├── 03-suspeitas.sql
│   └── 04-permissoes.sql
├── operacoes/
│   ├── transferir.sql
│   ├── estornar.sql
│   ├── extrato.sql
│   ├── fechar-mes.sql
│   └── conferir.sql
├── testes/
│   └── testar.sh
└── carga/  # dois milhões de movimentos e a medição
```

Não há linguagem de programação neste projeto. Um aplicativo de verdade enviaria estes mesmos comandos. Aqui, quem envia é o `psql`, o terminal do PostgreSQL.

```yaml compose.yaml
services:
  banco:
    image: postgres:17-alpine
    command: postgres -c shared_buffers=256MB -c max_wal_size=1GB
    shm_size: 256mb
    environment:
      POSTGRES_PASSWORD: dono
      POSTGRES_DB: livro
      TZ: America/Sao_Paulo
      PGTZ: America/Sao_Paulo # o dia da contabilidade é o do Brasil
    volumes:
      - .:/livro:ro
      - dados:/var/lib/postgresql/data
    healthcheck:
      test: pg_isready -U postgres -d livro -h 127.0.0.1
      interval: 2s

volumes:
  dados:
```

```bash livro.sh
#!/bin/sh
# Executa um arquivo SQL no banco: ./livro.sh -v chave=pix-1 -f operacoes/estornar.sql
exec docker compose exec -T -w /livro banco psql -X -q -U postgres -d livro "$@"
```

## Experimente

```bash
docker compose up -d --wait
./livro.sh -f sql/montar.sql
./livro.sh -c "INSERT INTO contas (id, nome, tipo) VALUES (1001, 'Ana', 'cliente'), (1002, 'Padaria', 'cliente')"
./livro.sh -v de=1 -v para=1001 -v centavos=100000 -v tarifa=0 -v chave=deposito-1 -f operacoes/transferir.sql
./livro.sh -v de=1001 -v para=1002 -v centavos=30000 -v tarifa=100 -v chave=pix-1 -f operacoes/transferir.sql
./livro.sh -v chave=pix-1 -f operacoes/estornar.sql
./livro.sh -v de=1001 -v para=1002 -v centavos=5000 -v tarifa=100 -v chave=pix-2 -f operacoes/transferir.sql
./livro.sh -v conta=1001 -v desde=2026-12-01 -v ate=2027-01-01 -f operacoes/extrato.sql
```

```text
    dia     |     tipo      |     com_quem     |  valor  |  saldo
------------+---------------+------------------+---------+---------
 2026-12-28 | deposito      | Dinheiro de fora | 1000.00 | 1000.00
 2026-12-28 | transferencia | Padaria          | -300.00 |  700.00
 2026-12-28 | transferencia | Tarifas 10       |   -1.00 |  699.00
 2026-12-28 | estorno       | Padaria          |  300.00 |  999.00
 2026-12-28 | estorno       | Tarifas 10       |    1.00 | 1000.00
 2026-12-28 | transferencia | Padaria          |  -50.00 |  950.00
 2026-12-28 | transferencia | Tarifas 10       |   -1.00 |  949.00
```

Troque as datas do extrato pelas do seu mês. O estorno não apagou nada: a ida e a volta continuam no livro.

> [!atencao] Só SQL, para quê?
>
> Porque a parte difícil de um banco está nos dados, e não na tela. Quem entende este projeto sabe o que exigir de qualquer linguagem que venha por cima: a ordem das travas, a chave do pedido e o que precisa caber na mesma transação.
