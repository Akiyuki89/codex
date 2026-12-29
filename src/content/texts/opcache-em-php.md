> [!definicao]
>
> O **OPcache** guarda na memória os opcodes, as instruções em que o PHP traduz cada arquivo. Na próxima visita, o PHP pega as instruções prontas e pula a tradução. Vem com o PHP, e a memória é dividida entre todos os processos que atendem o site.

> [!analogia] A massa pronta no congelador
>
> A pizzaria que faz a massa a cada pedido perde vinte minutos por pizza, e a massa sai sempre igual. A que deixa **massa pronta no congelador** só monta e assa. O sabor de cada pedido continua diferente: o que ficou pronto foi a parte que nunca muda.

```animacao
massa-no-congelador-php
```

## Quanto se ganha

Uma página que carrega 400 classes, algo parecido com um framework pequeno:

```php site/index.php
<?php

$inicio = hrtime(true);

foreach (glob(__DIR__ . '/classes/*.php') as $arquivo) {
    require $arquivo;
}

printf("400 classes em %.1f ms\n", (hrtime(true) - $inicio) / 1e6);
```

A mesma página, três visitas sem o OPcache e três com ele:

```text saída
Sem OPcache
400 classes em 21.5 ms
400 classes em 21.5 ms
400 classes em 22.8 ms

Com OPcache
400 classes em 45.1 ms
400 classes em 0.6 ms
400 classes em 0.5 ms
```

Com ele, a primeira visita paga a tradução e ainda guarda. Da segunda em diante, o tempo despenca. E é por visita, em todas as visitas.

## O arquivo mudou e a página não

De tempos em tempos, o OPcache confere a data do arquivo. Em produção costuma-se desligar essa conferência, porque os arquivos só mudam na publicação:

```ini
opcache.validate_timestamps = 0
```

Veja o que acontece quando alguém edita o arquivo no servidor:

```text saída
antes da mudança:
Rosa: R$ 6,50

arquivo no disco:
<?php echo "Rosa: R$ 7,20\n";

o que o cliente vê:
Rosa: R$ 6,50
```

O disco diz 7,20 e o cliente vê 6,50. Não é defeito: foi o combinado. Quem desliga a conferência assume o dever de **recarregar o PHP a cada publicação**:

```bash
sudo systemctl reload php8.6-fpm
```

:::perigo
Rodar `php -r "opcache_reset();"` no terminal **não limpa** o cache do site. O terminal é outro processo, com outra memória. Recarregue o serviço que atende as visitas.
:::

## As opções que importam

| Opção | Padrão | Em produção |
| --- | --- | --- |
| `opcache.enable` | ligado | ligado |
| `opcache.memory_consumption` | 128 MB | aumente se encher |
| `opcache.max_accelerated_files` | 10000 | mais que o número de arquivos `.php` do projeto |
| `opcache.validate_timestamps` | ligado | desligado, se a publicação recarrega o PHP |
| `opcache.revalidate_freq` | 2 segundos | só vale com a conferência ligada |

No computador de quem programa, deixe a conferência ligada e `revalidate_freq` em zero. Salvou, apareceu.

Conte os arquivos antes de escolher o limite, com a pasta `vendor` junto:

```bash
find . -name '*.php' | wc -l
```

## Está servindo?

```php loja/estado.php
<?php

$e = opcache_get_status(false);
$n = $e['opcache_statistics'];

printf("arquivos guardados: %d\n", $n['num_cached_scripts']);
printf("acertos: %d, falhas: %d\n", $n['hits'], $n['misses']);
printf("memória livre: %d MB\n", $e['memory_usage']['free_memory'] / 1024 / 1024);
printf("cheio? %s\n", $e['cache_full'] ? 'sim' : 'não');
```

Rodando com `php loja/estado.php`:

```text saída
arquivos guardados: 2
acertos: 7, falhas: 2
memória livre: 119 MB
cheio? não
```

**Acerto** é quando os opcodes já estavam lá. Falhas são esperadas na primeira visita a cada arquivo. Se elas continuam crescendo no site em uso, o cache está cheio ou o limite de arquivos ficou pequeno. Não deixe uma página dessas aberta ao público.

> [!nao] Pré-carga, para poucos casos
>
> A opção `opcache.preload` carrega um conjunto de classes quando o PHP liga, e elas ficam prontas para todas as visitas. O ganho extra costuma ser pequeno, e mudar uma dessas classes exige reiniciar. Meça antes de adotar.

> [!atencao] O que fica
>
> Ligado, com memória e limite de arquivos folgados. Se desligar a conferência de datas, recarregue o PHP em toda publicação.
