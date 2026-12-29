> [!definicao]
>
> O **PHP-FPM**, *FastCGI Process Manager*, é o programa que deixa processos PHP ligados, esperando visitas. O servidor web recebe o pedido e o repassa por um protocolo chamado **FastCGI**. Um grupo de processos com a mesma configuração se chama ***pool***.

> [!analogia] Os caixas da padaria
>
> A gerente abriu quatro caixas. Cada caixa atende **uma pessoa de cada vez**, do “bom dia” ao troco. Se chegam seis clientes, dois esperam. Abrir quarenta caixas acabaria com a fila, se coubessem na loja. Quem decide quantos abrir olha primeiro o tamanho do salão.

```animacao
caixas-da-padaria-php
```

## Quem é quem

```ini loja.conf
[loja]
user = www-data
listen = /run/php/loja.sock

pm = static
pm.max_children = 2
```

- **`[loja]`** é o nome do *pool*.
- **`user`** é o usuário do sistema que roda o código. Dê a ele só o necessário.
- **`listen`** é onde o FPM espera os pedidos. Aqui é um **socket**, um arquivo especial por onde dois programas do mesmo computador conversam. Também poderia ser um endereço, como `127.0.0.1:9000`.
- **`pm.max_children`** é o número máximo de trabalhadores.

Com o serviço ligado, a lista de processos mostra a hierarquia:

```text saída
    PID    PPID COMMAND
  46208   46205 php-fpm: master process (php-fpm.conf)
  46213   46208 php-fpm: pool loja
  46214   46208 php-fpm: pool loja
```

`PPID` é o processo pai. Os dois trabalhadores são filhos do **mestre**, que não atende ninguém: ele cria, vigia e substitui os outros.

## A fila

Uma página que demora 1 segundo, dois trabalhadores e quatro clientes ao mesmo tempo:

```text saída
um cliente esperou 1.0 s
um cliente esperou 1.0 s
um cliente esperou 2.0 s
um cliente esperou 2.0 s
```

Dois foram atendidos na hora. Os outros dois esperaram **uma vez na fila e outra no atendimento**. Com o banco lento, é assim que um site inteiro para: não falta processador, faltam trabalhadores livres.

## Três jeitos de contratar

| `pm` | Como funciona | Combina com |
| --- | --- | --- |
| `static` | número fixo, sempre ligado | servidor dedicado ao site |
| `dynamic` | mantém alguns de folga e cria mais no aperto | servidor dividido, uso comum |
| `ondemand` | cria quando chega visita e desliga depois | muitos sites com pouca visita |

No `dynamic`, três opções definem a folga: `pm.start_servers`, `pm.min_spare_servers` e `pm.max_spare_servers`.

## Quantos trabalhadores

A conta começa pela memória. Descubra quanto cada trabalhador ocupa com o site em uso e divida:

```text
memória para o PHP          2.000 MB
cada trabalhador               50 MB
2.000 / 50                  = 40 trabalhadores
```

Passar disso faz o servidor usar o disco como memória, e tudo fica muito lento. Guarde uma parte para o sistema, para o banco e para o OPcache.

Mais trabalhadores também significam **mais conexões com o banco**, uma por processo. O limite do PostgreSQL costuma ser 100.

## Quando o log avisa

Com `dynamic` e limite de 3, seis clientes ao mesmo tempo deixam este rastro no log do FPM:

```text saída
[29-Dec-2026 20:03:41] WARNING: [pool loja] server reached pm.max_children setting (3), consider raising it
```

“Reached pm.max_children” quer dizer: **a fila começou**. Antes de aumentar o número, descubra por que os trabalhadores demoram. Dobrar o limite com o banco travado só dobra os travados.

## Freios úteis

| Opção | Para quê |
| --- | --- |
| `pm.max_requests` | trocar o trabalhador depois de N visitas, o que contém vazamentos de memória |
| `request_terminate_timeout` | encerrar uma visita que passou do tempo |
| `request_slowlog_timeout` e `slowlog` | anotar em que linha a visita lenta estava |
| `pm.status_path` | uma página com fila, ativos e ociosos; **nunca aberta ao público** |

Use um *pool* por site quando o servidor hospeda vários: usuários separados, limites separados, e um site lento não prende os trabalhadores do outro.

> [!nao] O `php.ini` do site não é o do terminal
>
> O FPM e a linha de comando costumam ler arquivos de configuração diferentes. Você muda um, testa no terminal, e o site continua igual. Confira qual arquivo cada um carrega, e recarregue o FPM depois da mudança.

> [!atencao] O que fica
>
> Um trabalhador, uma visita por vez. O limite sai da memória disponível. Fila crescendo pede investigação antes de mais trabalhadores.
