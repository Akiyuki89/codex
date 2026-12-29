> [!definicao]
>
> **Telescope** guarda cada requisição com tudo que ela fez: consultas, e-mails, jobs, erros. **Pulse** guarda só somas e médias, e mostra o que está lento ou sobrecarregado agora. O primeiro é para investigar. O segundo, para vigiar.

> [!analogia] O microscópio e o painel do carro
>
> No laboratório, o microscópio mostra cada célula. É maravilhoso, lento, e ninguém dirige olhando por um. No carro, o **painel** tem quatro ponteiros. Não explica por que o motor esquentou, e avisa **a tempo**. Quem troca um pelo outro bate o carro, ou não descobre a doença.

```animacao
microscopio-e-painel-php
```

## Antes de tudo: `dd`

```php
dump($pedido);                  // mostra e continua
dd($pedido->toArray());         // mostra e para
Pedido::aberto()->dd();         // mostra o SQL da consulta
$resposta->dump();              // no teste
```

`dd` quer dizer *dump and die*. Resolve metade dos casos. Só não esqueça um no código: uma regra do Pint ou um teste de arquitetura pega isso no CI.

## Pail: o registro ao vivo

```bash
php artisan pail --filter="Prefeitura"
```

Mostra as linhas do registro conforme chegam, coloridas, em uma janela do terminal.

## Telescope

```bash
composer require laravel/telescope --dev
php artisan telescope:install && php artisan migrate
```

O que ele guardou de uma visita à tela de pedidos:

```text saída
GET /pedidos  200

6 consultas:
  select * from "pedidos"
  select * from "clientes" where "clientes"."id" = 1 limit 1
  select * from "clientes" where "clientes"."id" = 2 limit 1
  select * from "clientes" where "clientes"."id" = 3 limit 1
  select * from "clientes" where "clientes"."id" = 4 limit 1
  select * from "clientes" where "clientes"."id" = 5 limit 1

iguais, mudando só o número: 5
```

Está ali, desenhado, o [N+1](/conceitos/carregamento-antecipado-no-eloquent). No navegador, em `/telescope`, tudo isso é clicável: a requisição leva às consultas, aos e-mails, aos jobs e às exceções dela.

**Só em casa.** Ele grava muito, inclusive o conteúdo dos formulários. Se precisar na produção por alguns dias, filtre o que guarda, feche o acesso no `TelescopeServiceProvider` e agende `telescope:prune`.

## Pulse

```bash
composer require laravel/pulse
php artisan vendor:publish --provider="Laravel\Pulse\PulseServiceProvider"
php artisan migrate
```

Em `/pulse`, em cartões:

- As rotas e as consultas mais **lentas**.
- As exceções, contadas.
- As filas e os jobs demorados.
- Quem mais usa o sistema.
- Quanto o cache acerta.
- Memória, processador e disco de cada servidor.

Ele não guarda o texto de cada visita, só os totais por período. Por isso pode ficar ligado. Com muito movimento, use a amostragem, `PULSE_…_SAMPLE_RATE=0.1`, ou a entrada pelo Redis.

O acesso se decide no gate `viewPulse`. Fora de casa, vem fechado.

## Qual usar

| Pergunta | Ferramenta |
| --- | --- |
| O que tem nesta variável? | `dd` |
| Por que este valor mudou no caminho? | [Xdebug](/conceitos/depurar-com-xdebug), passo a passo |
| O que esta tela fez? | Telescope |
| Como está o sistema agora? | Pulse |
| Que erro aconteceu ontem, com quem? | Um serviço de erros: Sentry, Flare, Nightwatch |
| Onde o tempo se perdeu entre cinco serviços? | OpenTelemetry |

## O número do pedido em tudo

```php
Context::add('pedido', $pedido->id);
```

O `Context` acrescenta esse dado a **toda** linha do registro dali em diante, e o leva junto para os jobs. Na hora de procurar, você filtra por ele.

## Saber sem procurar

Painel que ninguém olha não serve. O que importa vira **aviso**: erro novo, fila parada, página acima de dois segundos.

## O que fica

- [ ] Telescope só em desenvolvimento.
- [ ] Pulse e Telescope com acesso fechado, conferido na produção.
- [ ] `APP_DEBUG=false` na produção.
- [ ] Os erros chegam a alguém, sem ninguém ir buscar.

> [!nao] E a barra de depuração?
>
> O pacote `fruitcake/laravel-debugbar` mostra consultas e tempo no rodapé da página. Muita gente prefere, em casa. Escolha uma das duas.

> [!atencao] Lembre assim
>
> Microscópio no laboratório, painel no carro.
