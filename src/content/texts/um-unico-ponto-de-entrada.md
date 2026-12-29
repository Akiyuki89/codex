> [!definicao]
>
> Um **ponto de entrada único** é um arquivo por onde passam todos os pedidos. Ele prepara o que é comum e decide quem vai responder.

> [!analogia] A portaria do prédio
>
> Num prédio sem portaria, cada apartamento tem uma porta para a rua. São trinta fechaduras para trancar, trinta campainhas, e uma sempre fica aberta. Com **portaria**, há uma entrada só. O porteiro confere, acende a luz e diz “terceiro andar”. E a casa de máquinas nem aparece para quem está na calçada.

```animacao
portaria-do-predio-php
```

## Um arquivo para cada página

```arvore
site/
├── index.php
├── pedidos.php
├── cliente.php
├── conexao.php  # com a senha do banco
└── funcoes.php
```

É como todo mundo começa, e tem três problemas:

1. Cada página repete o começo: sessão, conexão, conferir o login. Um dia, uma **esquece** de conferir
2. O endereço é o nome do arquivo. Trocar o arquivo quebra os links
3. `conexao.php` está na rua. Se um dia o PHP falhar, o servidor entrega o **texto** dele

## Com portaria

```arvore
floricultura/
├── public/
│   ├── index.php  # a única porta
│   └── estilo.css
└── src/
    └── paginas.php
```

```php public/index.php
<?php
declare(strict_types=1);

require __DIR__ . '/../src/paginas.php';

$caminho = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?: '/';

echo match ($caminho) {
    '/' => vitrine(),
    '/pedidos' => pedidos(),
    default => naoExiste(),
};
```

```php src/paginas.php
<?php
declare(strict_types=1);

function vitrine(): string
{
    return "Vitrine\n";
}

function pedidos(): string
{
    return "Pedidos\n";
}

function naoExiste(): string
{
    http_response_code(404);

    return "Não existe\n";
}
```

O servidor embutido recebe a pasta `public` e já manda ao `index.php` o que não achar:

```bash
php -S localhost:8000 -t public
```

```text saída
/                       200
/pedidos                200
/banana                 404
/estilo.css             200
/src/paginas.php        404
/../src/paginas.php     404
Pedidos
```

- `/pedidos` funciona, e **não há** arquivo com esse nome
- `/estilo.css` existe em `public`, e foi entregue direto
- `/src/paginas.php` respondeu 404: de fora, aquela pasta não existe

## No servidor de verdade

A regra é a mesma: “o arquivo existe em `public`? Entregue. Senão, chame o `index.php`”. No Nginx:

```nginx
root /var/www/floricultura/public;

location / {
    try_files $uri /index.php$is_args$args;
}
```

O detalhe que mais importa é o `root` apontar para **`public`**, e não para a pasta do projeto.

## O que mora na portaria

O que vale para **todos** os pedidos: carregar o código, tratar erros, abrir a sessão, conferir quem é a pessoa. Escrito uma vez, ninguém esquece.

O `index.php` do Laravel tem umas vinte linhas, e faz só isso.

- [ ] O servidor aponta para `public`
- [ ] Senhas e código estão fora dela
- [ ] O que não existe responde 404

> [!nao] Funciona no seu computador e não no servidor?
>
> Só a página inicial abre, e o resto dá 404: falta a regra que manda tudo ao `index.php`. No Apache, é o arquivo `.htaccess` com `mod_rewrite` ligado.

> [!atencao] Crescer dentro do `index.php`
>
> A portaria começa a preparar o almoço. Consulta ao banco e HTML não moram ali. Ela só encaminha.
