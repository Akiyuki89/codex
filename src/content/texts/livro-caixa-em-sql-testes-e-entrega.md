> [!definicao]
>
> Testar SQL é executar os mesmos arquivos da produção num banco **vazio e descartável**, provocar os erros e conferir a resposta.

> [!analogia] O teste do cofre
>
> O fabricante não só confere se o cofre abre com a senha. Ele tenta **a senha errada**, o pé de cabra e duas pessoas girando a maçaneta juntas. Cofre bom é o que diz não na hora certa, e pelo motivo certo.

```animacao
teste-do-cofre-sql
```

## Os testes

```bash testes/testar.sh
#!/bin/bash
# Roda dentro do contêiner: docker compose exec -w /livro banco bash testes/testar.sh
export PGUSER=postgres PGDATABASE=livro_teste PGOPTIONS='-c client_min_messages=warning'
psql -Xqd postgres -c 'DROP DATABASE IF EXISTS livro_teste' -c 'CREATE DATABASE livro_teste'
psql -Xq -f sql/montar.sql || exit 1

falhas=0
sql() { psql -XqAt -v ON_ERROR_STOP=1 "$@" 2>&1; }
confere() { # nome, esperado, veio
  if [ "$3" = "$2" ]; then echo "ok     $1"; else echo "FALHOU $1: esperava [$2], veio [$3]"; falhas=1; fi
}
igual() { confere "$1" "$2" "$(sql -c "$3")"; } # nome, esperado, consulta
barra() { # nome, trecho do erro, argumentos do psql
  local nome=$1 trecho=$2 veio; shift 2
  if veio=$(sql "$@"); then echo "FALHOU $nome: passou"; falhas=1
  elif [[ $veio == *$trecho* ]]; then echo "ok     $nome"
  else echo "FALHOU $nome: $veio"; falhas=1; fi
}
enviar() { sql -v de="$1" -v para="$2" -v centavos="$3" -v tarifa="$4" -v chave="$5" -f operacoes/transferir.sql >/dev/null; }

sql -c "INSERT INTO contas (id, nome, tipo) SELECT 1000 + n, 'Cliente ' || n, 'cliente' FROM generate_series(1, 50) n"
enviar 1 1001 100000 0 deposito-1
enviar 1001 1002 30000 100 pix-1
igual 'o dinheiro sai de um, entra no outro, e a tarifa vai para o banco' '69900|30000|100' \
  "SELECT (SELECT saldo FROM contas WHERE id = 1001), (SELECT saldo FROM contas WHERE id = 1002), (SELECT SUM(saldo) FROM contas WHERE tipo = 'banco')"

barra 'o mesmo pedido, repetido, não vale duas vezes' 'operacoes_chave_key' \
  -v de=1001 -v para=1002 -v centavos=30000 -v tarifa=100 -v chave=pix-1 -f operacoes/transferir.sql
barra 'quem não tem saldo não envia' 'contas_check' \
  -v de=1002 -v para=1003 -v centavos=30001 -v tarifa=0 -v chave=pix-2 -f operacoes/transferir.sql
igual 'e o que falhou não deixou rastro' '2' 'SELECT COUNT(*) FROM operacoes'

sql -v chave=pix-1 -f operacoes/estornar.sql >/dev/null
igual 'estornar devolve tudo, até a tarifa' '100000|0' 'SELECT (SELECT saldo FROM contas WHERE id = 1001), (SELECT saldo FROM contas WHERE id = 1002)'
barra 'ninguém estorna duas vezes' 'operacoes_' -v chave=pix-1 -f operacoes/estornar.sql

barra 'o caixa não apaga o livro' 'permission denied' -c 'SET ROLE caixa' -c 'DELETE FROM movimentos'
barra 'o caixa não escolhe a data' 'permission denied' -c 'SET ROLE caixa' \
  -c "INSERT INTO movimentos (operacao_id, de, para, centavos, dia) VALUES (1, 1001, 1002, 1, '2020-01-01')"

# Um mês atrás, à mão, para poder fechar. Só o dono do banco consegue.
sql -c "UPDATE movimentos SET dia = date_trunc('month', CURRENT_DATE) - INTERVAL '1 day' WHERE operacao_id = 1"
sql -v ate="$(date +%Y-%m-01)" -f operacoes/fechar-mes.sql >/dev/null
igual 'o fechamento guarda o saldo do fim do mês passado' '100000' 'SELECT saldo FROM fechamentos WHERE conta_id = 1001'
sql -c 'UPDATE fechamentos SET saldo = saldo + 1 WHERE conta_id = 1001' # um centavo inventado na foto
barra 'um centavo sobrando cancela o fechamento seguinte' 'division by zero' \
  -v ate="$(sql -c "SELECT (date_trunc('month', CURRENT_DATE) + INTERVAL '1 month')::date")" -f operacoes/fechar-mes.sql
sql -c 'UPDATE fechamentos SET saldo = saldo - 1 WHERE conta_id = 1001'
enviar 1001 1002 25000 0 pix-3
confere 'o extrato do mês parte da foto e termina no saldo da conta' '750.00' \
  "$(sql -v conta=1001 -v desde="$(date +%Y-%m-01)" -v ate=2999-01-01 -f operacoes/extrato.sql | tail -1 | cut -d'|' -f5)"

# Cinquenta caixas ao mesmo tempo, em contas cruzadas e com pouco dinheiro.
sql -c "UPDATE contas SET saldo = 0" -c 'TRUNCATE movimentos, operacoes, fechamentos' >/dev/null
for n in $(seq 1 20); do enviar 1 $((1000 + n)) 5000 0 "carga-$n"; done
feitas=$(pgbench -n -c 50 -j 2 -t 40 -D gavetas=16 -D contas=20 -f carga/transferir.sql 2>&1 | grep 'actually processed')
[[ $feitas == *2000/2000* ]] && echo 'ok     nenhum abraço mortal em dois mil envios cruzados' || { echo "FALHOU $feitas"; falhas=1; }
igual 'nada some, ninguém deve, livro e contas concordam' '0|0|0' "$(cat operacoes/conferir.sql)"

[ $falhas = 0 ] && echo 'Tudo certo' || exit 1
```

Repare na função `barra`. Não basta o comando falhar: ela exige que a mensagem cite **a restrição esperada**. Um erro de digitação também falha, e um teste descuidado passaria por engano.

```bash
docker compose exec -w /livro banco bash testes/testar.sh
```

```text
ok     o dinheiro sai de um, entra no outro, e a tarifa vai para o banco
ok     o mesmo pedido, repetido, não vale duas vezes
ok     quem não tem saldo não envia
ok     e o que falhou não deixou rastro
ok     estornar devolve tudo, até a tarifa
ok     ninguém estorna duas vezes
ok     o caixa não apaga o livro
ok     o caixa não escolhe a data
ok     o fechamento guarda o saldo do fim do mês passado
ok     um centavo sobrando cancela o fechamento seguinte
ok     o extrato do mês parte da foto e termina no saldo da conta
ok     nenhum abraço mortal em dois mil envios cruzados
ok     nada some, ninguém deve, livro e contas concordam
Tudo certo
```

Os dois últimos são os mais importantes. Cinquenta caixas, vinte contas com 50 reais, dois mil envios. No fim, a soma de tudo é zero, e a cópia do saldo bate com o livro.

## Levar para outro banco

Escolhemos o SQL padrão sempre que deu. Executamos tudo no PostgreSQL. Nos outros, estes são os pontos a trocar, pela documentação de cada um:

| Aqui | MySQL 8 | SQL Server |
| --- | --- | --- |
| `GENERATED ALWAYS AS IDENTITY` | `AUTO_INCREMENT` | `IDENTITY(1,1)` |
| `SELECT … FOR UPDATE` | Igual | `WITH (UPDLOCK, ROWLOCK)` depois da tabela |
| `FETCH FIRST 1 ROW ONLY` | `LIMIT 1` | `TOP 1` |
| `INTERVAL '10' MINUTE` | `INTERVAL 10 MINUTE` | `DATEADD(minute, 10, …)` |
| `'a' \|\| 'b'` | `CONCAT('a', 'b')` | `CONCAT('a', 'b')` |
| `BEGIN` | `START TRANSACTION` | `BEGIN TRANSACTION` |

As funções de janela, as CTEs, as views e os `CHECK` existem nos três. A permissão de `INSERT` por coluna existe no MySQL. No SQL Server, dê a permissão sobre uma view que não mostre a coluna `dia`.

### O perigo não está na escrita

Trocar palavras é a parte fácil. Três comportamentos mudam **em silêncio**:

| No PostgreSQL | Nos outros | O que fazer |
| --- | --- | --- |
| Um erro condena a transação inteira | O MySQL desfaz só o comando que falhou. O SQL Server, no modo comum, pode fazer o mesmo. Um `COMMIT` depois disso grava **meia transferência** | No SQL Server, `SET XACT_ABORT ON`. No MySQL, o programa manda `ROLLBACK` em qualquer erro |
| `1 / 0` num `SELECT` é erro e cancela o fechamento | No MySQL, devolve `NULL` e segue em frente | O programa lê a soma e só confirma se ela for zero |
| `estorna UNIQUE` aceita muitas linhas vazias | No SQL Server, aceita **uma** só, e a segunda transferência seria recusada | Um índice único com `WHERE estorna IS NOT NULL` |

Por isso, leve os testes junto. Eles acusam essas diferenças, e a leitura do código não.

Ficam de fora do padrão as linhas que começam com barra invertida, que são do `psql`, e o arquivo que semeia os dados, que usa `generate_series`.

## Antes de abrir o banco

- [ ] A auditoria (`conferir.sql`) roda todo dia, e qualquer número diferente de zero acorda alguém
- [ ] O aplicativo entra com o papel `caixa`, nunca com o do dono
- [ ] Cópia de segurança contínua e **volta** ensaiada
- [ ] Fechamento agendado com folga depois da meia-noite
- [ ] Contas de tarifas monitoradas: se uma disputar demais, aumente o número delas
- [ ] Limite de valor por operação e por dia, além do saldo
- [ ] Dados pessoais fora do livro: ele guarda números de conta, e não documentos

## Para ir além

1. **Dinheiro reservado**: num pagamento em duas etapas, o valor sai do saldo disponível antes de sair da conta. Crie uma conta “em trânsito” e veja que o livro já aceita isso sem tabela nova.
2. **Outra moeda**: acrescente a coluna `moeda` e garanta, com uma chave estrangeira, que ninguém transfira reais para uma conta em dólar.
3. **A roda**: escreva uma quarta suspeita, com [CTE recursiva](/conceitos/cte-recursiva), que ache dinheiro que sai de uma conta, passa por outras duas e volta à primeira no mesmo dia.

> [!atencao] O que ficou de fora
>
> Um banco de verdade tem regras do Banco Central, identificação de clientes, prevenção à lavagem de dinheiro e auditoria externa. Este projeto ensina a parte dos dados. Não o use para guardar dinheiro de ninguém.
