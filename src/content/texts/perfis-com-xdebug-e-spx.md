> [!definicao]
>
> Um **perfilador** acompanha a execução e anota quanto tempo e quanta memória cada função gastou, e quantas vezes foi chamada. O resultado se chama **perfil**.

> [!analogia] O extrato do cartão
>
> A fatura veio alta. O total não ajuda. O extrato mostra **linha por linha**: não foi a viagem, que você lembrava, e sim quarenta cafés de que ninguém se lembrava. Perfil é o extrato do tempo: às vezes o culpado é um gasto grande, às vezes um pequeno repetido.

```animacao
extrato-do-cartao-php
```

## Um programa lento

O Téo reclama deste relatório. Leia e escolha o seu suspeito antes de continuar:

```php relatorio.php
<?php

function carregar(): array
{
    usleep(20_000);                    // a consulta ao banco

    return array_merge(range(1, 9000), range(1, 9000));
}

function jaTem(array $lista, int $flor): bool
{
    return in_array($flor, $lista, true);
}

function semRepetir(array $flores): array
{
    $unicas = [];

    foreach ($flores as $flor) {
        if (! jaTem($unicas, $flor)) {
            $unicas[] = $flor;
        }
    }

    return $unicas;
}

function escrever(array $flores): string
{
    $html = '';

    foreach ($flores as $flor) {
        $html .= '<li>' . htmlspecialchars("flor $flor") . '</li>';
    }

    return $html;
}

echo strlen(escrever(semRepetir(carregar()))), " letras\n";
```

## Com SPX

O **SPX** é uma extensão gratuita e leve. No terminal, uma variável liga o perfil:

```bash
SPX_ENABLED=1 SPX_REPORT=fp php relatorio.php
```

```text saída
160893 letras
*** SPX Report ***
Global stats:
  Called functions    :    18.0K
  Distinct functions  :        5
  Wall time           :   84.9ms
  ZE memory usage     :  834.1KB
Flat profile:
 Wall time           | ZE memory usage     |
 Inc.     | *Exc.    | Inc.     | Exc.     | Called   | Function
----------+----------+----------+----------+----------+----------
   52.4ms |   52.4ms |       0B |       0B |    18.0K | jaTem
   20.3ms |   20.3ms |  516.1KB |  516.1KB |        1 | carregar
    2.0ms |    2.0ms | -100.1KB | -100.1KB |        1 | escrever
   53.8ms |    1.4ms | -256.0KB | -256.0KB |        1 | semRepetir
   76.2ms |   64.0us |      32B | -160.0KB |        1 | relatorio.php
```

As duas primeiras colunas são o que importa:

- ***Inc.***, inclusivo: o tempo da função **mais** o de tudo o que ela chamou.
- ***Exc.***, exclusivo: só o tempo gasto **dentro** dela. A lista está em ordem por essa coluna.

`semRepetir` tem um tempo total alto e um tempo próprio baixo: ela é cara por causa de quem chama. O gasto real está em `jaTem`, chamada dezoito mil vezes. Cada chamada é barata, e a soma domina o relatório.

O banco, que muita gente apontaria, ficou bem atrás.

## O conserto e a prova

```php
function semRepetir(array $flores): array
{
    return array_keys(array_flip($flores));
}
```

`array_flip` troca valores por chaves, e uma chave não se repete. Não há mais busca:

```text saída
160893 letras
Flat profile:
 Wall time           | ZE memory usage     |
 Inc.     | *Exc.    | Inc.     | Exc.     | Called   | Function
----------+----------+----------+----------+----------+----------
   20.3ms |   20.3ms |  516.1KB |  516.1KB |        1 | carregar
    1.9ms |    1.9ms | -100.1KB | -100.1KB |        1 | escrever
   22.4ms |  108.1us |      32B | -160.0KB |        1 | novo.php
  100.8us |  100.8us | -256.0KB | -256.0KB |        1 | semRepetir
```

Agora o banco é o maior. É esse o sinal de que o próximo passo mudou de lugar.

Na web, o SPX tem uma tela própria, com a linha do tempo de cada visita. Ela exige uma chave na configuração e uma lista de endereços permitidos. **Não a deixe acessível em produção.**

## Com Xdebug

O **Xdebug**, o depurador, também tem um modo de perfil:

```bash
php -d xdebug.mode=profile -d xdebug.output_dir=. relatorio.php
```

Ele grava um arquivo `cachegrind.out`, para abrir em um programa de análise: KCachegrind no Linux, QCachegrind no macOS e no Windows, ou o próprio PhpStorm. Somando o tempo próprio que está no arquivo:

```text saída
 54.4%  php::in_array
 21.0%  php::usleep
 10.4%  semRepetir
  6.2%  jaTem
  3.6%  {main}
```

A conclusão é parecida, com proporções diferentes. O Xdebug anota também as funções internas do PHP, e **cada chamada anotada custa tempo**. Quem é chamado muitas vezes parece pior do que é.

## Qual usar

| | SPX | Xdebug | Blackfire |
| --- | --- | --- | --- |
| Custo | gratuito | gratuito | serviço pago |
| Atraso que causa | pequeno | grande | pequeno |
| Onde usar | seu computador, homologação | seu computador | também produção, com cuidado |
| Destaque | simples e rápido | já está instalado para depurar | compara duas versões e testa metas |

Os exemplos rodaram no PHP 8.5. Em dezembro de 2026, o SPX 0.4.22 ainda recusa o 8.6: “Only the following PHP versions are supported: 5.4 to 8.5”. O Blackfire exige conta e não foi testado aqui.

## Ler um gráfico de chamas

Muitas ferramentas desenham o perfil como **gráfico de chamas**: cada barra é uma função, e a largura é o tempo. As barras de cima foram chamadas pelas de baixo. Procure as **largas no topo**: é onde o tempo foi gasto. A altura só diz quantas chamadas há dentro de chamadas, e não é problema.

> [!nao] O perfil mostra tempo, e não motivo
>
> Se a função mais cara é `PDOStatement::execute`, o perfil terminou o trabalho dele. Agora o assunto é a consulta: quantas são e se há índice.

> [!atencao] O que fica
>
> Tempo próprio diz onde, tempo total diz por qual caminho, e a contagem de chamadas revela a repetição. Conserte o maior, meça e olhe de novo.
