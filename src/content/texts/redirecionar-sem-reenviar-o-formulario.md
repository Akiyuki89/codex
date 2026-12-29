> [!definicao]
>
> **Redirecionar** é responder “vá para este outro endereço”. Depois de um POST, isso evita que recarregar a página envie tudo de novo. O nome do padrão é **Post/Redirect/Get**.

> [!analogia] Entregar o recibo
>
> O cliente paga, e o Seu Nino diz: “pronto, **retire no balcão ao lado**”. O cliente anda, e quem está agora na frente do caixa é outra pessoa. Se ele ficasse parado ali e perguntasse “e então?”, o caixa cobraria **outra vez**. O segredo é tirá-lo da frente do caixa assim que pagou.

```animacao
recibo-no-outro-balcao-php
```

## O problema

```php sem.php
<?php

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    file_put_contents('pedidos.txt', "12 rosas\n", FILE_APPEND);
    echo "Pedido feito!\n";
}
```

A pessoa enviou, viu “Pedido feito!” e apertou F5. O navegador **repete o último pedido**, que foi o POST. Dois pedidos. Muitas compras em dobro nascem assim.

## A solução

```php encomendar.php
<?php

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    file_put_contents('pedidos.txt', "12 rosas\n", FILE_APPEND);

    header('Location: /obrigado.php', true, 303);
    exit;
}
```

```php obrigado.php
<?php

echo "Pedido feito! Obrigado.\n";
```

Veja o que volta, sem seguir o redirecionamento:

```text saída
HTTP/1.1 303 See Other
Location: /obrigado.php
```

O navegador recebe o **303**, vai sozinho para `/obrigado.php` com um GET, e é lá que ele fica. Recarregar agora só recarrega o obrigado:

```text saída
Pedido feito! Obrigado.
Pedido feito! Obrigado.
Pedido feito! Obrigado.
pedidos: 1
```

Três visitas, **um** pedido.

**Post/Redirect/Get**

```fluxo
POST: envia o formulário
Servidor grava
303: vá para /obrigado
GET: a página final
F5 repete só o GET
```

## O exit é obrigatório

`header` só escreve um cabeçalho. O código **continua rodando** nas linhas de baixo. Esquecer o `exit` já deixou muita área restrita aberta: a página mandava o visitante embora, e mesmo assim entregava o conteúdo para quem não obedecesse.

## 302 ou 303?

Se você não disser nada, `header('Location: ...')` usa 302. Funciona. O 303 é mais exato: “o resultado está ali, vá buscar com GET”. O 301 é para mudança **permanente**, e o navegador guarda. Não use para isto.

## Não obedeça ao visitante

```php
header('Location: ' . $_GET['voltar']); // perigoso
```

Alguém manda um link do **seu** site que leva para o dele, com a cara igual à sua. Aceite só caminhos que você conhece:

```php volta.php
<?php
declare(strict_types=1);

function destinoSeguro(string $pedido): string
{
    $conhecidos = ['/vitrine', '/pedidos', '/conta'];

    return in_array($pedido, $conhecidos, true) ? $pedido : '/';
}

echo destinoSeguro('/pedidos'), ' ', destinoSeguro('https://outro.example'), "\n";
```

Rodando com `php volta.php`:

```text saída
/pedidos /
```

- [ ] Todo POST que dá certo termina em redirecionamento
- [ ] Há um `exit` depois de cada `Location`
- [ ] Se deu **erro**, mostro o formulário de novo, sem redirecionar

> [!nao] E o clique duplo?
>
> O redirecionamento cuida do F5, mas não de dois cliques rápidos no botão. Para isso, mande um código único no formulário e recuse o repetido no banco.

> [!atencao] Mostrar o resultado no próprio POST
>
> É mais curto, e funciona no seu teste. Só vai aparecer no dia em que um cliente impaciente atualizar a página do pagamento.
