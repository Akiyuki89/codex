> [!definicao]
>
> O **padrão figueira**, *strangler fig*, substitui um sistema por partes. Uma camada na frente recebe tudo e manda cada pedido para o sistema antigo ou para o novo. Com o tempo, o novo atende tudo, e o antigo é desligado.

> [!analogia] A figueira-mata-pau
>
> A semente germina no galho de uma árvore velha. As raízes descem em volta do tronco, ano após ano, e a árvore **continua de pé**, dando sombra. Quando o tronco antigo some, a figueira já se sustenta. Em nenhum dia houve um buraco no lugar da árvore.

```animacao
figueira-mata-pau-php
```

## A porta

A loja antiga tem arquivos soltos: `catalogo.php`, `pedido.php`. Colocamos um arquivo na frente, com a lista do que já foi trocado:

```php rotas.php
<?php

// 0 = sistema antigo, 100 = sistema novo, entre os dois = parte das pessoas
return [
    '/catalogo.php' => 100,
    '/pedido.php' => 0,
];
```

```php entrada.php
<?php

$caminho = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$conhecidas = ['/catalogo.php', '/pedido.php'];

if (! in_array($caminho, $conhecidas, true)) {
    http_response_code(404);
    exit("não existe\n");
}

$rotas = require __DIR__ . '/rotas.php';

// a mesma pessoa cai sempre do mesmo lado
$pessoa = $_COOKIE['visitante'] ?? $_SERVER['REMOTE_ADDR'];
$sorte = crc32($caminho . $pessoa) % 100;
$lado = $sorte < ($rotas[$caminho] ?? 0) ? 'novo' : 'antigo';

header("X-Atendido-Por: $lado");

require __DIR__ . "/$lado$caminho";
```

Rodando com `php entrada.php`:

```text saída
GET /catalogo.php
NOVO: 3 flores, com busca e foto
GET /pedido.php?id=71
ANTIGO: pedido 71
GET /outra
não existe
```

O endereço não mudou, e quem usa não percebeu a troca. O cabeçalho `X-Atendido-Por` ajuda a equipe a saber quem respondeu.

O `$caminho` é comparado com uma lista fechada antes do `require`. Nunca monte o nome de um arquivo com o que veio do endereço sem essa conferência.

## Ligar para poucos

A página de pedido nova ficou pronta. Em vez de trocar para todos, 10% das pessoas:

```text saída
    180 ANTIGO
     20 NOVO
```

O sorteio usa o visitante, então a mesma pessoa não vê uma tela hoje e outra daqui a um minuto. Compare os erros dos dois lados, suba para 50 e depois 100. Se algo sair errado, o número volta a zero, **sem publicar nada**.

A porta também pode ficar no Nginx, com um `location` para cada parte. Serve bem quando o novo é outro programa.

## O banco dividido

É a parte difícil. Os dois sistemas usam os mesmos dados. As opções, da mais simples para a mais trabalhosa:

| Situação | O que fazer |
| --- | --- |
| O novo aceita as tabelas antigas | dividir o banco, com uma [camada de tradução](/conceitos/camada-anticorrupcao-em-php) no código novo |
| O novo precisa de outras tabelas | um só lado **escreve**, e o outro recebe uma cópia |
| Os dois escrevem | evite; se for inevitável, por pouco tempo e com conferência diária |

Cada dado deve ter **um dono** em cada momento.

A sessão também é dividida. Quem entrou no antigo precisa estar logado no novo. Guarde a sessão em um lugar comum, como o Redis, e leia o mesmo cookie dos dois lados.

## Por onde começar

```ramos
Que parte trocar primeiro?
Pouco usada e simples | boa para aprender o caminho
Muito alterada todo mês | onde o ganho aparece
A mais crítica, o pagamento | só depois de duas ou três trocas
Ninguém usa | não troque: apague
```

A última linha é a melhor notícia do projeto. Meça o uso por um mês antes de migrar qualquer coisa.

## Como isso dá errado

- **Parar no meio.** Dois sistemas para sempre custam mais que um ruim. Marque quanto falta e mostre o número todo mês.
- **Copiar sem perguntar.** Regras antigas podem não valer mais.
- **Não apagar.** Trocou a página e passou o prazo de segurança? Remova o arquivo antigo naquela semana.

> [!nao] Terminar é parte do plano
>
> Combine, no começo, a condição de fim: “quando esta lista estiver toda em 100, o antigo é desligado”. Sem isso, os 20% finais, que são os mais chatos, ficam para sempre.

> [!atencao] O que fica
>
> Uma porta na frente, uma rota por vez, volta imediata. Um dono para cada dado. E apague o que foi trocado.
