> [!definicao]
>
> **FrankenPHP** é um servidor de aplicações que junta o **Caddy**, um servidor web, e o PHP no mesmo programa. No **modo worker**, o sistema é carregado uma vez e continua na memória, atendendo uma visita após a outra.

> [!analogia] O amolador de facas
>
> Uma oficina tem balcão, depósito e bancada, e a faca passa por três mãos. O amolador da rua leva **tudo na bicicleta**: atende, amola e cobra no mesmo lugar. E, se ele não para de pedalar entre um freguês e outro, a pedra já está girando quando o próximo chega.

```animacao
amolador-de-facas-php
```

## Subir um site

O programa é um arquivo só. Com a pasta `public` no lugar:

```bash
frankenphp php-server --root public --listen 127.0.0.1:8082
```

```text saída
GET /catalogo
HTTP/1.1 200 OK
Content-Type: text/html; charset=UTF-8
Server: FrankenPHP Caddy
Loja do Nino, caminho /catalogo

GET /css/loja.css
HTTP/1.1 200 OK
Content-Type: text/css; charset=utf-8
Server: FrankenPHP Caddy
h1 { color: green }
```

O arquivo saiu direto, e o endereço que não existe foi para o `index.php`. É o mesmo comportamento do Nginx com `try_files`, sem escrever nada.

Com um domínio de verdade em vez de `127.0.0.1`, e as portas 80 e 443 abertas, ele **pede e renova o certificado** HTTPS sozinho.

## O modo worker

No modo comum, cada visita começa do zero: carrega classes, lê a configuração, monta os serviços, responde e joga tudo fora. Em um framework, essa preparação costuma custar mais que a resposta.

No worker, a preparação fica **fora** do laço e a resposta fica dentro:

```php public/worker.php
<?php

ignore_user_abort(true);

// acontece uma vez, quando o processo liga
foreach (glob(__DIR__ . '/../classes/*.php') as $arquivo) {
    require $arquivo;
}

// acontece a cada visita
$atender = function (): void {
    echo 'Loja do Nino, caminho ', $_SERVER['REQUEST_URI'], "\n";
};

while (frankenphp_handle_request($atender)) {
    gc_collect_cycles();
}
```

`frankenphp_handle_request` espera a próxima visita, preenche `$_GET`, `$_POST` e os outros, chama a função e volta a esperar. Quando o servidor vai desligar, devolve `false` e o laço acaba.

A configuração do Caddy se chama `Caddyfile`:

```nginx
loja.exemplo.com.br {
    root public/
    php_server {
        worker public/worker.php 4
    }
}
```

O 4 é a quantidade de cópias prontas.

## Medindo

As mesmas 400 classes e a mesma resposta, com OPcache ligado, quatro clientes ao mesmo tempo:

```text saída
comum:  Requests per second: 4718.37 [#/sec] (mean)
worker: Requests per second: 15216.45 [#/sec] (mean)
```

A página não faz quase nada além de se preparar, e por isso a diferença é tão grande. Em um site que gasta 80 ms no banco, economizar 5 ms de preparação aparece bem menos.

## O preço do worker

O processo não morre entre uma visita e outra. Uma variável `static`, um serviço que guarda “o cliente atual”, uma lista que cresce: tudo isso **continua lá** para a próxima pessoa. Antes de ligar, leia [Processos que ficam ligados](/conceitos/php-de-longa-duracao).

O Laravel, pelo Octane, e o Symfony já sabem limpar os próprios serviços. Os seus são por sua conta.

## Quando escolher

```ramos
Qual é a sua situação?
Projeto novo, em contêiner | FrankenPHP comum: uma peça a menos
Preparação pesada e muitas visitas | modo worker, com testes
Nginx com FPM já funcionando | não há pressa para trocar
Hospedagem compartilhada | não é possível; fica o que houver
```

Uma diferença técnica: ele usa ***threads***, várias linhas de execução no mesmo processo, então precisa de um PHP compilado para isso, chamado ZTS. O programa pronto e a imagem oficial já trazem. Extensões que não aceitam esse modo não funcionam nele.

> [!nao] Comece pelo modo comum
>
> Trocar FPM por FrankenPHP comum não muda como o código vive: cada visita ainda começa limpa. Você ganha a instalação simples. O modo worker é outra decisão, e pode vir depois.

> [!atencao] O que fica
>
> Um programa só, com HTTPS automático. O modo comum é seguro para qualquer código. O worker é bem mais rápido na preparação e exige código que não guarde nada entre visitas.
