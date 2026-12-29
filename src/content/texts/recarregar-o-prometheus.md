> [!definicao]
>
> **Recarregar** é pedir ao Prometheus que **leia o arquivo de novo** sem desligar. Os alvos e as regras mudam na hora, a memória continua cheia e nenhuma coleta se perde.

> [!analogia] Trocar o pneu na parada
>
> Desligar o ônibus e mandar todo mundo descer para trocar o itinerário não faz sentido. O motorista **recebe a folha nova pela janela** e segue. Se a folha estiver ilegível, ele **continua na rota antiga**, e o problema é que ninguém fica sabendo.

```animacao
folha-pela-janela
```

## Os três jeitos

**1. Um sinal do Linux.** `HUP` é um aviso que programas costumam entender como “releia a configuração”:

```bash
kill -HUP $(pgrep -x prometheus)
```

Se você instalou com systemd, é o `systemctl reload prometheus`.

**2. Um pedido pela rede.** Vem desligado. Para ligar, inicie com `--web.enable-lifecycle`:

```bash
curl -X POST localhost:9090/-/reload
```

A mesma opção também libera o endereço `/-/quit`, que **desliga** o Prometheus. Só use com a porta protegida.

**3. Sozinho.** Com a opção `--config.auto-reload`, ele confere o arquivo a cada 30 segundos e recarrega se mudou. É prático em contêineres.

## Vendo funcionar

Um alvo só, por enquanto:

```text saída
http://localhost:8000/metrics
```

Acrescentamos o próprio Prometheus como segundo job e recarregamos:

```bash
promtool check config prometheus.yml && curl -X POST localhost:9090/-/reload
```

```text saída
http://localhost:8000/metrics
http://localhost:9090/metrics
```

O `&&` faz a segunda parte rodar só se a primeira deu certo. É o jeito seguro: conferir, e só então recarregar.

## Quando o arquivo está errado

Alguém salva o arquivo com um erro de digitação e recarrega sem conferir:

```text resposta
failed to reload config: couldn't load configuration (--config.file="prometheus.yml"): parsing 
YAML file prometheus.yml: yaml: unmarshal errors:
  line 5: field static_config not found in type config.ScrapeConfig
  line 8: field static_config not found in type config.ScrapeConfig
```

O Prometheus recusou. E o que ele faz agora?

```promql
up
```

```text resposta
up{instance="localhost:8000", job="pizzaria"} => 1
up{instance="localhost:9090", job="prometheus"} => 1
```

Continua trabalhando com a configuração **anterior**. Isso protege você, e também esconde o problema. Se ninguém leu a mensagem, a equipe acha que o alerta novo está valendo.

Há uma métrica só para isso. Vale 1 quando a última recarga deu certo:

```promql
prometheus_config_last_reload_successful
```

```text resposta
prometheus_config_last_reload_successful{instance="localhost:9090", job="prometheus"} => 0
```

É um dos primeiros alertas que toda instalação deve ter:

```yaml
- alert: ConfiguracaoDoPrometheusRecusada
  expr: prometheus_config_last_reload_successful == 0
  for: 10m
```

## O que muda na recarga e o que não muda

| Muda sem reiniciar | Pede reinício |
| --- | --- |
| jobs e alvos | `--storage.tsdb.path` |
| regras e alertas | `--web.listen-address` |
| endereço do Alertmanager | `--web.enable-lifecycle` |
| prazo de retenção no arquivo | atualizar a versão |

A regra: o que está no **arquivo** recarrega, o que está na **linha de comando** reinicia.

Os arquivos de lista do `file_sd` nem precisam disso. O Prometheus percebe a mudança sozinho.

## O caminho completo

**Da mudança ao ar**

```fluxo
Editar | em um ramo do Git
Conferir | promtool, no CI
Publicar | copiar o arquivo
Recarregar | reload
Confirmar | a métrica vale 1?
```

O último passo é o que mais se esquece.

> [!nao] Reiniciar por hábito
>
> Ao reiniciar, o Prometheus relê o diário inteiro. Em um servidor grande são minutos **sem coleta e sem alerta**. Para mudar um alvo, recarregue.

> [!atencao] Contêiner com um arquivo só montado
>
> Muitos editores salvam criando um arquivo **novo** com o mesmo nome. O contêiner continua preso ao antigo, e a recarga lê a versão velha. Monte a **pasta** inteira, e não o arquivo.
