> [!definicao]
>
> Uma **passkey** (chave de acesso) troca a senha por um **par de chaves** criado pelo aparelho. A privada **nunca sai** do celular ou do computador, e é liberada com a digital, o rosto ou o PIN. O servidor recebe só a pública.

> [!analogia] O selo de cera da família
>
> Antigamente, a carta era fechada com cera e marcada com o **anel da família**. O destinatário tinha um **desenho** do selo e comparava. Roubar o desenho não adiantava: sem o anel, ninguém fazia a marca. E o anel não saía do dedo. Com senha é diferente: quem a descobre **vira você**.

```animacao
selo-de-cera-cs
```

## Por que resiste ao golpe do site falso

Com senha, a pessoa pode ser enganada e digitá-la em uma página parecida. A passkey é criada **para um endereço**. Em `lavanderia-promocao.exemplo`, o navegador nem a oferece. Não depende de a pessoa estar atenta.

## As duas cerimônias

**Cadastrar a chave**

```fluxo
A pessoa já está logada | Só o dono da conta acrescenta uma chave
O servidor manda um desafio | Um texto sorteado, que vale uma vez
O aparelho pede a digital | E cria o par de chaves para este endereço
O navegador devolve a chave pública | O servidor confere e guarda
```

**Entrar**

```fluxo
O servidor manda outro desafio | Novo a cada vez
O aparelho pede a digital | E assina o desafio com a chave privada
O servidor confere a assinatura | Com a chave pública que tinha guardado
Entrou | Nenhum segredo viajou pela rede
```

## No Identity

O padrão do navegador se chama **WebAuthn**. O código abaixo segue a documentação oficial. Ele precisa de um aparelho com digital ou PIN, e por isso não o rodamos aqui:

```csharp trecho
// 1. o servidor prepara o pedido de cadastro
app.MapPost("/passkey/opcoes", async (HttpContext http, UserManager<Usuario> usuarios, SignInManager<Usuario> entradas) =>
{
    var u = (await usuarios.GetUserAsync(http.User))!;
    var opcoes = await entradas.MakePasskeyCreationOptionsAsync(new()
    {
        Id = u.Id, Name = u.Email!, DisplayName = u.Email!,
    });
    return Results.Content(opcoes, "application/json");
}).RequireAuthorization();

// 2. confere o que o navegador devolveu, e guarda a chave pública
app.MapPost("/passkey", async (JsonElement credencial, HttpContext http, UserManager<Usuario> usuarios, SignInManager<Usuario> entradas) =>
{
    var r = await entradas.PerformPasskeyAttestationAsync(credencial.GetRawText());
    if (!r.Succeeded) return Results.BadRequest(r.Failure.Message);

    var u = (await usuarios.GetUserAsync(http.User))!;
    await usuarios.AddOrUpdatePasskeyAsync(u, r.Passkey);
    return Results.NoContent();
}).RequireAuthorization();
```

No navegador, quem conversa com o aparelho é a função `navigator.credentials`:

```js trecho
const json = await (await fetch('/passkey/opcoes', { method: 'POST' })).json()
const credencial = await navigator.credentials.create({
  publicKey: PublicKeyCredential.parseCreationOptionsFromJSON(json),
})
await fetch('/passkey', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(credencial),
})
```

Para entrar, o par é `MakePasskeyRequestOptionsAsync` e `PasskeySignInAsync`. O modelo de projeto **Blazor Web App** com contas individuais já vem com as telas prontas. Vale criar um e ler.

## Exigências

| Exigência | Detalhe |
| --- | --- |
| HTTPS | Obrigatório. `localhost` é a única exceção |
| Domínio definido | `IdentityPasskeyOptions.ServerDomain`. Trocar de domínio invalida as chaves |
| Tabela a mais | O esquema do Identity mudou: gere uma migration ao atualizar |

## E se perder o celular?

As chaves costumam ser **sincronizadas** pela conta do Google, da Apple ou pelo gerenciador de senhas. Mesmo assim:

- deixe a pessoa cadastrar **mais de uma**;
- mostre a lista das chaves, com nome e último uso, e um botão de remover;
- planeje a recuperação com o mesmo cuidado. Se a recuperação é um link por e-mail, a conta vale o que vale o e-mail.

> [!nao] Biometria não viaja
>
> A digital e o rosto **não** vão para o servidor. Eles só destrancam a chave dentro do aparelho. Diga isso na tela: é a dúvida mais comum de quem vê pela primeira vez.

> [!atencao] Conviver com a senha
>
> Não precisa trocar tudo de uma vez. Ofereça a passkey logo depois de uma entrada com senha: "quer entrar com a digital da próxima vez?".
