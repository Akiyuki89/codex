> [!definicao]
>
> Depois do login, o que diz “sou a Marta” em cada pedido é o **número da sessão**, guardado em um cookie. Quem tiver esse número é a Marta, sem precisar da senha.

> [!analogia] O armário da academia
>
> Você chega, e a recepção entrega uma chave **nova**, do armário de hoje. Não aceita a que você trouxe de casa. A chave fica no **pulso**, e não na mesa. Se passar da hora, o armário abre. E, se alguém cancelar a matrícula, todas as chaves daquela pessoa param na hora.

```animacao
armario-da-academia-php
```

## Três jeitos de perder

| O que acontece | Como se evita |
| --- | --- |
| Alguém **lê** o número (rede aberta, script na página) | HTTPS, `Secure`, `HttpOnly` |
| Alguém **impõe** um número antes do login e o usa depois | Trocar o número ao entrar |
| Alguém acha a sessão aberta em outro computador | Prazo, e um botão de sair |

## A configuração

```php sessao.php
<?php
declare(strict_types=1);

const PARADO = 30 * 60;
const TOTAL = 8 * 3600;

function abrirSessao(int $agora): void
{
    session_start([
        'name' => '__Host-loja',
        'cookie_secure' => true,
        'cookie_httponly' => true,
        'cookie_samesite' => 'Lax',
        'cookie_path' => '/',
        'use_strict_mode' => true,
    ]);

    $venceu = $agora - ($_SESSION['visto'] ?? $agora) > PARADO
        || $agora - ($_SESSION['desde'] ?? $agora) > TOTAL;

    if ($venceu) {
        $_SESSION = [];
        session_regenerate_id(true);
    }

    $_SESSION['desde'] ??= $agora;
    $_SESSION['visto'] = $agora;
}

function entrar(int $pessoa, int $agora): void
{
    session_regenerate_id(true);
    $_SESSION = ['pessoa' => $pessoa, 'desde' => $agora, 'visto' => $agora];
}
```

O começo `__Host-` no nome não é enfeite. O navegador só aceita um cookie assim com `Secure`, com caminho `/` e **sem** domínio. Outro subdomínio não consegue pôr um no lugar.

## O número muda no login

```php entrar.php
<?php
declare(strict_types=1);

require 'sessao.php';

abrirSessao(time());
$antes = session_id();
entrar(7, time());

echo $antes === session_id() ? "mesmo número\n" : "número novo\n";
```

Rodando com `php entrar.php`:

```text saída
Set-Cookie: __Host-loja=(número); path=/; secure; HttpOnly; SameSite=Lax
número novo
```

Se alguém tinha combinado um número com o navegador da Marta **antes**, esse número agora não vale nada. O `true` apaga a sessão antiga.

## Número inventado não entra

```php quem.php
<?php
declare(strict_types=1);

session_start(['name' => 'loja']);
echo session_id() === ($_COOKIE['loja'] ?? '') ? "aceitei o seu número\n" : "dei outro número\n";
```

Rodando com `php quem.php`:

```text saída
dei outro número
strict_mode: 1
```

Isso é o **modo estrito**. No PHP 8.6 ele já vem ligado, com `HttpOnly` e `SameSite=Lax`. Em versões anteriores, os três vêm desligados: ligue você. O `Secure` continua por sua conta em todas.

## Prazos

O `session.gc_maxlifetime` **não** é um prazo confiável. Ele só diz a partir de quando o arquivo **pode** ser varrido, e a varredura é por sorteio. Por isso a função acima guarda as horas e decide sozinha.

```php prazo.php
<?php
declare(strict_types=1);

function venceu(int $desde, int $visto, int $agora): bool
{
    return $agora - $visto > 30 * 60 || $agora - $desde > 8 * 3600;
}

echo 'parado 10 min:    ', venceu(0, 3000, 3600) ? 'saiu' : 'continua', "\n";
echo 'parado 31 min:    ', venceu(0, 1740, 3600) ? 'saiu' : 'continua', "\n";
echo 'ativo há 9 horas: ', venceu(0, 32390, 32400) ? 'saiu' : 'continua', "\n";
```

Rodando com `php prazo.php`:

```text saída
parado 10 min:    continua
parado 31 min:    saiu
ativo há 9 horas: saiu
```

Loja de flores aguenta prazos longos. Banco, não. Para a pessoa não perder um formulário comprido, avise antes.

## Sair de tudo

Com as sessões em arquivos, você não sabe quais são da Marta. Guarde uma lista no banco: número (o **hash** dele), pessoa, aparelho, último uso. Com ela você faz a tela “onde estou conectada” e o botão “sair de todos”.

Mais simples: uma coluna `versao_da_sessao` na pessoa. Guarde o valor na sessão e compare a cada pedido. Trocou a senha? Some um. Todas as outras param.

## Não faça

- **Prender ao endereço IP.** O celular troca de rede a cada esquina, e a pessoa é expulsa.
- **Número da sessão no endereço.** Ele vai parar no histórico, no registro e no link que a pessoa copia.
- **Guardar demais.** Na sessão ficam o número da pessoa e pouca coisa. Permissão lê-se do banco: se o Nino tirar o acesso do Téo, tem de valer agora.

## Como perceber

- A mesma sessão usada em dois países, em minutos.
- Muitos números de sessão desconhecidos vindos do mesmo lugar.
- Troca de e-mail logo depois de entrar de um aparelho novo. Mande um aviso ao e-mail **antigo**.

## O que fica

- [ ] `session_regenerate_id(true)` no login e quando ganha mais poder.
- [ ] As marcas do cookie conferidas com `curl -i`.
- [ ] Dois prazos, e o meu código é quem decide.
- [ ] Trocar a senha derruba as outras sessões.

> [!nao] Em localhost não funciona
>
> `Secure` pede HTTPS. Os navegadores atuais abrem exceção para `localhost`, mas o seu celular na rede de casa não é `localhost`. Ligue a marca por configuração de ambiente, e nunca deixe a produção sem ela.

> [!atencao] Lembre assim
>
> Chave nova na entrada, no pulso, com hora para acabar.
