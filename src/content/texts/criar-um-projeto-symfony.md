> [!definicao]
>
> O projeto Symfony começa pequeno: um **esqueleto** com o essencial. Você acrescenta pacotes, e uma ferramenta chamada **Flex** coloca os arquivos de configuração de cada um no lugar.

> [!analogia] A casa sem mobília
>
> Você recebe a casa com paredes, luz e água. Quer uma máquina de lavar? O entregador não a larga na porta: ele **conecta a mangueira**, liga na tomada e deixa o manual na gaveta certa. Se um dia você se desfizer dela, ele tira a mangueira também. Esse entregador é o Flex.

```animacao
casa-sem-mobilia-php
```

## Criar

```bash
composer create-project symfony/skeleton:"8.2.*" loja
cd loja
composer require webapp
```

O primeiro comando traz o mínimo, ótimo para uma API ou um serviço pequeno. O `webapp` acrescenta o que um site completo usa: telas, formulários, banco, login, e-mail.

```bash
php -S localhost:8000 -t public
```

Existe também o programa `symfony`, que se baixa à parte. `symfony serve` sobe um servidor com HTTPS de verdade na sua máquina. É cômodo, e não é obrigatório.

## As pastas

```arvore
loja/
  bin/console  # o comando do projeto
  config/
    packages/  # um arquivo por pacote
    routes.yaml
    services.yaml  # como as classes se encaixam
  public/index.php  # a única porta para a rua
  src/  # o seu código, no espaço App\
    Controller/
    Entity/
    Repository/
    Kernel.php
  templates/  # as telas, em Twig
  tests/
  var/  # cache e registros. Fora do Git
  .env
```

É menos do que o Laravel traz. Só há **uma** convenção forte: o que está em `src/` vira um serviço disponível para as outras classes.

## O console

```bash saída
$ php bin/console about
 -------------------- ---------------------------------
  Symfony
 -------------------- ---------------------------------
  Version              v8.2.2
  Long-Term Support    No
  End of maintenance   07/2027 (in +214 days)
  End of life          07/2027 (in +214 days)
 -------------------- ---------------------------------
…

$ php bin/console debug:container --types | grep Logger
 Psr\Log\LoggerInterface alias for "monolog.logger" 
```

Os que mais ajudam:

| Comando | Mostra |
| --- | --- |
| `list make` | Os geradores: controlador, entidade, formulário |
| `debug:router` | Todas as rotas |
| `debug:autowiring` | O que você pode pedir em um construtor |
| `debug:config framework` | A configuração que está valendo |
| `lint:container` | Encaixe errado entre classes |
| `cache:clear` | Refaz tudo que foi guardado |

## O Flex

Ao instalar um pacote, ele procura uma **receita**: quais arquivos criar, quais linhas pôr no `.env`. O que ele fez fica anotado em `symfony.lock`, que vai para o Git.

```bash
composer require mailer       # apelido de symfony/mailer
```

Depois, `git status` mostra um `config/packages/mailer.yaml` novo e uma linha `MAILER_DSN` no `.env`. Leia antes de gravar: é configuração sua agora. `composer recipes` diz quais receitas têm versão nova.

## O ambiente

São três: `dev`, `test` e `prod`. Em casa, tudo é refeito a cada mudança e a barra de depuração aparece. Na produção, tudo é montado uma vez e guardado.

Os arquivos são lidos nesta ordem, e o último vence:

**Quem manda na configuração**

```fluxo
.env | Os padrões. Vai para o Git, sem segredo
.env.local | Só na sua máquina. Fora do Git
.env.prod ou .env.test | O que muda por ambiente
Variável do servidor | Vence todos
```

Isso é diferente do Laravel, onde o `.env` fica **fora** do Git. Aqui ele vai, e por isso nunca pode ter senha.

Para segredos, há um cofre no projeto: `php bin/console secrets:set CHAVE_DO_CARTAO`. O valor é guardado criptografado e pode ir para o Git. Só a chave que abre fica no servidor.

## Na produção

```bash
composer install --no-dev --optimize-autoloader
composer dump-env prod
php bin/console cache:clear --env=prod
```

O `dump-env` junta os `.env` em um arquivo PHP, para não lê-los a cada visita. E `APP_ENV=prod` é obrigatório: em `dev`, a barra de depuração mostraria a sua configuração a qualquer um.

## O que fica

- [ ] Comecei pelo esqueleto e sei o que instalei.
- [ ] Leio o que o Flex mudou antes do commit.
- [ ] Nenhum segredo está no `.env`.
- [ ] `lint:container` roda no CI.

> [!nao] Mudei algo e não apareceu
>
> Em `dev` ele percebe sozinho. Em `prod`, não: rode `cache:clear`. Quase todo “não funciona no servidor” é isso.

> [!atencao] Lembre assim
>
> A casa vem vazia. E o entregador já liga a mangueira.
