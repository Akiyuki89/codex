> [!definicao]
>
> Cada termo do mundo **PHP** em uma frase. Serve para a reunião em que alguém solta três siglas seguidas e ninguém pergunta.

> [!analogia] A legenda do mapa
>
> O mapa está cheio de sinais: linha tracejada, cruzinha, triângulo. No canto há um quadro pequeno que diz **o que é cada um**. Você não estuda a legenda antes da viagem. Encontra um sinal estranho, desce os olhos, lê uma linha e volta para o caminho.

```animacao
legenda-do-mapa-php
```

## A linguagem

| Termo | Em uma frase |
| --- | --- |
| [**Array associativo**](/conceitos/arrays-associativos-em-php) | Lista em que cada valor tem um nome no lugar do número |
| [**Atributo**](/conceitos/atributos-em-php) | Anotação `#[...]` que outro código pode ler |
| [**Closure**](/conceitos/closures-em-php) | Função sem nome guardada em uma variável |
| [**Coalescência nula**](/conceitos/coalescencia-nula-em-php) | O `??`: use este, ou aquele se não houver |
| [**Enum**](/conceitos/enums-em-php) | Tipo com uma lista fechada de valores |
| [**Gerador**](/conceitos/arquivos-grandes-com-generators) | Função com `yield`, que entrega um item por vez |
| [**Fiber**](/conceitos/fibers-em-php) | Função que pode parar no meio e continuar depois |
| [**Método mágico**](/conceitos/metodos-magicos-em-php) | Método com `__` que o PHP chama sozinho |
| [**Namespace**](/conceitos/namespaces-em-php) | O sobrenome das classes, para não confundir iguais |
| [**Property hook**](/conceitos/property-hooks-em-php) | Código que roda ao ler ou gravar uma propriedade |
| [**Readonly**](/conceitos/readonly-em-php) | Recebe valor uma vez e não muda |
| [**Reflexão**](/conceitos/reflexao-em-php) | O código examinando o próprio código |
| **Superglobal** | Variável como `$_GET`, visível em todo lugar |
| [**Tipos estritos**](/conceitos/declare-strict-types) | O PHP recusa o tipo errado, em vez de converter |
| [**Trait**](/conceitos/traits-em-php) | Pedaço de classe colado em outras |

## Por dentro

| Termo | Em uma frase |
| --- | --- |
| [**Copy-on-write**](/conceitos/copy-on-write-e-referencias-em-php) | A cópia só acontece quando alguém escreve |
| **Extensão** | Peça em C que acrescenta funções ao PHP |
| [**JIT**](/conceitos/jit-do-php) | Traduz para a língua do processador enquanto roda |
| [**Opcode**](/conceitos/do-codigo-ao-opcode-em-php) | As instruções em que o PHP transforma o seu código |
| [**OPcache**](/conceitos/opcache-em-php) | Guarda os opcodes na memória, para não traduzir de novo |
| **SAPI** | O modo de rodar: terminal, FPM, servidor embutido |
| **Zend Engine** | O motor que executa os opcodes |

## Servir páginas

| Termo | Em uma frase |
| --- | --- |
| **CGI e FastCGI** | A língua em que o servidor web fala com o PHP |
| [**PHP-FPM**](/conceitos/php-fpm-por-dentro) | Mantém trabalhadores PHP prontos para atender |
| **Pool** | Um grupo desses trabalhadores, com limites próprios |
| [**FrankenPHP**](/conceitos/frankenphp) | Servidor web com o PHP dentro |
| [**php.ini**](/conceitos/php-ini) | O arquivo de configuração |
| [**Sessão**](/conceitos/sessoes-em-php) | Memória do servidor sobre um visitante |
| [**Front controller**](/conceitos/um-unico-ponto-de-entrada) | Um só `index.php` por onde todos entram |
| **LAMP** | Linux, Apache, MySQL e PHP, o conjunto clássico |

## Projeto

| Termo | Em uma frase |
| --- | --- |
| [**Composer**](/conceitos/o-que-e-o-composer) | Baixa bibliotecas e carrega classes |
| [**composer.lock**](/conceitos/composer-json-e-composer-lock) | As versões exatas em uso |
| **Packagist** | O endereço de onde o Composer baixa |
| [**Autoload**](/conceitos/carregamento-automatico-com-psr-4) | Abrir o arquivo da classe sozinho |
| **PECL e PIE** | O instalador antigo de extensões, e o novo |
| **PHAR** | Um programa PHP inteiro em um arquivo |
| [**PSR**](/conceitos/as-psrs-que-importam) | Acordo entre projetos: 4 é autoload, 7 é HTTP, 12 é estilo |
| **PER** | O acordo de estilo que continua a PSR-12 |
| [**PHPStan e Psalm**](/conceitos/phpstan-e-psalm) | Acham defeitos lendo, sem executar |
| [**Pint e PHP-CS-Fixer**](/conceitos/php-cs-fixer-e-pint) | Arrumam a aparência do código |
| [**Rector**](/conceitos/rector-modernizar-em-lote) | Reescreve código antigo em lote |
| [**PHPUnit**](/conceitos/primeiro-teste-com-phpunit) **e** [**Pest**](/conceitos/pest) | Rodam os testes |
| [**Xdebug**](/conceitos/depurar-com-xdebug) | Para o programa em uma linha, para olhar |
| **RFC** | O texto que propõe uma mudança no PHP |

## Banco

| Termo | Em uma frase |
| --- | --- |
| [**PDO**](/conceitos/conectar-com-pdo) | O jeito padrão de falar com bancos |
| [**Consulta preparada**](/conceitos/consultas-preparadas-contra-injecao-de-sql) | O comando vai antes, e os valores depois |
| [**ORM**](/conceitos/o-que-e-um-orm-em-php) | Liga linhas de tabela a objetos |
| [**Active Record e Data Mapper**](/conceitos/active-record-ou-data-mapper) | O objeto se salva sozinho; ou outro o salva |
| [**Migração**](/conceitos/migracoes-em-php) | Mudança do banco escrita em código |
| [**N+1**](/conceitos/problema-n-mais-1-em-php) | Uma consulta por item, sem querer |

## Laravel e Symfony

| Termo | Em uma frase |
| --- | --- |
| [**Artisan**](/conceitos/artisan) | A ferramenta de terminal do Laravel |
| [**Blade**](/conceitos/blade) **e** [**Twig**](/conceitos/twig) | As linguagens de tela do Laravel e do Symfony |
| **Bundle** | Um pacote que se encaixa no Symfony |
| [**Container**](/conceitos/container-de-servicos) | Quem monta os objetos e entrega as dependências |
| [**Doctrine**](/conceitos/doctrine-no-symfony) **e** [**Eloquent**](/conceitos/eloquent-e-active-record) | Os ORMs de cada um |
| [**Facade**](/conceitos/facades-no-laravel) | Atalho com cara de método estático para um serviço |
| [**Livewire**](/conceitos/livewire) | Tela que reage sem escrever JavaScript |
| [**Messenger**](/conceitos/messenger-no-symfony) **e** [**Horizon**](/conceitos/horizon) | Filas do Symfony; painel de filas do Laravel |
| [**Middleware**](/conceitos/middleware-no-laravel) | Etapa por onde todo pedido passa |
| [**Octane**](/conceitos/laravel-octane) | Laravel que fica ligado entre os pedidos |
| [**Policy**](/conceitos/autorizacao-com-gates-e-policies-no-laravel) | A regra de quem pode mexer em quê |
| [**Provider**](/conceitos/provedores-de-servico-no-laravel) | Onde o sistema registra as suas peças ao ligar |

## Siglas de reunião

**API**: porta para outros programas. **CRUD**: criar, ler, mudar, apagar. **DTO**: objeto que só carrega dados. **EOL**: fim do suporte. **LTS**: suporte longo. **MVC**: modelo, tela e controle separados. **SSR**: página montada no servidor. **TDD**: teste antes do código.

> [!nao] Pergunte na hora
>
> “O que é PER mesmo?” custa cinco segundos. Passar a reunião fingindo custa a tarde. E quase sempre alguém ao lado também não sabia.

> [!atencao] O que fica
>
> Ninguém nasce sabendo siglas. Uma frase basta para voltar à conversa, e o link está ali para quando houver tempo.
