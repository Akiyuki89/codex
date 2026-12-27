> [!definicao]
>
> **Responder a um incidente** é cortar o acesso do invasor, entender o que ele fez e voltar a funcionar, **nessa ordem**.

> [!analogia] Cano estourado
>
> Você não começa procurando o culpado nem secando o chão. **Fecha o registro.** Depois vê de onde veio, conserta e só então seca.

```animacao
fechar-o-registro
```

## A ordem

```fluxo
Conter: cortar o acesso
Preservar: copiar as provas
Investigar: o que ele viu e mudou
Erradicar: fechar a entrada e as portas que ele deixou
Recuperar: voltar com cuidado
Aprender: escrever o que mudar
```

## Uma credencial vazou

**1. Conter.** Para uma pessoa:

```bash
az ad user update --id ana@loja.example --account-enabled false
az rest --method POST --url "https://graph.microsoft.com/v1.0/users/ana@loja.example/revokeSignInSessions"
```

> [!atencao] Só trocar a senha não expulsa
>
> Quem já entrou tem uma **sessão** e continua dentro. O segundo comando derruba as sessões. Um token já emitido ainda pode valer por **cerca de uma hora**.

Para uma aplicação, veja quais credenciais existem, apague a vazada e crie outra **se for mesmo preciso**. O ideal é passar para [federação](/conceitos/workload-identity-federation).

```bash
az ad app credential list --id "$APP_ID" --output table
az ad app credential delete --id "$APP_ID" --key-id "$KEY_ID"
```

**2. Investigar.** O que essa identidade fez?

```kql o-que-ele-fez.kql
AzureActivity
| where TimeGenerated > ago(14d)
| where Caller == "ana@loja.example"
| where ActivityStatusValue == "Success"
| project TimeGenerated, OperationNameValue, ResourceGroup, CallerIpAddress
| order by TimeGenerated asc
```

Procure o que ele fez para **voltar depois**: usuário novo, papel concedido, credencial nova em uma aplicação, regra de rede aberta, tarefa agendada.

## Uma VM foi invadida

| Faça | Não faça |
| --- | --- |
| Isolar com um NSG que nega tudo | Desligar: a memória se perde |
| Tirar um **snapshot** dos discos | Apagar a VM |
| Criar outra, de uma imagem limpa | "Limpar" e continuar usando |

## O que ter pronto antes

- [ ] Telefone de quem decide, inclusive de madrugada
- [ ] Duas contas de emergência testadas
- [ ] Registros guardados por pelo menos um ano, em outra assinatura
- [ ] Backup que o administrador comum **não** consegue apagar
- [ ] Passo a passo dos três casos mais prováveis
- [ ] Contato do jurídico: a LGPD pede aviso à ANPD e às pessoas quando há risco relevante

> [!sim] Ensaie
>
> Uma vez por trimestre, reserve uma hora: *"são 3h, esta chave apareceu em um repositório público. E agora?"* Cada pergunta sem resposta vira tarefa.
