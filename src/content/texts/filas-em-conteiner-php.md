> [!definicao]
>
> Um **trabalhador de fila** é um programa que fica ligado, pega tarefas e as executa. Em contêiner, ele é um serviço separado do site. **Sinal** é o aviso que o sistema manda a um processo, como “termine, por favor”.

> [!analogia] O apito da fábrica
>
> Na fábrica, o apito longo encerra o turno: cada um acaba a peça e sai. Um operário veio de outra fábrica, onde o fim do turno era **um apito curto duplo**. O longo tocou, ele não reconheceu e continuou. Apagaram a luz com a peça pela metade na máquina.

```animacao
apito-da-fabrica-php
```

## Mesma imagem, outro comando

```yaml
  fila:
    build: .
    command: ["php", "trabalhador.php"]
    stop_grace_period: 30s
    restart: unless-stopped
```

Usar a mesma imagem garante que o site e a fila tenham **a mesma versão** do código.

Em um servidor comum, o Supervisor religa o processo que caiu. Em contêiner, `restart` faz esse papel, e você não precisa dele.

## A pegadinha

Este trabalhador trata o `SIGTERM`, o pedido padrão de parada:

```php
pcntl_async_signals(true);
pcntl_signal(SIGTERM, function () use (&$parar): void {
    echo "recebi o pedido de parada\n";
    $parar = true;
});
```

Cada tarefa leva 3 segundos. Mandei parar, com 6 segundos de prazo:

```text saída
esperando tarefas
tarefa 1 começou
tarefa 1 terminou
tarefa 2 começou
tarefa 2 terminou
tarefa 3 começou
código de saída 137
```

Não houve “recebi o pedido”. Ele continuou trabalhando até o prazo acabar, e foi **morto no meio da tarefa 3**. O código 137 é a marca da morte forçada.

O motivo está na imagem:

```bash
docker image inspect loja --format '{{.Config.StopSignal}}'
```

```text
SIGQUIT
```

A imagem `php:fpm` avisa a parada com **`SIGQUIT`**, porque é o sinal que faz o FPM esperar as visitas acabarem. Quem usa essa imagem para outra coisa herda o sinal.

## O conserto

Tratar os dois:

```php trabalhador.php
<?php

$parar = false;
pcntl_async_signals(true);

foreach ([SIGTERM, SIGQUIT] as $sinal) {
    pcntl_signal($sinal, function () use (&$parar): void {
        echo "recebi o pedido de parada\n";
        $parar = true;
    });
}

echo "esperando tarefas\n";

for ($n = 1; ! $parar; $n++) {
    echo "tarefa $n começou\n";
    $fim = microtime(true) + 3;

    while (microtime(true) < $fim) {
        usleep(50_000);        // o trabalho
    }

    echo "tarefa $n terminou\n";
}

echo "saí por bem\n";
```

Rodando com `php trabalhador.php`:

```text saída
esperando tarefas
tarefa 1 começou
tarefa 1 terminou
tarefa 2 começou
recebi o pedido de parada
tarefa 2 terminou
saí por bem
código de saída 0
```

Terminou a tarefa e saiu com código 0. Uma alternativa sem mexer no código é `stop_signal: SIGTERM` no Compose. O `queue:work` do Laravel já trata os dois.

:::nota
Escreva o comando em forma de lista, `["php", "trabalhador.php"]`. Em forma de texto, o Docker liga um terminal no meio, o sinal vai para ele, e o seu programa pode nunca saber.
:::

## Quanto tempo dar

O padrão do Docker é 10 segundos. O prazo precisa ser **maior que a tarefa mais longa**. Se há tarefas de cinco minutos, divida-as em pedaços. Esperar cinco minutos a cada publicação não funciona.

E algo sempre pode ser morto no meio: falta de energia, memória. Por isso a tarefa precisa poder rodar duas vezes sem estragar nada. É a [idempotência](/conceitos/consumidor-idempotente).

## Mais cópias

```bash
docker compose up -d --scale fila=3
```

```text saída
fila codex-flor-fila-1 running
fila codex-flor-fila-2 running
fila codex-flor-fila-3 running
php codex-flor-php-1 running
web codex-flor-web-1 running
```

Três trabalhadores dividem a mesma fila. Olhe dois números para decidir quantos: o tamanho da fila e a **idade da tarefa mais antiga**. O segundo é o que o cliente sente.

Se há tarefas urgentes e demoradas, separe em filas diferentes, com um serviço para cada. Senão, o e-mail de senha espera atrás do relatório do mês.

## Saúde

O trabalhador não tem porta para testar. Uma saída simples: ele grava a hora em um arquivo a cada volta, e a verificação confere se o arquivo é recente.

```yaml
    healthcheck:
      test: ["CMD-SHELL", "test $$(( $$(date +%s) - $$(stat -c %Y /tmp/vivo) )) -lt 60"]
```

E ponha limites: de memória no contêiner, e de tarefas ou de tempo no próprio programa, para ele se renovar.

## Tarefas agendadas

O `cron` dentro de contêiner dá trabalho: roda como administrador e esconde os logs. Prefira um serviço com um laço, como o `schedule:work` do Laravel, ou o agendador da plataforma. E ligue **uma** cópia só, senão o relatório sai três vezes.

> [!nao] Publicar também reinicia a fila
>
> O código fica na memória do processo. Atualizou o site e esqueceu a fila? Ela segue com a regra antiga. Com a mesma imagem e o mesmo `up -d`, os dois trocam juntos.

> [!atencao] O que fica
>
> Mesma imagem, um processo por contêiner, os dois sinais tratados e prazo maior que a tarefa. 137 no código de saída quer dizer que alguém morreu trabalhando.
