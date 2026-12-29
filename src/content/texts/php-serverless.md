> [!definicao]
>
> ***Serverless***, “sem servidor”, é um serviço que liga o seu código quando chega um pedido e desliga depois. Você não vê a máquina. **AWS Lambda** é o mais conhecido, e o **Bref** é o projeto que faz o PHP rodar nele.

> [!analogia] O táxi
>
> Ter carro custa mesmo na garagem: seguro, imposto, óleo. Táxi você paga **pelo trajeto**. Para duas saídas por semana, sai barato. Para quem roda o dia inteiro, não. E às vezes há a espera até ele chegar, justamente quando a rua estava vazia.

```animacao
taxi-php
```

## Uma função

O Bref aceita dois estilos. No primeiro, um arquivo devolve uma função que recebe o **evento**, os dados do que aconteceu:

```php miniatura.php
<?php

return function (array $evento): array {
    $arquivo = $evento['Records'][0]['s3']['object']['key'] ?? null;

    if ($arquivo === null) {
        throw new InvalidArgumentException('evento sem arquivo');
    }

    // aqui entraria a redução da foto
    return ['feito' => 'miniaturas/' . basename($arquivo)];
};
```

É uma função comum, e dá para testar sem nuvem:

```php testar.php
<?php

$funcao = require 'miniatura.php';

print_r($funcao(['Records' => [['s3' => ['object' => ['key' => 'fotos/rosa.jpg']]]]]));
```

Rodando com `php testar.php`:

```text saída
Array
(
    [feito] => miniaturas/rosa.jpg
)
```

O segundo estilo roda um **site inteiro**: o Bref põe o PHP-FPM dentro da Lambda, e o `index.php` de sempre atende.

## A configuração

```yaml serverless.yml
service: loja-do-nino

provider:
  name: aws
  region: sa-east-1

plugins:
  - ./vendor/bref/bref

functions:
  site:
    handler: public/index.php
    runtime: php-85-fpm
    timeout: 28
    events:
      - httpApi: '*'

  miniatura:
    handler: miniatura.php
    runtime: php-85
    timeout: 60
    events:
      - s3:
          bucket: fotos-do-nino
          event: s3:ObjectCreated:*
```

`site` atende o navegador. `miniatura` roda sozinha **quando uma foto chega** ao armazenamento. A região `sa-east-1` é São Paulo.

Este arquivo segue a documentação do Bref e não foi publicado em uma conta da AWS. Confira na página do projeto as versões de PHP disponíveis.

## O que muda no código

- **Disco.** Só `/tmp` aceita gravação, e some. Arquivos vão para o S3.
- **Sessão e cache** no Redis, no DynamoDB ou no banco.
- **Tempo.** Uma função vive no máximo 15 minutos, e um pedido HTTP, cerca de 30 segundos. Trabalho maior vai para uma fila.
- **Conexões com o banco.** Mil visitas podem ligar mil cópias, cada uma com a sua conexão. Use um intermediário, como o RDS Proxy, e **limite** quantas cópias podem existir.
- **Log** na saída padrão.

## A partida a frio

Sem uso por alguns minutos, a cópia é desligada. A próxima visita espera ligar tudo: é a **partida a frio**, em geral de algumas centenas de milissegundos em PHP. As seguintes são rápidas.

Para diminuir: menos dependências, mais memória, que também dá mais processador, e o cache de configuração do framework incluído no pacote. Dá para pagar por cópias sempre ligadas, o que tira parte da vantagem.

## Quanto custa

Conta com valores inventados, só para o raciocínio:

| Movimento | Servidor fixo | Por uso |
| --- | --- | --- |
| 10 mil visitas por mês | R$ 80 | centavos |
| 1 milhão por mês | R$ 80 a 200 | parecido |
| 50 milhões por mês | R$ 800 | bem mais caro |

O perigo é o imprevisto. Um laço errado ou um robô insistente gera conta. Configure um **alerta de gasto** e um limite de cópias no primeiro dia.

## Quando usar

```ramos
Como é o trabalho?
Em rajadas: fotos, relatórios, avisos | ótimo caso
Site com pouco movimento irregular | bom caso
Movimento alto e constante | servidor sai mais barato
Conversa em tempo real, conexão aberta | não combina
Tarefas de horas | não cabe
```

No mundo Laravel, o **Vapor** oferece isso como serviço, sobre a AWS. O Google Cloud Run é um meio-termo: recebe uma imagem Docker comum, cobra por uso, e o mesmo contêiner roda em qualquer outro lugar.

> [!nao] Comece por uma ponta
>
> Não mude a loja inteira. Leve uma tarefa isolada, como gerar miniaturas. Você aprende a publicar, a ver logs e a ler a conta, com pouco em risco.

> [!atencao] O que fica
>
> Paga-se pelo uso, e nada fica guardado na máquina. Excelente para rajadas, ruim para movimento constante. Limite de cópias e alerta de gasto desde o início.
