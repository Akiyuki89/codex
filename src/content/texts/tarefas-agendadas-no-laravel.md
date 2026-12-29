> [!definicao]
>
> O **agendador** do Laravel guarda a agenda de tarefas no próprio projeto, em PHP. O relógio do servidor chama o Laravel **a cada minuto**, e ele decide o que está na hora.

> [!analogia] O despertador e a agenda
>
> Você poderia ter um despertador para cada coisa: um do remédio, um do lixo, um da reunião. Em uma semana, ninguém sabe qual é qual. Melhor **um só**, que toca de hora em hora, e uma **agenda** no bolso: tocou, você abre e vê se há algo agora. Mudou um horário? Só a agenda muda.

```animacao
despertador-e-agenda-php
```

## A linha do servidor

Uma vez, no `crontab` do usuário da aplicação:

```bash
* * * * * cd /var/www/loja && php artisan schedule:run >> /dev/null 2>&1
```

Nunca mais você mexe nela.

## A agenda

```php routes/console.php
<?php

use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schedule;

Artisan::command('entregas:lembrar', fn () => $this->info('3 lembretes enviados'))
    ->purpose('Avisa quem recebe flores hoje');

Schedule::command('entregas:lembrar')
    ->dailyAt('07:00')
    ->timezone('America/Sao_Paulo')
    ->withoutOverlapping(30)
    ->onOneServer()
    ->onFailure(fn () => Log::critical('Os lembretes de entrega não saíram'));

Schedule::command('backup:clean')->weeklyOn(1, '03:30');

Schedule::call(fn () => Log::info('conferindo o estoque'))
    ->name('conferir-estoque')
    ->everyFiveMinutes()
    ->between('08:00', '19:00')
    ->weekdays();
```

```bash saída
$ php artisan schedule:list
  0   10 * * *    php artisan entregas:lembrar ............... Next Due: …
  30  3  * * 1    php artisan backup:clean ..................... Next Due: …
  */5 *  * * 1-5  conferir-estoque .......................... Next Due: …

$ php artisan entregas:lembrar
3 lembretes enviados
```

A primeira coluna é o horário no formato do cron. O `07:00` de São Paulo aparece na lista no fuso da aplicação.

## Atropelo

A conferência roda a cada cinco minutos e um dia demora doze. Sem cuidado, três estariam rodando juntas, uma atrapalhando a outra. `withoutOverlapping()` deixa a próxima de fora enquanto a anterior não acaba.

O número é a validade da trava, em minutos. O padrão são **24 horas**: se o servidor cair no meio, a tarefa fica um dia inteiro sem rodar. Ponha um valor um pouco maior que o tempo normal.

## Dois servidores

Os dois têm o cron, e os dois mandariam os lembretes. `onOneServer()` faz o primeiro pegar a trava. Precisa de um cache compartilhado: Redis ou banco.

## Fuso

Servidor quase sempre está em UTC. `dailyAt('07:00')` sem o fuso manda o lembrete às **quatro da manhã** em São Paulo.

E evite horários entre meia-noite e três da manhã em países com horário de verão. Nesses dias, uma hora não existe, e outra acontece duas vezes.

## Tarefa longa vai para a fila

O agendador roda uma depois da outra. Uma tarefa de vinte minutos **atrasa** as outras. Agende um job:

```php
Schedule::job(new GerarRelatorioDoDia)->dailyAt('06:00');
```

O agendador só põe na fila, e segue.

## O silêncio

O pior defeito de uma tarefa agendada: ela **para**, e ninguém nota. O cron sumiu na troca de servidor, e o backup não roda há dois meses.

- `onFailure` avisa quando deu errado.
- `->pingOnSuccess($endereco)` chama um serviço de vigia quando deu certo. Se a chamada **não vier**, o vigia avisa você.

O segundo é o que pega o silêncio. Nenhum aviso de dentro consegue dizer “eu não rodei”.

## No dia a dia

| Comando | Faz |
| --- | --- |
| `schedule:list` | Mostra a agenda |
| `schedule:test` | Roda uma agora, para experimentar |
| `schedule:work` | Em casa, no lugar do cron |
| `schedule:pause` e `schedule:resume` | Para e volta, sem mexer no servidor |

## O que fica

- [ ] O servidor tem uma linha só no cron.
- [ ] Cada tarefa tem fuso e trava.
- [ ] As demoradas vão para a fila.
- [ ] Um vigia de fora percebe se a agenda parar.

> [!nao] Preciso de algo a cada dez segundos
>
> Existe `everyTenSeconds()`. O `schedule:run` fica vivo durante o minuto. Ao publicar, chame `schedule:interrupt`, para ele largar o código antigo.

> [!atencao] Lembre assim
>
> Um despertador, uma agenda. Muda-se só a agenda.
