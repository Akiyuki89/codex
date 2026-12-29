> [!definicao]
>
> **Organizar por camada** é ter uma pasta para todos os controladores, outra para todos os repositórios. **Organizar por assunto** é ter uma pasta para Pedido, outra para Entrega, cada uma com as suas camadas dentro.

> [!analogia] O supermercado e a cozinha
>
> No **supermercado**, tudo é por tipo: massas em um corredor, molhos em outro. Para fazer uma macarronada, você atravessa a loja. Em **casa**, quem faz macarrão toda quinta tem um cesto só com massa, molho e queijo. Mudou a receita? Está tudo ali.

```animacao
supermercado-e-cozinha-php
```

## Os dois jeitos

```arvore
src/                      # por camada
  Dominio/
    Entregador.php
    Pedido.php
    Rota.php
  Aplicacao/
    FazerPedido.php
    MontarRota.php
  Infra/
    PedidosPdo.php
    RotasPdo.php
```

```arvore
src/                      # por assunto, e camadas dentro
  Pedido/
    Dominio/
    Aplicacao/
    Infra/
  Entrega/
    Dominio/
    Aplicacao/
    Infra/
```

Com seis arquivos, tanto faz. Com sessenta, uma mudança em “pedido” no primeiro jeito abre três pastas, cada uma com vinte arquivos de outros temas. No segundo, você fica dentro de `Pedido/`.

E há um ganho silencioso: quando `Entrega` começa a citar `Pedido\Dominio` em dez lugares, isso **aparece** nas linhas `use`. No primeiro jeito, tudo mora junto e ninguém percebe.

## O endereço

```json composer.json
{
    "name": "nino/loja",
    "autoload": {
        "psr-4": { "Nino\\": "src/" }
    },
    "autoload-dev": {
        "psr-4": { "Nino\\Testes\\": "tests/" }
    }
}
```

Uma linha basta. `Nino\Entrega\Dominio\Rota` está em `src/Entrega/Dominio/Rota.php`. Errar uma letra é a causa número um de “class not found”, e o Composer avisa se você pedir:

```bash saída
$ composer dump-autoload --optimize --strict-psr
Generating optimized autoload files
Class Nino\Entregas\Dominio\Entregador located in ./src/Entrega/Dominio/Entregador.php does not 
comply with psr-4 autoloading standard (rule: Nino\ => ./src). Skipping.
Generated optimized autoload files containing 2 classes

$ grep -n namespace src/Entrega/Dominio/*.php
src/Entrega/Dominio/Entregador.php:3:namespace Nino\Entregas\Dominio;
src/Entrega/Dominio/Rota.php:3:namespace Nino\Entrega\Dominio;
```

`Entregas`, no plural, em um dos dois. No Mac e no Windows, uma maiúscula trocada na pasta também passa despercebida, e quebra no servidor Linux.

## O que é de todos

Dinheiro é usado por Pedido e por Entrega. Onde fica?

```arvore
src/
  Compartilhado/
    Dominio/Dinheiro.php
    Aplicacao/Relogio.php
    Aplicacao/Transacao.php
  Pedido/
  Entrega/
```

Mantenha essa pasta magra. O que entra ali, todos usam, e mudar passa a ser caro. Um `Helpers.php` com oitenta funções começou assim. A dúvida “é compartilhado ou só parecido?” se resolve pela regra de três: espere o terceiro uso.

## Um assunto precisa do outro

Entrega precisa do endereço do pedido 42. Do pior ao melhor:

1. `Entrega` faz `SELECT` na tabela `pedidos`. Um não pode mais mudar sem quebrar o outro.
2. `Entrega` usa a entidade `Pedido`. Um pouco melhor.
3. `Entrega` tem a **própria** porta, `EnderecosDeEntrega`, e um adaptador dela pergunta ao Pedido por um caso de uso.

O terceiro é a semente de um monólito modular.

## Pastas vazias, não

Não crie `Dominio/`, `Aplicacao/`, `Infra/`, `Servico/`, `Evento/` e `Excecao/` no primeiro dia, para cada tema. Crie quando houver o que pôr. `Bairro/`, que é só um cadastro, pode ter três arquivos soltos.

## O que fica

- [ ] O primeiro nível de `src/` diz do que a empresa trata.
- [ ] O nome da pasta e o do namespace são iguais, letra por letra.
- [ ] `--strict-psr` roda na integração contínua.
- [ ] A pasta compartilhada cabe na tela.

> [!nao] E no Laravel, que já tem `app/Models` e `app/Http`?
>
> Dá para deixar `app/` do jeito dele, para o que é web, e criar `src/` para os assuntos com regras. É o que faremos no artigo do Laravel.

> [!atencao] Lembre assim
>
> Um cesto com massa, molho e queijo.
