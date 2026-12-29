> [!definicao]
>
> A **estrutura de pastas** diz onde fica cada coisa. O PHP não obriga nenhuma, mas há um desenho que quase todos usam, e a parte mais importante é a de segurança: só uma pasta fica exposta.

> [!analogia] A planta da loja
>
> A loja tem **vitrine**, que dá para a rua; **oficina**, onde se montam os buquês; **depósito**, com o que veio do atacadista; e **escritório**, com o cofre. O cliente só entra pela vitrine. Se a porta da rua abrisse direto no escritório, a loja seria bonita por pouco tempo.

```animacao
planta-da-loja-php
```

## O desenho

```arvore
floricultura/
├── public/  # a única pasta que a rua vê
│   ├── index.php  # a porta de entrada
│   └── css/
├── src/  # o seu código, em classes
│   ├── Loja/
│   ├── Entregas/
│   └── Pagamentos/
├── templates/  # os pedaços de HTML
├── config/  # ajustes, sem segredos
├── tests/  # espelha o src
├── var/  # registros, cache: descartável
├── vendor/  # o que o Composer baixou
├── .env  # segredos desta máquina
├── .gitignore
├── composer.json
└── composer.lock
```

## Por que só a public

O servidor web entrega qualquer arquivo que esteja na pasta apontada. Compare:

```text saída
servidor apontado para a pasta toda:
SENHA_DO_BANCO=segredo-de-teste

servidor apontado para public:
loja
```

No primeiro caso, a senha foi entregue a quem pediu. Robôs testam `/.env` em sites o dia inteiro. No segundo, o arquivo está **fora do alcance**: o servidor embutido não o encontrou e devolveu a página inicial.

:::perigo
Se a sua hospedagem só oferece uma pasta `public_html`, ponha **só** o conteúdo da `public` nela e o resto uma pasta acima.
:::

## Dentro de src: por assunto

| Por tipo | Por assunto |
| --- | --- |
| `Controllers/`, `Models/`, `Services/` | `Loja/`, `Entregas/`, `Pagamentos/` |
| Mexer na entrega: três pastas | Mexer na entrega: uma pasta |
| Bom para dez classes | Bom para cem |

O Laravel começa separando por tipo, e está tudo bem para um projeto pequeno. Quando a pasta `Models` passar de umas vinte classes, pense em separar por assunto.

## O que não vai para o Git

```bash .gitignore
/vendor/
/var/
/.env
/.phpunit.cache/
```

Guarde no Git um `.env.example`, com os **nomes** das variáveis e valores falsos. Quem chega copia e preenche.

## Começar pequeno

Um projeto de cinco arquivos não precisa de doze pastas. O mínimo que já nasce certo:

```bash
mkdir -p public src tests
composer init
```

E a porta de entrada, com quatro linhas:

```php public/index.php
<?php
declare(strict_types=1);

require __DIR__ . '/../vendor/autoload.php';
```

O resto você cria quando **precisar**. Pasta vazia “para o futuro” só confunde.

## Confira o seu

- [ ] O servidor aponta para `public`.
- [ ] Abrir `/.env` no site não devolve o arquivo.
- [ ] Abrir `/composer.json` também não.
- [ ] Um teste para `src/Loja/Pedido.php` está em `tests/Loja/PedidoTest.php`.

> [!nao] Com framework
>
> Laravel e Symfony trazem o desenho pronto: `composer create-project` cria as pastas. Você só decide o que pôr dentro de `app` ou `src`.

> [!atencao] Lembre assim
>
> O cliente entra pela vitrine. O cofre não tem porta para a rua.
