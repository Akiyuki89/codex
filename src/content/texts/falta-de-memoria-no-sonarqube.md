> [!definicao]
>
> Há **duas** faltas de memória, e elas se parecem só no nome. Em uma, a **máquina** ficou sem, e o Linux encerrou o processo na marra. Na outra, a máquina tem sobra, e o **Java** bateu no limite que você mesmo deu a ele (o *heap*).

> [!analogia] A mesa e o escritório
>
> Os papéis não cabem mais. Pode ser que a **mesa** seja pequena: troque por uma maior. Ou pode ser que o **escritório** esteja lotado, e uma mesa maior só piora. Antes de comprar mesa, olhe o tamanho da sala.

```animacao
mesa-e-escritorio-sonar
```

## Qual das duas?

| Sinal | Faltou onde | Conserto |
| --- | --- | --- |
| **137** no log, `OOMKilled: true` | Na máquina, ou no limite do contêiner | Mais memória, ou **menos** heap |
| `java.lang.OutOfMemoryError: Java heap space` | No heap daquele processo | **Mais** heap |
| Lento, e o disco trabalhando sem parar | Na máquina, que está usando swap | Mais memória |

Aumentar o heap no primeiro caso é comprar mesa maior para a sala lotada.

## Veja acontecer

Um servidor ligado com um limite de 700 MB, pequeno de propósito:

```bash
docker run -d --name teste --memory 700m sonarqube:community
docker inspect -f '{{.State.OOMKilled}} {{.State.ExitCode}}' teste
```

```text o que sobrou dele
morto por falta de memória: true, código 0, ainda rodando: false
java.lang.RuntimeException: starting java failed with [137]
2027.01.01 10:41:49 WARN  app[][o.s.a.p.AbstractManagedProcess] Process exited with exit value [ElasticSearch]: 70
2027.01.01 10:41:49 INFO  app[][o.s.a.SchedulerImpl] Process[ElasticSearch] is stopped
2027.01.01 10:41:49 INFO  app[][o.s.a.SchedulerImpl] SonarQube is stopped
```

O **137** foi da busca, que o sistema encerrou. O servidor percebeu, desligou o resto com calma e saiu com **0**. Por isso não confie só no código de saída: olhe o `OOMKilled` e o log.

## Quem usa quanto

São três caixas separadas, cada uma com a sua opção:

| Processo | Opção | Padrão |
| --- | --- | --- |
| Busca | `SONAR_SEARCH_JAVAOPTS` | 512 MB |
| Tela e API | `SONAR_WEB_JAVAOPTS` | 1 GB |
| Processador de análises | `SONAR_CE_JAVAOPTS` | 1,5 GB |

```yaml compose.yaml (trecho)
    environment:
      SONAR_CE_JAVAOPTS: -Xmx2g -Xms512m
    mem_limit: 6g
```

Um processo Java usa **mais** do que o heap. Some os três, e reserve pelo menos mais um terço. Para caber tudo, a documentação recomenda 8 GB de máquina.

```text o nosso servidor de estudo, parado
sonarqube: 2.551GiB / 3GiB
banco: 156MiB / 512MiB
```

## Qual caixa aumentar

```ramos
Quem reclamou?
O erro está no ce.log -> SONAR_CE_JAVAOPTS: um projeto grande
Está no web.log -> SONAR_WEB_JAVAOPTS: muita gente na tela
Está no es.log -> SONAR_SEARCH_JAVAOPTS: milhões de problemas guardados
Foi no CI, e não no servidor -> É o scanner: SONAR_SCANNER_JAVA_OPTS=-Xmx2g
```

O último engana muita gente. O scanner roda na **máquina do CI**, e mexer no servidor não muda nada para ele.

> [!nao] Projeto que cresceu de repente
>
> Se ontem cabia e hoje não, veja **o que entrou** na análise. Uma pasta de arquivos gerados pode dobrar o projeto: [exclua](/conceitos/excluir-arquivos-da-analise) antes de comprar memória.

> [!atencao] Meça a sala antes da mesa
>
> 137 é a sala. OutOfMemoryError é a mesa. O conserto de um piora o outro.
