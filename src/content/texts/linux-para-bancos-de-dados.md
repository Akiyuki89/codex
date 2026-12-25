Um banco de dados é o programa que mais exige do sistema. Quase todo problema dele termina em **disco**, **memória** ou **conexões**.

## Disco

- **Latência de escrita:** cada `COMMIT` espera o `fsync`, que garante o dado gravado. É o número que mais pesa.
- **Volume separado:** dados fora do disco do sistema. Um log do sistema não pode encher o disco do banco.
- **Espaço:** deixe folga. Banco sem espaço para, e recuperar é mais difícil.
- **Opção `noatime`:** evita uma escrita a cada leitura de arquivo.

> [!nao] Desligar o fsync para "ganhar desempenho"
>
> Fica rápido até a primeira queda de energia. Depois, o banco pode não abrir mais.

## Memória

- **Page cache:** o PostgreSQL conta com o cache do sistema. Por isso, `shared_buffers` costuma ficar perto de 25% da RAM, e não de 80%.
- **Huge pages:** ajudam em bancos com muita memória.
- **Transparent huge pages:** o Redis e o MongoDB têm recomendações próprias. Siga a documentação da sua versão.
- **Swap:** pouca ajuda a sobreviver a um pico. Uso constante destrói a latência.
- **OOM killer:** proteja o processo com `OOMScoreAdjust` e limite os vizinhos.

## Conexões

No PostgreSQL, cada conexão é um **processo**. Centenas delas custam memória e trocas de contexto. Use um pool, como o PgBouncer, antes de aumentar o limite.

## Rotina

```bash
iostat -xz 1                   # w_await é o que o COMMIT sente
df -h /var/lib/postgresql      # espaço
ps -o pid,rss,cmd -u postgres  # processos e memória
sudo -u postgres psql -c "select state, count(*) from pg_stat_activity group by 1"
```

> [!sim] Comece pela consulta
>
> Antes de mexer no kernel, rode `EXPLAIN (ANALYZE, BUFFERS)`. Um índice costuma render mais que qualquer ajuste do sistema.
