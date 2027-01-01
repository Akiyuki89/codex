> [!definicao]
>
> O SonarQube é formado por **quatro programas** que trabalham juntos, e cada um escreve o seu próprio **log**: um arquivo de texto com hora e acontecimento. Problema na análise está em um caderno; problema na busca, em outro.

> [!analogia] O caderno de cada setor
>
> O hospital tem o caderno da **portaria**, o da **enfermaria**, o do **laboratório** e o do **arquivo**. Se o exame sumiu, ninguém lê o da portaria. Saber **qual caderno abrir** economiza a tarde.

```animacao
caderno-de-cada-setor-sonar
```

## Os cadernos

```text dentro do servidor
access.log
ce.log
deprecation.log
es.log
README.txt
sonar.log
web.log
```

| Arquivo | De quem | Abra quando |
| --- | --- | --- |
| `sonar.log` | O chefe, que liga os outros | O servidor não sobe |
| `web.log` | Tela e API | Erro 500, login, lentidão na tela |
| `ce.log` | *Compute Engine* | A análise foi enviada e falhou |
| `es.log` | Busca (*Elasticsearch*) | A lista de problemas não abre, disco cheio |
| `access.log` | Cada pedido HTTP | Saber quem chamou, e o que recebeu |

## Como ler no Docker

```bash
docker compose logs --tail 50 sonarqube
docker compose exec sonarqube tail -n 50 /opt/sonarqube/logs/ce.log
```

O primeiro comando mostra os quatro **misturados**, na ordem em que aconteceram. O segundo abre um só.

```text as linhas de um servidor que subiu bem
2027.01.01 10:09:09 app[][o.s.a.SchedulerImpl] Process[es] is up
2027.01.01 10:09:28 app[][o.s.a.SchedulerImpl] Process[web] is up
2027.01.01 10:09:28 web[][o.s.s.p.Platform] Web Server is operational
2027.01.01 10:09:33 app[][o.s.a.SchedulerImpl] Process[ce] is up
2027.01.01 10:09:33 app[][o.s.a.SchedulerImpl] SonarQube is operational
```

A frase para procurar é **`SonarQube is operational`**. Se ela não veio, o servidor ainda não está pronto, ou não vai ficar.

## A anatomia de uma linha

```text uma linha do ce.log
2027.01.01 10:31:04 INFO  ce[98853a4a-92ac-48dd-a07a-8f6ae4b58850][o.s.c.t.CeWorkerImpl] Executed task | 
project=oficina | type=REPORT | id=98853a4a-92ac-48dd-a07a-8f6ae4b58850 | submitter=admin | 
status=SUCCESS | time=338ms
```

Hora, nível, um código entre colchetes, quem escreveu e o que houve. O código se repete em todas as linhas **da mesma tarefa**: copie e filtre por ele.

## Os níveis

| Nível | Significa |
| --- | --- |
| `ERROR` | Algo falhou |
| `WARN` | Seguiu em frente, mas leia |
| `INFO` | A vida normal |
| `DEBUG` | Tudo, com muito detalhe |

Aumente na tela, em **Administration, System**, só enquanto procura. Em `DEBUG` o arquivo cresce depressa, e o nível volta ao normal quando o servidor reinicia.

```ramos
Por onde começo?
A tela nem abre -> sonar.log
A tela abre, e um botão dá erro -> web.log
A análise terminou no CI e não apareceu -> ce.log
A busca falha, ou há aviso de disco -> es.log
```

> [!sim] Log conta segredos
>
> Logs têm nomes, endereços e chaves de projeto. Antes de colar um no fórum, leia linha por linha.

> [!atencao] O caderno certo
>
> Descubra o setor, abra o caderno dele, e procure o primeiro erro, não o último.
