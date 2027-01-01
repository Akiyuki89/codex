> [!definicao]
>
> Ao ligar, o SonarQube sobe três programas **em ordem**: a busca, a tela e o processador. Se um cai, ele **derruba todos** e desliga. Por isso o log termina com várias mensagens de despedida, e o motivo de verdade ficou lá atrás.

> [!analogia] A fileira de dominós
>
> Quando a fileira inteira caiu, olhar a **última peça** não explica nada: ela caiu porque a anterior caiu. Volte até a **primeira** que tombou. Foi ali que alguém esbarrou.

```animacao
fileira-de-dominos-sonar
```

## Os cinco de sempre

| No log | Motivo | Conserto |
| --- | --- | --- |
| `max virtual memory areas vm.max_map_count` | Limite do Linux baixo | `sudo sysctl -w vm.max_map_count=524288` |
| `password authentication failed` | Senha do banco | Confira as três variáveis `SONAR_JDBC_…` |
| `failed with [137]` | Faltou memória | [Falta de memória](/conceitos/falta-de-memoria-no-sonarqube) |
| `flood stage disk watermark` | Disco cheio | Libere espaço: ele precisa de folga |
| `Permission denied`, `AccessDenied` | Dono da pasta errado | Use volumes nomeados, e não pastas suas |

## Uma queda de verdade

Um segundo servidor foi ligado com a **senha do banco errada**:

```text os erros, em ordem
128:causa: Fail to connect to database
136:causa: Failed to initialize pool: FATAL: password authentication failed for user "sonar"
145:causa: FATAL: password authentication failed for user "sonar"
```

```text e a última linha do log
2027.01.01 10:45:44 INFO  app[][o.s.a.SchedulerImpl] SonarQube is stopped
saiu com código 0
```

Quem lê só o fim vê "parou", e ainda com código **0**, como se estivesse tudo bem. Quem volta aos primeiros erros vê a senha.

```bash
docker compose logs sonarqube 2>&1 | grep -nE 'ERROR|FATAL|Caused by' | head
```

## Ele sobe, e a tela não abre

```ramos
O processo está vivo. E agora?
Passou menos de dois minutos -> Espere: a primeira vez demora mais
api/system/status responde STARTING -> Ainda está subindo
Responde DB_MIGRATION_NEEDED -> Houve atualização: abra /setup e confirme
Não responde nada -> Veja a porta e o proxy da frente
Responde UP -> O servidor está bem: o problema é entre ele e você
```

```text o servidor bom responde assim
UP
```

## O que não fazer

- **Apagar o volume do banco.** Ele guarda todo o histórico, e nenhum dos cinco motivos mora ali.
- **Reiniciar em laço.** Se caiu pela senha, vai cair de novo pela senha.
- **Mudar três coisas de uma vez.** Se funcionar, você não sabe qual foi.

> [!nao] A busca pode ser refeita
>
> A pasta `data/es…` é só um **índice**, e o SonarQube o reconstrói a partir do banco. Com o servidor parado, é a única pasta que se pode apagar sem perder histórico. O banco, nunca.

> [!atencao] A primeira peça
>
> Volte no log até o primeiro erro. As outras peças só caíram atrás.
