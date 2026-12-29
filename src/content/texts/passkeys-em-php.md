> [!definicao]
>
> Uma **chave de acesso** (*passkey*) substitui a senha por um par de chaves criado no aparelho da pessoa. O site guarda a parte pública. Para entrar, o aparelho assina um desafio com a parte privada, liberada pela digital, pelo rosto ou pelo PIN.

> [!analogia] O carimbo que não sai de casa
>
> A Dona Lia tem um carimbo único no mundo. Nunca o empresta. A floricultura tem só uma **amostra** da marca dele. Para provar que é ela, a loja manda um papel **em branco, numerado**. A Dona Lia carimba e devolve. Quem roubar a loja leva a amostra, que não carimba nada. E, se vier um papel de **outra loja** fingindo ser a nossa, o carimbo se recusa a sair da gaveta.

```animacao
carimbo-que-nao-sai-de-casa-php
```

## Por que é melhor que senha

| | Senha | Chave de acesso |
| --- | --- | --- |
| Banco vazou | Começam a testar | Só há chaves públicas |
| Site falso, igualzinho | A pessoa digita | O navegador **não oferece** a chave |
| Repetida em outro site | Quase sempre | Impossível |
| Esquecer | Toda semana | Não há o que lembrar |

A segunda linha é a mais importante. Não depende de a pessoa perceber.

## As duas conversas

**Cadastrar**

```fluxo
Desafio | O servidor sorteia e guarda na sessão
Aparelho | Cria o par de chaves para este endereço
Servidor | Confere e guarda a pública e o número da chave
```

**Entrar**

```fluxo
Desafio | Outro, novo
Aparelho | Pede a digital e assina
Servidor | Confere com a pública guardada
```

## O servidor

Não escreva a conferência à mão. Há bibliotecas para isso:

```bash
composer require lbuchs/webauthn
```

```php chaves.php
<?php
declare(strict_types=1);

require 'vendor/autoload.php';

use lbuchs\WebAuthn\WebAuthn;

session_start();

$web = new WebAuthn('Floricultura do Nino', 'localhost', ['none'], true);
$corpo = json_decode(file_get_contents('php://input'), true);
$dado = fn(string $nome): string => base64_decode(strtr($corpo['response'][$nome], '-_', '+/'));
$guardadas = is_file('chaves.json') ? json_decode(file_get_contents('chaves.json'), true) : [];

$resposta = match ($_GET['passo'] ?? '') {
    'cadastrar' => $web->getCreateArgs('7', 'marta@example.com', 'Marta', 60, true, true),
    'entrar' => $web->getGetArgs([], 60, requireUserVerification: true),

    'cadastrei' => (function () use ($web, $dado, $guardadas): array {
        $nova = $web->processCreate(
            $dado('clientDataJSON'), $dado('attestationObject'), $_SESSION['desafio'], true,
        );
        $guardadas[bin2hex($nova->credentialId)] = ['pessoa' => 7, 'publica' => $nova->credentialPublicKey];
        file_put_contents('chaves.json', json_encode($guardadas));

        return ['ok' => 'chave guardada'];
    })(),

    'entrei' => (function () use ($web, $dado, $corpo, $guardadas): array {
        $chave = $guardadas[bin2hex(base64_decode(strtr($corpo['id'], '-_', '+/')))]
            ?? throw new DomainException('Chave desconhecida');
        $web->processGet(
            $dado('clientDataJSON'), $dado('authenticatorData'), $dado('signature'),
            $chave['publica'], $_SESSION['desafio'], null, true,
        );
        session_regenerate_id(true);

        return ['ok' => "entrou a pessoa {$chave['pessoa']}"];
    })(),
};

if (in_array($_GET['passo'], ['cadastrar', 'entrar'], true)) {
    $_SESSION['desafio'] = $web->getChallenge()->getBinaryString();
} else {
    unset($_SESSION['desafio']);
}

header('Content-Type: application/json');
echo json_encode($resposta);
```

Para caber aqui, as chaves estão em um arquivo e a pessoa é sempre a 7. No seu, uma tabela: número da chave, pessoa, chave pública, apelido, último uso.

O desafio é usado **uma vez** e apagado.

## O navegador

Os navegadores atuais já traduzem o formato, e sobra pouco código:

```html chave.html
<!doctype html>
<html lang="pt-BR">
<title>Entrar</title>
<button id="cadastrar">Criar chave de acesso</button>
<button id="entrar">Entrar com a chave</button>
<output></output>
<script type="module">
  const pedir = async (passo, corpo) =>
    (await fetch(`chaves.php?passo=${passo}`, { method: 'POST', body: JSON.stringify(corpo ?? {}) })).json();
  const mostrar = (r) => { document.querySelector('output').textContent = r.ok ?? 'não deu'; };

  document.querySelector('#cadastrar').onclick = async () => {
    const { publicKey } = await pedir('cadastrar');
    const chave = await navigator.credentials.create({
      publicKey: PublicKeyCredential.parseCreationOptionsFromJSON(publicKey),
    });
    mostrar(await pedir('cadastrei', chave.toJSON()));
  };

  document.querySelector('#entrar').onclick = async () => {
    const { publicKey } = await pedir('entrar');
    const prova = await navigator.credentials.get({
      publicKey: PublicKeyCredential.parseRequestOptionsFromJSON(publicKey),
    });
    mostrar(await pedir('entrei', prova.toJSON()));
  };
</script>
```

## Rodando de verdade

O Chrome tem um aparelho **de mentira** para testes, que aceita a digital sozinho. Um robô abriu a página e clicou nos dois botões:

```text saída
cadastrar  chave guardada
entrar     entrou a pessoa 7
no banco:  -----BEGIN PUBLIC KEY-----
```

O que ficou com a loja é uma chave **pública**. Pode vazar.

## O que ainda é com você

- **A pessoa perdeu o celular.** As chaves costumam ser copiadas para a conta do Google ou da Apple. Mesmo assim, incentive a cadastrar **duas** e tenha um caminho de volta. Esse caminho precisa ser tão forte quanto a chave: se for “responda o nome do cachorro”, é por ali que vão entrar.
- **Conviver com a senha.** Ofereça a chave logo depois de um login normal. Não obrigue no primeiro dia.
- **HTTPS.** É obrigatório, menos em `localhost`.
- **O domínio não pode mudar.** A chave é presa ao endereço. Trocar de `nino.example` para outro invalida todas.

## O que fica

- [ ] O desafio é sorteado no servidor, guardado na sessão e usado uma vez.
- [ ] A biblioteca confere origem, desafio e assinatura. Eu não a contorno.
- [ ] A pessoa vê a lista das suas chaves e pode apagar uma.
- [ ] Recuperar a conta é tão difícil quanto entrar nela.

> [!nao] Laravel e Symfony
>
> Os dois ecossistemas têm pacotes prontos, com as telas e a tabela. Para produção, comece por eles. O `web-auth/webauthn-lib` é a outra biblioteca muito usada.

> [!atencao] Lembre assim
>
> A loja só tem a amostra da marca. O carimbo nunca sai da gaveta.
