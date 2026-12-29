> [!definicao]
>
> Uma **variável de ambiente** é um valor que o sistema entrega ao programa quando ele começa. O arquivo **`.env`** é um jeito prático de definir essas variáveis no computador de quem desenvolve.

> [!analogia] O bilhete na geladeira da filial
>
> A loja tem duas filiais com o **mesmo manual**. O manual diz “ligue para o fornecedor”. O telefone não está nele, porque cada cidade tem o seu: está em um bilhete **colado na parede de cada filial**. Troca-se o telefone sem reimprimir o manual. E quem encontra um manual perdido na rua não descobre telefone nenhum.

```animacao
bilhete-da-filial-php
```

## O que não fazer

```php
$banco = new PDO('pgsql:host=10.0.0.5', 'nino', 'rosas123');
```

A senha está no Git **para sempre**, até depois de apagada. E a sua máquina usa o mesmo banco da loja.

## Ler do ambiente

```php ler.php
<?php
declare(strict_types=1);

var_dump(getenv('BANCO_SERVIDOR'));
var_dump(getenv('NAO_EXISTE'));
```

Rodando com `php ler.php`:

```text saída
string(8) "10.0.0.5"
bool(false)
```

Tudo o que vem do ambiente é **texto**. `"false"` é um texto, e texto não vazio vale verdadeiro.

:::nota
`$_ENV` costuma vir vazio: a configuração padrão do PHP não o preenche. Use `getenv` ou a biblioteca abaixo.
:::

## O arquivo .env

```ini .env
BANCO_SERVIDOR=localhost
BANCO_SENHA="senha de teste"
MODO_TESTE=true
FRETE_CENTAVOS=800
```

```php config.php
<?php
declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

$env = Dotenv\Dotenv::createImmutable(__DIR__);
$env->safeLoad();
$env->required(['BANCO_SERVIDOR', 'BANCO_SENHA'])->notEmpty();
$env->required('FRETE_CENTAVOS')->isInteger();
$env->required('MODO_TESTE')->isBoolean();

final readonly class Config
{
    public function __construct(
        public string $bancoServidor,
        #[\SensitiveParameter] public string $bancoSenha,
        public bool $modoTeste,
        public int $freteCentavos,
    ) {}
}

return new Config(
    $_ENV['BANCO_SERVIDOR'],
    $_ENV['BANCO_SENHA'],
    filter_var($_ENV['MODO_TESTE'], FILTER_VALIDATE_BOOL),
    (int) $_ENV['FRETE_CENTAVOS'],
);
```

```php index.php
<?php
declare(strict_types=1);

$config = require __DIR__ . '/config.php';

echo $config->bancoServidor, "\n";
var_dump($config->modoTeste, $config->freteCentavos);
```

Rodando com `php index.php`:

```text saída
localhost
bool(true)
int(800)
```

- `safeLoad` não reclama se não houver `.env`: no servidor, as variáveis vêm de fora.
- *Immutable*: se a variável já existe no ambiente, o arquivo **não** a troca.
- `required` confere na partida.

**Um** lugar lê o ambiente, converte os tipos e entrega um objeto. O resto do programa nunca chama `getenv`.

## Falhar cedo

```text saída
Uncaught Dotenv\Exception\ValidationException: One or more environment variables failed assertions: FRETE_CENTAVOS is not an integer.
```

Melhor não abrir do que abrir e, na sexta à noite, cobrar frete zero.

## No Git

```bash .gitignore
/.env
```

```ini .env.example
BANCO_SERVIDOR=localhost
BANCO_SENHA=
MODO_TESTE=true
FRETE_CENTAVOS=800
```

O exemplo diz **quais** existem, sem os valores secretos.

:::perigo
Senha que foi para o Git está vazada, mesmo em repositório privado e mesmo apagada no commit seguinte. **Troque a senha.** Reescrever o histórico não basta.
:::

## No servidor

O `.env` é da sua máquina. No servidor, quem entrega as variáveis é a plataforma: o painel da hospedagem, o Docker, o Kubernetes. Para senhas, há cofres próprios.

| O quê | Onde |
| --- | --- |
| Senha, chave de API | Cofre ou variável de ambiente |
| Endereço do banco, modo de teste | Variável de ambiente |
| Limite de itens, nomes de menu | Código: é igual em todo lugar |

## O que fica

- [ ] `.env` no `.gitignore` **antes** do primeiro commit.
- [ ] Um objeto `Config`, com tipos.
- [ ] Falta algo? O programa não liga.
- [ ] Nunca mostro `phpinfo()` no ar: ele lista as variáveis.

> [!nao] Laravel e env()
>
> No Laravel, chame `env()` só dentro da pasta `config`. Quando a configuração é guardada em cache para produção, `env()` no resto do código passa a devolver `null`.

> [!atencao] Lembre assim
>
> O manual é o mesmo. O telefone está no bilhete de cada filial.
