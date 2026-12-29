> [!definicao]
>
> **`try`** cerca um trecho que pode falhar. **`catch`** (“pegar”) recebe a exceção e decide o que fazer. **`finally`** (“por fim”) roda nos dois casos, para arrumar a casa.

> [!analogia] O plano B da entrega
>
> A Dora sai para entregar. **Tente** a rua principal. **Se estiver alagada**, vá pela de cima. **Se a caminhonete quebrar**, ligue para o Nino. E, aconteça o que acontecer, **no fim** devolva a chave no gancho. Note que ela não tem plano para tudo: se o cliente não existe, isso ela não resolve na rua. Volta e conta.

```animacao
plano-b-da-entrega-php
```

## A forma

```php precos.php
<?php
declare(strict_types=1);

function lerPrecos(string $texto): array
{
    return json_decode($texto, true, flags: JSON_THROW_ON_ERROR);
}

foreach (['{"rosa": 5.5}', '{"rosa": 5,5}'] as $texto) {
    try {
        $precos = lerPrecos($texto);
        echo 'Rosa: ', $precos['rosa'], "\n";
    } catch (JsonException $e) {
        echo 'A tabela veio com erro: ', $e->getMessage(), "\n";
    } finally {
        echo "-- fim da leitura\n";
    }
}
```

Rodando com `php precos.php`:

```text saída
Rosa: 5.5
-- fim da leitura
A tabela veio com erro: Syntax error near location 1:12
-- fim da leitura
```

Na segunda volta, a leitura falhou. O PHP **pulou** o `echo` do preço e foi direto ao `catch`. O `finally` rodou nas duas.

JSON é um formato de texto para trocar dados. Nele, decimal se escreve com ponto, e a vírgula de `5,5` estragou a tabela.

## Por onde a exceção anda

A exceção não precisa ser pega onde nasceu. Ela **sobe** pelas funções, uma a uma, até achar um `catch` que sirva:

**O caminho de quem falhou**

```fluxo
gravar | O disco está cheio: lança
salvarPedido | Não tem catch: passa adiante
finalizarCompra | Não tem catch: passa adiante
página | Tem catch: mostra um pedido de desculpas
```

Se ninguém pegar, o programa termina.

## Mais de um catch

```php varios.php
<?php
declare(strict_types=1);

function preparar(string $texto): string
{
    try {
        $dados = json_decode($texto, true, flags: JSON_THROW_ON_ERROR);
        $dia = new DateTimeImmutable($dados['dia']);

        return 'Entrega em ' . $dia->format('d/m');
    } catch (JsonException | DateMalformedStringException) {
        return 'Não entendi o pedido';
    } catch (TypeError) {
        return 'Faltou o dia';
    }
}

echo preparar('{"dia": "2027-05-09"}'), "\n";
echo preparar('{"dia": "domingão"}'), "\n";
echo preparar('{"dia": '), "\n";
echo preparar('{"dia": 9}'), "\n";
```

Rodando com `php varios.php`:

```text saída
Entrega em 09/05
Não entendi o pedido
Não entendi o pedido
Faltou o dia
```

- A barra `|` junta exceções que recebem o **mesmo** tratamento.
- Sem usar o objeto, dá para omitir a variável: `catch (TypeError)`.
- O PHP olha de cima para baixo e fica com o **primeiro** que servir. Ponha os específicos antes dos gerais.

## Para que serve o finally

Para o que precisa acontecer **de qualquer jeito**: soltar uma trava, apagar um arquivo temporário, parar um relógio.

```php temporario.php
<?php
declare(strict_types=1);

function etiqueta(string $nome): string
{
    $arquivo = tempnam(sys_get_temp_dir(), 'etq');

    try {
        if ($nome === '') {
            throw new InvalidArgumentException('nome vazio');
        }
        file_put_contents($arquivo, mb_strtoupper($nome));

        return file_get_contents($arquivo);
    } finally {
        unlink($arquivo);
        echo '(temporário apagado: ', file_exists($arquivo) ? 'não' : 'sim', ") ";
    }
}

echo etiqueta('Marta'), "\n";

try {
    etiqueta('');
} catch (InvalidArgumentException $e) {
    echo 'recusado: ', $e->getMessage(), "\n";
}
```

Rodando com `php temporario.php`:

```text saída
(temporário apagado: sim) MARTA
(temporário apagado: sim) recusado: nome vazio
```

O `return` esperou o `finally` terminar. E, na falha, a limpeza também aconteceu.

:::perigo
Não ponha `return` **dentro** do `finally`. Ele engole a exceção sem deixar rastro. O PHP 8.6 passou a avisar que isso vai deixar de existir.
:::

## O erro mais comum

```php
try {
    $pagamento->cobrar($pedido);
} catch (Throwable) {
}
```

O pagamento falhou, ninguém soube, e a flor foi enviada. O `catch` vazio não resolve o problema: ele o **esconde**.

| Situação | O que fazer |
| --- | --- |
| Sei resolver aqui | Pego e resolvo |
| Sei explicar melhor | Pego, junto a explicação e lanço de novo |
| Não sei | Não pego: deixo subir |

## Antes de escrever um catch

- [ ] Sei dizer o que o programa fará depois dele.
- [ ] Peguei a exceção específica, e não `Throwable`.
- [ ] O trecho do `try` é curto.
- [ ] Se escondi algo do usuário, registrei em algum lugar.

> [!nao] Um lugar para pegar tudo
>
> Existe **um** lugar em que pegar `Throwable` é certo: a porta de entrada do programa, que registra o erro e mostra uma página educada. É o assunto do tratador global.

> [!atencao] Lembre assim
>
> Tente, tenha plano só para o que sabe resolver, e no fim devolva a chave.
