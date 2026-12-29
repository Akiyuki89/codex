> [!definicao]
>
> Ajustar o **PHP-FPM** é escolher quantos processos atendem o site e quando trocá-los. Poucos deixam fila com o servidor folgado. Demais acabam com a memória ou derrubam o banco.

> [!analogia] As bombas do posto
>
> O carro leva cinco minutos na bomba, quase todo o tempo **parado enquanto enche**. Um frentista cuida de quatro. Já na troca de óleo ele trabalha sem parar, e quatro carros por frentista só criariam quatro serviços atrasados. O número certo depende do tipo de serviço.

```animacao
bombas-do-posto-php
```

## Quanto cada um ocupa

Olhe os processos com o site em uso, e não logo depois de ligar. O `ps` mostra a memória, mas conta várias vezes a parte **dividida**, como o OPcache. O valor justo é o **PSS**, que reparte o que é dividido:

```bash
for p in $(pgrep -f '^php-fpm: pool'); do
    grep '^Pss:' /proc/$p/smaps_rollup
done
```

```text saída
Pss:               34850 kB
Pss:               34891 kB
Pss:               34892 kB
Pss:               34971 kB
```

O valor está em kB. Esta página monta uma lista de 2 milhões de números, e por isso ocupa mais que uma comum. Pegue o maior, e não a média:

```text
memória reservada ao PHP       2.048 MB
o maior trabalhador               35 MB
2.048 / 35                  =  58 trabalhadores, no máximo
```

Esse é o **teto**. Se é um bom número, o teste diz.

## Página que espera

Uma visita que passa 100 ms parada, como quem aguarda o banco. Quarenta clientes ao mesmo tempo:

```text saída
 2 trabalhadores:  19 visitas por segundo, p95 2008 ms
 8 trabalhadores:  77 visitas por segundo, p95 503 ms
32 trabalhadores: 264 visitas por segundo, p95 200 ms
```

As visitas subiram quase na mesma proporção dos trabalhadores. O processador estava à toa.

## Página que calcula

Agora uma visita que ocupa o processador, em um ambiente com 4 núcleos:

```text saída
 2 trabalhadores: 251 visitas por segundo, p95 165 ms
 4 trabalhadores: 452 visitas por segundo, p95 95 ms
32 trabalhadores: 328 visitas por segundo, p95 206 ms
```

De 2 para 4, quase dobrou. De 4 para 32, **piorou**: os núcleos já estavam cheios, e os processos passaram a disputar.

Um site real mistura os dois. Comece entre 2 e 4 vezes o número de núcleos, respeite o teto da memória, e suba **medindo**.

## A conta do banco

Cada trabalhador pode abrir uma conexão. Quatro servidores com 50 trabalhadores são 200 conexões, mais as filas. O PostgreSQL aceita 100 por padrão, e o excedente recebe erro.

As saídas: menos trabalhadores, um limite maior no banco ou um intermediário como o **PgBouncer**, que divide poucas conexões entre muitos processos.

## Achar a linha lenta

O FPM pode anotar **onde** a visita está quando passa do tempo:

```ini
request_slowlog_timeout = 1s
slowlog = /var/log/php-fpm/lentas.log
request_terminate_timeout = 30s
```

Uma visita de 2 segundos deixa isto:

```text saída
[29-Dec-2026 20:19:03]  [pool loja] pid 58990
script_filename = public/index.php
[0x0000795b98c15140] sleep() public/index.php:5
[0x0000795b98c150e0] consultarFornecedor() public/index.php:10
[0x0000795b98c15080] montarVitrine() public/index.php:13
```

De baixo para cima: a página chamou `montarVitrine`, que chamou `consultarFornecedor`, que estava dormindo na linha 5. É a melhor ferramenta para produção, porque não atrasa as visitas normais.

O FPM precisa de permissão do sistema para espiar outro processo. Em contêiner, isso pode estar bloqueado.

## Trocar de tempos em tempos

`pm.max_requests = 500` substitui o trabalhador depois de 500 visitas. É proteção contra memória que cresce aos poucos. Muito baixo, como 10, faz o servidor passar o tempo criando processos.

## Roteiro

- [ ] Medir a memória do maior trabalhador e calcular o teto.
- [ ] Começar com 2 a 4 vezes os núcleos.
- [ ] Testar com carga parecida com a real.
- [ ] Somar as conexões e comparar com o limite do banco.
- [ ] Ligar o slowlog.
- [ ] Acompanhar a fila e o aviso de `max_children`.

> [!nao] `static` ou `dynamic`
>
> Se o servidor é só do site, `static` é mais previsível: a memória já está reservada, e não há espera para criar processo no pico. Se ele é dividido com outros programas, `dynamic` devolve memória na calmaria.

> [!atencao] O que fica
>
> O teto vem da memória. Abaixo dele, espera pede mais processos, e conta para no número de núcleos. Teste com a sua página, e confira o banco.
