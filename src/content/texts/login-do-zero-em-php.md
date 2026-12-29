> [!definicao]
>
> Um **login** confere se a pessoa é quem diz ser e abre uma sessão para ela. Fazer um à mão, uma vez, ensina o que os prontos fazem por você.

> [!analogia] O porteiro que não dá pistas
>
> “O senhor Rui está?” O porteiro ruim responde: “não, esse viajou, volta dia dez”. O bom diz, sempre no **mesmo tom** e com a **mesma demora**: “não posso ajudar”. Para o Rui, para o vizinho, para um nome inventado. Quem pergunta vai embora sem saber sequer se o Rui mora ali.

```animacao
porteiro-sem-pistas-php
```

:::perigo
Isto é para **entender**. No seu projeto, use o login do framework. Ele já foi atacado e corrigido muitas vezes; o seu, não.
:::

## A tabela

```php Contas.php
<?php
declare(strict_types=1);

final readonly class Contas
{
    public function __construct(private PDO $pdo)
    {
        $pdo->exec('CREATE TABLE IF NOT EXISTS contas
            (id INTEGER PRIMARY KEY, email TEXT UNIQUE NOT NULL, senha TEXT NOT NULL)');
        $pdo->exec('CREATE TABLE IF NOT EXISTS tentativas (chave TEXT NOT NULL, quando INTEGER NOT NULL)');
    }

    public function cadastrar(string $email, #[SensitiveParameter] string $senha): void
    {
        if (!filter_var($email, FILTER_VALIDATE_EMAIL) || mb_strlen($senha) < 15 || strlen($senha) > 72) {
            throw new DomainException('Confira o e-mail e use uma senha de 15 a 72 letras');
        }

        $this->pdo->prepare('INSERT INTO contas (email, senha) VALUES (?, ?)')
            ->execute([mb_strtolower($email), password_hash($senha, PASSWORD_DEFAULT)]);
    }

    /** Devolve o número da pessoa, ou null. Nunca diz o motivo. */
    public function entrar(string $email, #[SensitiveParameter] string $senha, string $ip, int $agora): ?int
    {
        $email = mb_strtolower($email);

        if ($this->tentativas("conta:$email", $agora) >= 5 || $this->tentativas("ip:$ip", $agora) >= 50) {
            return null;
        }

        $c = $this->pdo->prepare('SELECT id, senha FROM contas WHERE email = ?');
        $c->execute([$email]);
        $conta = $c->fetch(PDO::FETCH_ASSOC) ?: null;

        // Conta que não existe também gasta o tempo de um hash
        static $falso = null;
        $falso ??= password_hash(random_bytes(16) |> bin2hex(...), PASSWORD_DEFAULT);
        $confere = password_verify($senha, $conta['senha'] ?? $falso);

        if ($conta === null || !$confere) {
            foreach (["conta:$email", "ip:$ip"] as $chave) {
                $this->pdo->prepare('INSERT INTO tentativas VALUES (?, ?)')->execute([$chave, $agora]);
            }

            return null;
        }

        $this->pdo->prepare('DELETE FROM tentativas WHERE chave = ?')->execute(["conta:$email"]);

        return $conta['id'];
    }

    private function tentativas(string $chave, int $agora): int
    {
        $c = $this->pdo->prepare('SELECT count(*) FROM tentativas WHERE chave = ? AND quando > ?');
        $c->execute([$chave, $agora - 15 * 60]);

        return (int) $c->fetchColumn();
    }
}
```

O atributo `#[SensitiveParameter]` esconde a senha nas listas de chamadas de um erro. Sem ele, ela pode aparecer no registro.

## Pondo à prova

```php provar.php
<?php
declare(strict_types=1);

require 'Contas.php';

$contas = new Contas(new PDO('sqlite::memory:'));
$contas->cadastrar('Marta@example.com', 'girassol azul de maio');
$agora = 1_800_000_000;

$tenta = fn(string $email, string $senha, int $quando = 0): string
    => $contas->entrar($email, $senha, '203.0.113.7', $agora + $quando) === null ? 'não' : 'entrou';

echo 'certa:              ', $tenta('marta@example.com', 'girassol azul de maio'), "\n";
echo 'senha errada:       ', $tenta('marta@example.com', 'errada'), "\n";
echo 'e-mail sem conta:   ', $tenta('ninguem@example.com', 'errada'), "\n";

for ($i = 0; $i < 4; $i++) {
    $tenta('marta@example.com', 'errada');
}
echo 'certa após 5 erros: ', $tenta('marta@example.com', 'girassol azul de maio'), "\n";
echo '16 minutos depois:  ', $tenta('marta@example.com', 'girassol azul de maio', 16 * 60), "\n";
```

Rodando com `php provar.php`:

```text saída
certa:              entrou
senha errada:       não
e-mail sem conta:   não
certa após 5 erros: não
16 minutos depois:  entrou
```

## O tempo também fala

Sem o hash falso, o e-mail inexistente responde na hora, e o que existe demora. Medindo, descobre-se quem tem conta. Compare as duas respostas do nosso:

```php tempo.php
<?php
declare(strict_types=1);

require 'Contas.php';

$contas = new Contas(new PDO('sqlite::memory:'));
$contas->cadastrar('marta@example.com', 'girassol azul de maio');
$contas->entrar('aquece@example.com', 'x', '203.0.113.1', 1);

$mede = function (string $email) use ($contas): float {
    $t = hrtime(true);
    for ($i = 0; $i < 4; $i++) {
        $contas->entrar($email, 'errada', '203.0.113.7', 1);
    }

    return (hrtime(true) - $t) / 4e6;
};

$existe = $mede('marta@example.com');
$naoExiste = $mede('ninguem@example.com');
echo abs($existe - $naoExiste) / $existe < 0.25 ? "tempos parecidos\n" : "dá para notar\n";
```

Rodando com `php tempo.php`:

```text saída
tempos parecidos
```

A mesma ideia vale para “esqueci a senha”: responda sempre “se houver conta, enviamos um e-mail”.

## A página de entrada

```php
session_start();
conferirFicha();                       // CSRF

$id = $contas->entrar($_POST['email'] ?? '', $_POST['senha'] ?? '', $_SERVER['REMOTE_ADDR'], time());

if ($id === null) {
    $erro = 'E-mail ou senha não conferem.';
} else {
    session_regenerate_id(true);       // número novo
    $_SESSION = ['pessoa' => $id];
    header('Location: /minha-conta', true, 303);
    exit;
}
```

Sair é apagar a sessão, **por POST**.

## Esqueci a senha

**O link de recuperação**

```fluxo
Sorteie | random_bytes(32) vai no link do e-mail
Guarde | Só o hash sha256 dele, com a pessoa e o prazo de 30 minutos
Confira | Procure pelo hash, veja o prazo
Troque | Senha nova, apague o link e derrube as outras sessões
```

Aqui o `sha256` serve: o valor é sorteado e comprido, ninguém o adivinha. O cuidado é outro: se a tabela vazar, os links dentro dela não funcionam.

Monte o endereço do link com o domínio **da configuração**, e não com o cabeçalho `Host`, que vem do visitante.

## O limite tem um custo

Travar a conta depois de cinco erros permite que alguém **trave a Marta** de propósito. Por isso a trava é curta e passa sozinha. Um segundo fator, ou uma chave de acesso, resolve muito melhor.

## Como perceber

- Muitos erros em **contas diferentes** vindos do mesmo lugar: alguém testando senhas vazadas de outros sites.
- Muitos erros em **uma** conta, de lugares diferentes.
- Registre a tentativa, a conta e o endereço. Nunca a senha digitada: ela costuma ser a certa com uma letra trocada.

## O que fica

- [ ] Mesma mensagem e mesmo tempo.
- [ ] Limite por conta e por endereço.
- [ ] Sessão nova ao entrar, apagada ao sair.
- [ ] No projeto de verdade, uso o do framework.

> [!nao] No cadastro dá para saber quem tem conta
>
> Dá, se você disser “e-mail já cadastrado”. A saída é responder “enviamos um e-mail” nos dois casos: um com o link para confirmar, outro avisando que a conta já existe.

> [!atencao] Lembre assim
>
> Mesmo tom, mesma demora. Quem pergunta vai embora sem saber nada.
