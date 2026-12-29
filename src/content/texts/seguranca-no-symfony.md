> [!definicao]
>
> O componente **Security** cuida das duas perguntas: quem é a pessoa e o que ela pode. O **firewall** define como se entra em cada parte do site. Um **voter**, ou votante, é uma classe que responde se uma ação é permitida sobre um objeto.

> [!analogia] A assembleia do prédio
>
> Na portaria, conferem o seu documento. Para entrar na academia, basta ser morador: é uma regra **larga**. Para reformar o apartamento 12, é outra conversa. Pergunta-se a quem entende: o síndico olha se é o dono, o engenheiro olha a planta. Cada um diz **sim**, **não** ou “isso não é comigo”.

```animacao
assembleia-do-predio-php
```

## As portas

`make:user` cria a entidade da pessoa, e `make:security:form-login`, a tela. O centro é um arquivo:

```yaml
security:
    password_hashers:
        Symfony\Component\Security\Core\User\PasswordAuthenticatedUserInterface: 'auto'

    providers:
        pessoas:
            entity: { class: App\Entity\User, property: email }

    role_hierarchy:
        ROLE_GERENTE: ROLE_CLIENTE        # quem é gerente também é cliente

    firewalls:
        main:
            lazy: true
            provider: pessoas
            form_login: { login_path: entrar, check_path: entrar, enable_csrf: true }
            login_throttling: { max_attempts: 5, interval: '15 minutes' }
            logout: { path: sair }

    access_control:
        - { path: ^/painel, roles: ROLE_GERENTE }
```

Com `'auto'`, ele escolhe o melhor algoritmo e **refaz** o hash quando a pessoa entra, se o padrão melhorar. `login_throttling` limita as tentativas.

Uma área pode ter outro firewall: a API entra com ficha, o site com sessão.

## Regra larga: papéis

```php
#[IsGranted('ROLE_GERENTE')]
public function relatorio(): Response {}
```

E o `access_control` protege pastas inteiras do endereço. Vale a **primeira** linha que combina, de cima para baixo. É uma boa rede de segurança: se alguém esquecer o atributo em uma tela nova do painel, ela continua fechada.

## Regra fina: o votante

“A Marta pode cancelar **este** pedido?” Papel nenhum responde.

```php src/Security/PedidoVoter.php
<?php

namespace App\Security;

use App\Pedido\Pedido;
use Symfony\Bundle\SecurityBundle\Security;
use Symfony\Component\Security\Core\Authentication\Token\TokenInterface;
use Symfony\Component\Security\Core\Authorization\Voter\Vote;
use Symfony\Component\Security\Core\Authorization\Voter\Voter;

/** @extends Voter<string, Pedido> */
final class PedidoVoter extends Voter
{
    public const VER = 'PEDIDO_VER';
    public const CANCELAR = 'PEDIDO_CANCELAR';

    public function __construct(private readonly Security $security) {}

    protected function supports(string $attribute, mixed $subject): bool
    {
        return $subject instanceof Pedido && in_array($attribute, [self::VER, self::CANCELAR], true);
    }

    protected function voteOnAttribute(string $attribute, mixed $subject, TokenInterface $token, ?Vote $vote = null): bool
    {
        $ehDono = $subject->dono === $token->getUserIdentifier();
        $podeVer = $ehDono || $this->security->isGranted('ROLE_GERENTE');

        if ($attribute === self::CANCELAR && $subject->entregue) {
            $vote?->addReason('O pedido já foi entregue.');

            return false;
        }

        return $podeVer;
    }
}
```

`supports` é o “isso não é comigo”. Só se ele disser sim o segundo método é chamado.

```php src/Controller/PedidoController.php
<?php

namespace App\Controller;

use App\Pedido\Pedido;
use App\Security\PedidoVoter;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

final class PedidoController extends AbstractController
{
    #[Route('/pedidos/{id}/cancelar', methods: ['POST'])]
    public function cancelar(int $id): Response
    {
        $pedido = new Pedido($id, dono: 'marta', entregue: $id === 2);   // viria do repositório
        $this->denyAccessUnlessGranted(PedidoVoter::CANCELAR, $pedido);

        return new Response('cancelado');
    }

    #[Route('/painel', methods: ['GET'])]
    public function painel(): Response
    {
        return new Response('painel');
    }
}
```

```php tests/QuemPodeTest.php
<?php

namespace App\Tests;

use PHPUnit\Framework\Attributes\TestWith;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\Security\Core\User\InMemoryUser;

final class QuemPodeTest extends WebTestCase
{
    #[TestWith(['marta', 'ROLE_CLIENTE', 'POST', '/pedidos/1/cancelar', 200], 'a dona cancela')]
    #[TestWith(['nino', 'ROLE_GERENTE', 'POST', '/pedidos/1/cancelar', 200], 'o gerente cancela')]
    #[TestWith(['joao', 'ROLE_CLIENTE', 'POST', '/pedidos/1/cancelar', 403], 'outro cliente não')]
    #[TestWith(['marta', 'ROLE_CLIENTE', 'POST', '/pedidos/2/cancelar', 403], 'entregue, ninguém')]
    #[TestWith(['marta', 'ROLE_CLIENTE', 'GET', '/painel', 403], 'o painel é do gerente')]
    #[TestWith(['nino', 'ROLE_GERENTE', 'GET', '/painel', 200], 'e ele entra')]
    public function test_quem_pode(string $quem, string $papel, string $verbo, string $url, int $esperado): void
    {
        $navegador = static::createClient();
        $navegador->loginUser(new InMemoryUser($quem, 'x', [$papel]));

        $navegador->request($verbo, $url);

        self::assertResponseStatusCodeSame($esperado);
    }
}
```

Rodando com `php tests/QuemPodeTest.php`:

```text saída
......                                                              6 / 6 (100%)

Quem Pode (App\Tests\QuemPode)
 ✔ Quem pode with data set "a dona cancela"
 ✔ Quem pode with data set "o gerente cancela"
 ✔ Quem pode with data set "outro cliente não"
 ✔ Quem pode with data set "entregue, ninguém"
 ✔ Quem pode with data set "o painel é do gerente"
 ✔ Quem pode with data set "e ele entra"

OK (6 tests, 6 assertions)
```

## Quem decide quando há vários

Por padrão, basta **um** votante dizer sim. Se a sua regra for “todos precisam concordar”, mude `strategy` para `unanimous`. É uma linha em `access_decision_manager`, e muda o sistema inteiro: teste.

## O que mais vem

- `#[CurrentUser] User $eu` no método.
- Login por rede social ou empresa, com o pacote `knpuniversity/oauth2-client-bundle`, ou `oidc` embutido para fichas.
- “Lembrar de mim”, com cookie assinado.
- `switch_user`: o gerente vê o site **como** a cliente, para ajudar. Registre quem usou.
- `UserChecker`: conta bloqueada não entra, mesmo com a senha certa.

## O que fica

- [ ] O `access_control` fecha as áreas inteiras.
- [ ] Toda ação em um objeto passa por um votante.
- [ ] Há um teste com a tabela de quem pode o quê.
- [ ] As tentativas de login têm limite.

> [!nao] Onde vejo por que foi negado?
>
> Na barra de depuração, em *Security*: cada votante, o voto e o motivo que você escreveu em `addReason`.

> [!atencao] Lembre assim
>
> Na academia entra quem é morador. Para a reforma, pergunta-se ao síndico.
