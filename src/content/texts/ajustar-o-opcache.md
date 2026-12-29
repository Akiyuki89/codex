> [!definicao]
>
> Ajustar o **OPcache** é dar a ele espaço para todos os arquivos do projeto. O **OPcache** guarda na memória os opcodes, as instruções prontas de cada arquivo PHP. Se não cabe tudo, parte dos arquivos é traduzida de novo a cada visita.

> [!analogia] O armário da cozinha
>
> Com espaço para vinte panelas, tudo fica à mão. Com espaço para doze, as outras oito moram na garagem, e **toda receita que usa uma delas** exige a caminhada. Comprar um armário de duzentas também não acelera nada: as vinte já cabiam.

```animacao
armario-da-cozinha-php
```

## Cheio ou folgado

Um projeto de teste com 900 classes, em duas configurações:

```text saída
Com 8 MB
  tempo para carregar 51.2 ms
  arquivos guardados  133 de 16229
  memória usada       7 de 8 MB
  textos              1.9 de 4.0 MB
  cheio               sim

Com 128 MB
  tempo para carregar 0.4 ms
  arquivos guardados  902 de 16229
  memória usada       31 de 128 MB
  textos              4.9 de 8.0 MB
  cheio               não
```

Com pouco espaço, o cache guardou uma parte e parou. O resto é traduzido em **toda visita**. Nenhum erro aparece: a única pista é a lentidão e o campo `cache_full`.

## Os três limites

| Opção | Padrão | Como escolher |
| --- | --- | --- |
| `opcache.memory_consumption` | 128 MB | o dobro do que está em uso com o site aquecido |
| `opcache.max_accelerated_files` | 10000 | maior que o número de arquivos `.php`, com `vendor` |
| `opcache.interned_strings_buffer` | 8 MB | 16 ou 32 em projetos com framework |

***Interned strings*** são textos que se repetem no código, como nomes de classes e métodos. O PHP guarda uma cópia só, dividida por todos. Se esse espaço enche, cada processo guarda a própria cópia.

O número de arquivos é arredondado para cima, para um valor de uma lista interna. Por isso o teste mostra 16229, e não 10000.

## Conferir em produção

```php
$e = opcache_get_status(false);

$livre = $e['memory_usage']['free_memory'];
$cheio = $e['cache_full'];
$reinicios = $e['opcache_statistics']['oom_restarts'];
$acertos = $e['opcache_statistics']['opcache_hit_rate'];
```

- **`oom_restarts`** maior que zero: faltou memória, e o cache foi esvaziado para recomeçar. Aumente.
- **`hash_restarts`** maior que zero: faltou espaço para arquivos. Aumente o limite.
- **`opcache_hit_rate`** abaixo de 99% com o site aquecido: algo não está sendo guardado.

Transforme esses números em [métricas](/conceitos/metricas-em-php). Eles precisam ser lidos de dentro do FPM: no terminal, o cache é outro.

## A conferência de datas

Desligar `validate_timestamps` evita uma consulta ao disco por arquivo. Quanto isso vale, com as mesmas 900 classes:

```text saída
Conferindo a data em toda visita
  tempo para carregar 1.7 ms
Conferindo a cada 2 segundos, o padrão
  tempo para carregar 0.3 ms
Sem conferir
  tempo para carregar 0.3 ms
```

Em um disco local, o ganho sobre o padrão é pequeno. Em um disco de rede, pode ser grande. O preço é recarregar o PHP a cada publicação.

## O autoload também conta

Achar o arquivo de uma classe custa tempo. Em produção, peça ao Composer um mapa pronto:

```bash
composer install --no-dev --classmap-authoritative
```

`--classmap-authoritative` diz: “se não está no mapa, não existe”. Evita procurar no disco. Não use se o projeto cria classes durante a execução.

## Pré-carga

`opcache.preload` aponta para um arquivo PHP que roda quando o servidor liga. As classes que ele carregar ficam **prontas e ligadas** entre si, sem passar pelo autoload:

```ini
opcache.preload = /var/www/loja/preload.php
opcache.preload_user = www-data
```

O ganho sobre um OPcache folgado costuma ser pequeno, e cada mudança nessas classes exige reiniciar o serviço. Só adote se a medida mostrar.

## Uma configuração de partida

```ini
opcache.enable = 1
opcache.memory_consumption = 256
opcache.interned_strings_buffer = 32
opcache.max_accelerated_files = 20000
opcache.validate_timestamps = 0
```

Com a última linha, a publicação **precisa** recarregar o PHP.

> [!nao] O que ele não resolve
>
> O OPcache acelera o carregamento do código. Se a página gasta 800 ms em consultas, ele economiza 10. Faça, porque é de graça, e siga para o que é caro.

> [!atencao] O que fica
>
> Caber tudo é o que importa. Olhe `cache_full`, os reinícios e a taxa de acerto. Mais espaço que o necessário não acelera nada.
