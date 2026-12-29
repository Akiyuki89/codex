> [!definicao]
>
> O **Horizon** cuida das filas do Laravel quando elas estão no Redis. Ele sobe e distribui os trabalhadores e mostra em um painel o que está esperando, o que rodou e o que falhou.

> [!analogia] O gerente dos caixas
>
> O supermercado tem dez funcionárias e cinco funções. Quando a fila dos caixas cresce, o gerente **tira gente da reposição** e abre mais dois. Esvaziou, devolve. Ele também tem um quadro na parede: tempo de espera, quantos clientes por hora. Sem o gerente, cada uma ficaria no seu posto, com a fila dobrando a esquina.

```animacao
gerente-dos-caixas-php
```

## Instalar

```bash
composer require laravel/horizon
php artisan horizon:install
```

## Dizer quem faz o quê

Em `config/horizon.php`:

```php
'environments' => [
    'production' => [
        'vendas' => [
            'connection' => 'redis',
            'queue' => ['urgente', 'normal'],
            'balance' => 'auto',
            'minProcesses' => 1,
            'maxProcesses' => 8,
            'balanceCooldown' => 3,
            'timeout' => 60,
            'tries' => 3,
        ],
        'relatorios' => [
            'connection' => 'redis',
            'queue' => ['relatorios'],
            'balance' => 'simple',
            'processes' => 1,
            'timeout' => 600,
            'memory' => 256,
        ],
    ],
],
```

Antes, isso ficava espalhado nos arquivos do Supervisor em cada servidor. Agora está **no projeto**, com revisão e história.

São três formas de equilibrar:

| `balance` | |
| --- | --- |
| `auto` | Mais gente onde a **espera** é maior |
| `simple` | Divide igual |
| `false` | Atende as filas na ordem da lista |

Com `auto`, a ordem da lista não dá prioridade: quem manda é a espera.

## Ver rodando

```bash saída
20 avisos na fila
$ php artisan horizon:status
   INFO  Horizon is running.  
concluídos: 19
falharam:   1
  Avisar: Endereço inválido
etiquetas:  cliente:marta
```

O comando `horizon` é **um** processo, que sobe os outros. O Supervisor do servidor cuida só dele.

## O painel

Em `/horizon`: a espera de cada fila, quantos por minuto, o tempo médio de cada job, os que falharam com o erro inteiro e um botão de tentar de novo.

As **etiquetas** ajudam muito. Ele já marca sozinho os modelos (`App\Models\Pedido:42`), e o método `tags()` acrescenta as suas. Quando a Marta liga, você busca por ela.

:::perigo
O painel mostra os dados dos jobs. Fora do ambiente local ele vem **fechado**, e quem entra é decidido em `HorizonServiceProvider`, no `viewHorizon`. Nunca abra para todos “só para testar”.
:::

## Ser avisado

```php
Horizon::routeSlackNotificationsTo($enderecoDoCanal);
```

E, em `config/horizon.php`, o limite de espera: `'waits' => ['redis:urgente' => 30]`. Passou de 30 segundos, chega um aviso. É melhor medida que o tamanho da fila: mil tarefas rápidas podem estar ótimas.

Para os gráficos funcionarem, agende `horizon:snapshot` a cada cinco minutos.

## Ao publicar

`php artisan horizon:terminate` espera os jobs atuais e sai. O Supervisor sobe a versão nova. Dê a ele tempo: `stopwaitsecs` maior que o seu job mais longo.

## Vale?

| Vale | Não precisa |
| --- | --- |
| Várias filas com ritmos diferentes | Uma fila, alguns jobs por minuto |
| O Redis já existe | Só o banco |
| Alguém olha o painel | Ninguém vai olhar |

Usa outra fila, como SQS? O [Pulse](/conceitos/telescope-pulse-e-depuracao) mostra filas de qualquer tipo, sem gerenciar os processos.

## O que fica

- [ ] A fila está no Redis, com memória que não descarta chaves.
- [ ] O painel só abre para quem deve.
- [ ] Há alerta por tempo de espera.
- [ ] A publicação chama `horizon:terminate`.

> [!nao] O Redis apaga jobs quando enche?
>
> Se estiver configurado como cache, com `allkeys-lru`, apaga. Fila precisa de um Redis com `noeviction`, separado do cache.

> [!atencao] Lembre assim
>
> O gerente abre caixa onde a fila cresce. E tem um quadro na parede.
