> [!definicao]
>
> O **código de resposta** é um número que resume o que houve. Os **cabeçalhos** são linhas com informações sobre a resposta, que o navegador lê e a pessoa não vê.

> [!analogia] O carimbo na encomenda
>
> Todo pacote que sai tem um **carimbo** grande: ENTREGUE, ENDEREÇO NÃO EXISTE, LOJA FECHADA. Quem recebe olha o carimbo antes de abrir. Tem também uma etiqueta: “frágil”, “manter na água”. Uma caixa vazia com o carimbo ENTREGUE engana todo mundo. O recado lá dentro pode até dizer “desculpe”, mas ninguém abriu.

```animacao
carimbo-na-encomenda-php
```

## O número

```php flor.php
<?php

$flores = ['rosa' => 5, 'lírio' => 8];
$nome = $_GET['nome'] ?? '';

if (!isset($flores[$nome])) {
    http_response_code(404);
    exit("Essa flor nós não temos.\n");
}

echo "R$ {$flores[$nome]}\n";
```

```bash
curl -i 'http://localhost:8000/flor.php?nome=rosa'
curl -i 'http://localhost:8000/flor.php?nome=banana'
```

```text saída
HTTP/1.1 200 OK
R$ 5
HTTP/1.1 404 Not Found
Essa flor nós não temos.
```

Sem mandar nada, o PHP usa 200. Os que você mais vai usar:

| Código | Quando |
| --- | --- |
| 200 | Deu certo |
| 201 | Criei o que você pediu |
| 204 | Deu certo, e não há nada para mostrar |
| 303 | Vá ver neste outro endereço |
| 400 | Não entendi o pedido |
| 401 | Diga quem é você |
| 403 | Sei quem é, e não pode |
| 404 | Não existe |
| 405 | Existe, mas não com essa ação |
| 422 | Entendi, mas os dados não servem |
| 429 | Vá com calma |
| 500 | Quebrei |

Os que começam com 4 dizem “o pedido está errado”. Os que começam com 5, “o problema é **meu**”.

## Por que não responder 200 para tudo

A pessoa lê a mensagem. Os **programas** leem o número: o buscador, que tiraria da lista uma página que não existe; o monitoramento, que acordaria alguém; o aplicativo, que saberia tentar de novo. “Erro!” com 200 é a caixa vazia com carimbo de entregue.

## Os cabeçalhos

```php relatorio.php
<?php

header('Content-Type: text/csv; charset=utf-8');
header('Content-Disposition: attachment; filename="vendas.csv"');

echo "flor;quantidade\nrosa;12\n";
```

O primeiro diz **o que** é. O segundo diz “baixe com este nome, em vez de abrir”. O mesmo `echo`, e agora o navegador salva uma planilha.

| Cabeçalho | Diz |
| --- | --- |
| `Content-Type` | O que é isto |
| `Location` | Vá para lá |
| `Cache-Control` | Pode guardar? Por quanto tempo? |
| `Set-Cookie` | Guarde isto e me devolva depois |

## Cannot modify header information

O erro mais famoso do PHP na web:

```php tarde.php
<?php

echo "Bem-vindo!\n";
flush();
header('Location: /outra.php');
```

Rodando com `php tarde.php`:

```text saída
Bem-vindo!
Warning: Cannot modify header information - headers already sent by (output started at tarde.php:3) in tarde.php on line 5
```

O carimbo vai **por fora** do pacote. Se o pacote já saiu, não há mais onde carimbar. A mensagem diz até onde a saída começou: `tarde.php:3`.

As causas de sempre:

- Um `echo` ou HTML antes do `header`
- Um **espaço ou linha em branco** antes do `<?php`
- Um `?>` no fim de um arquivo incluído, seguido de uma linha vazia. Por isso não se fecha
- Um aviso do PHP que apareceu na tela antes

- [ ] Página que não existe responde 404 de verdade
- [ ] Decido e mando cabeçalhos antes de mostrar qualquer coisa

> [!nao] O `X-Powered-By`
>
> O PHP conta a versão dele em toda resposta. Não ajuda ninguém. Desligue com `expose_php = Off` no php.ini.

> [!atencao] `ob_start()` para calar o erro
>
> Ele segura a saída e faz o aviso sumir. Às vezes é a ferramenta certa, mas, como remendo, só esconde que a decisão está sendo tomada tarde demais.
