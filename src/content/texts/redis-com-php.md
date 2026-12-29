> [!definicao]
>
> O **Redis** é um programa que guarda dados na **memória**, por nome. Ele responde em frações de milissegundo. Em troca, cabe menos coisa, e por isso serve para o que é **temporário** ou pode ser refeito.

> [!analogia] O balcão e o depósito
>
> No depósito há de tudo, e buscar leva dois minutos. No balcão cabem dez coisas, ao alcance da mão. O Nino deixa ali o que **mais sai**. No fim do dia, joga fora o que murchou. Se alguém levar o que estava no balcão, não se perdeu nada: o depósito tem mais. O livro-caixa, esse, **nunca** fica no balcão.

```animacao
balcao-e-deposito-php
```

## Conectar

A extensão `redis` é escrita em C e é a mais rápida. A biblioteca `predis/predis` faz o mesmo só com PHP e não exige instalar nada no servidor.

```php conectar.php
<?php
declare(strict_types=1);

$redis = new Redis();
$redis->connect('127.0.0.1', 6379, timeout: 2.0);

$redis->set('recado', 'Ligar para a Marta');
echo $redis->get('recado'), "\n";

var_dump($redis->get('nao-existe'));
$redis->del('recado');
```

Rodando com `php conectar.php`:

```text saída
Ligar para a Marta
bool(false)
```

Quando não existe, vem `false`.

## Cache

A vitrine leva 300 milissegundos para montar e é igual para todo mundo. Monte uma vez por minuto:

```php cache.php
<?php
declare(strict_types=1);

$redis = require 'base.php';

/** @param callable(): array<mixed> $montar */
function lembrar(Redis $redis, string $chave, int $segundos, callable $montar): array
{
    $guardado = $redis->get($chave);

    if ($guardado !== false) {
        return json_decode($guardado, true, flags: JSON_THROW_ON_ERROR);
    }

    $valor = $montar();
    $redis->setex($chave, $segundos, json_encode($valor, JSON_THROW_ON_ERROR));

    return $valor;
}

$vitrine = function (): array {
    echo "  (fui ao banco)\n";
    usleep(300_000);

    return ['rosa' => 550, 'lirio' => 1200];
};

foreach ([1, 2] as $visita) {
    $t = hrtime(true);
    $v = lembrar($redis, 'vitrine', 60, $vitrine);
    $ms = (hrtime(true) - $t) / 1e6;
    echo "visita $visita: ", count($v), ' flores, ', $ms < 50 ? 'menos de 50 ms' : 'mais de 300 ms', "\n";
}

echo 'vence em ', $redis->ttl('vitrine'), " s\n";
```

Rodando com `php cache.php`:

```text saída
  (fui ao banco)
visita 1: 2 flores, mais de 300 ms
visita 2: 2 flores, menos de 50 ms
vence em 60 s
```

`setex` grava **com prazo**. Passado o minuto, a chave some sozinha, e a próxima visita refaz.

Quando o preço mudar, apague a chave: `$redis->del('vitrine')`. Senão a vitrine mente por até um minuto. Às vezes isso é aceitável; decida de propósito.

## Contar sem errar

```php contar.php
<?php
declare(strict_types=1);

$redis = require 'base.php';

function podeTentar(Redis $redis, string $quem, int $limite, int $segundos): bool
{
    $chave = "tentativas:$quem";
    $vezes = $redis->incr($chave);

    if ($vezes === 1) {
        $redis->expire($chave, $segundos);
    }

    return $vezes <= $limite;
}

$redis->del('tentativas:marta');

for ($i = 1; $i <= 5; $i++) {
    echo $i, podeTentar($redis, 'marta', 3, 60) ? ' pode' : ' espere', "\n";
}
```

Rodando com `php contar.php`:

```text saída
1 pode
2 pode
3 pode
4 espere
5 espere
```

`incr` soma e devolve **em um passo só**. Mil pessoas ao mesmo tempo, e nenhum número se repete. É a base do limite de tentativas de senha.

:::nota
Se o programa cair entre o `incr` e o `expire`, a chave fica sem prazo. Para uso sério, os frameworks juntam os dois em um comando só. Use o limitador deles.
:::

## Mais que texto

| Estrutura | Serve para |
| --- | --- |
| Texto e número | Cache, contador |
| Hash | Uma ficha com campos |
| Lista | Fila simples |
| Conjunto | “Quem já curtiu”, sem repetir |
| Conjunto ordenado | Ranking |

```php ranking.php
<?php
declare(strict_types=1);

$redis = require 'base.php';
$redis->del('vendidas');

foreach (['rosa' => 30, 'lirio' => 8, 'cravo' => 12] as $flor => $qtd) {
    $redis->zIncrBy('vendidas', $qtd, $flor);
}
$redis->zIncrBy('vendidas', 10, 'lirio');

foreach ($redis->zRevRange('vendidas', 0, 1, true) as $flor => $qtd) {
    echo "$flor: $qtd\n";
}
```

Rodando com `php ranking.php`:

```text saída
rosa: 30
lirio: 18
```

## Sessões no Redis

Com dois servidores, a sessão guardada em arquivo no primeiro não existe no segundo. No Redis, os dois enxergam:

```ini
session.save_handler = redis
session.save_path = "tcp://redis:6379"
```

## Quando ele cai

A pergunta que separa o uso certo do errado: **se o Redis sumir agora, o que se perde?**

- Cache: nada. O site fica lento por uns minutos. O seu código deve seguir sem ele, e não quebrar.
- Sessão: todos precisam entrar de novo.
- Pedido que só estava lá: **perdeu-se a venda**. Pedido vai no banco.

:::perigo
O Redis não deve ficar aberto para a internet. Rede interna, senha e só. Servidor exposto é encontrado e invadido em horas.
:::

## O que fica

- [ ] Toda chave de cache tem prazo.
- [ ] Os nomes têm prefixo: `loja:vitrine`.
- [ ] Se ele cair, o site continua.
- [ ] Guardo JSON, e não `serialize` de objeto.

> [!nao] Redis ou Valkey?
>
> Em 2024 a licença do Redis mudou, e parte da comunidade criou o **Valkey**, compatível. Em 2025 o Redis voltou a ter uma opção de código aberto. Para o seu PHP, os dois funcionam com o mesmo código.

> [!atencao] Lembre assim
>
> No balcão, o que mais sai. O livro-caixa fica no cofre.
