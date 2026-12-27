> [!definicao]
>
> **MFA** pede uma segunda prova de que é você. **Conditional Access** decide **quando** pedir, com regras: *se* a pessoa, o lugar ou o risco forem estes, *então* exija aquilo.

> [!analogia] O segurança que pensa
>
> A fechadura trata todo mundo igual. O **segurança** pensa: funcionário de sempre, no horário de sempre? Pode entrar. A mesma pessoa, às 3h, de outro país? *"Documento, por favor."*

```animacao
seguranca-que-pensa
```

## MFA: nem todos são iguais

| Segunda prova | Resiste a phishing? |
| --- | --- |
| SMS | Não. Pode ser desviado ou digitado em site falso |
| Código no aplicativo | Não. Ainda dá para digitar em site falso |
| Notificação com número | Melhor, mas ainda é possível enganar a pessoa |
| **Passkey ou chave física (FIDO2)** | **Sim.** Só funciona no site verdadeiro |

> [!atencao] Já é obrigatório
>
> Desde o fim de 2024 a Microsoft exige MFA para operações no **Portal**. Desde outubro de 2025, a exigência chega também à **CLI, ao PowerShell, ao Terraform e à API**, para criar, alterar e apagar. Scripts que usavam a conta de uma pessoa param de funcionar. Para automação, use [identidade de carga de trabalho](/conceitos/workload-identity-federation).

## Uma política, peça por peça

```fluxo
Quem? todos os usuários
Para acessar o quê? o gerenciamento do Azure
Em que condição? de qualquer lugar
Então: exigir MFA
```

```hcl politica.tf
data "azuread_group" "emergencia" {
  display_name = "contas-de-emergencia"
}

resource "azuread_conditional_access_policy" "mfa_admin" {
  display_name = "Exigir MFA para gerenciar o Azure"
  state        = "enabledForReportingButNotEnforced" # primeiro, só observa

  conditions {
    client_app_types = ["all"]

    users {
      included_users  = ["All"]
      excluded_groups = [data.azuread_group.emergencia.object_id]
    }

    applications {
      # Windows Azure Service Management API
      included_applications = ["797f4846-ba00-4fd7-ba43-dac1f8f63013"]
    }
  }

  grant_controls {
    operator          = "OR"
    built_in_controls = ["mfa"]
  }
}
```

## Políticas que quase toda empresa precisa

1. MFA para **todos**, não só para administradores.
2. **Bloquear autenticação legada**, que não conhece MFA.
3. Para administradores, exigir método **resistente a phishing**.
4. Exigir dispositivo gerenciado para o que é sensível.

> [!dominio]
>
> Conditional Access pede licença **Entra ID P1**. As regras baseadas em **risco** (login suspeito, credencial vazada) pedem **P2**. Sem licença, os **Security defaults** ligam um pacote básico e gratuito de MFA para o tenant.

> [!nao] Ligar direto em produção
>
> Uma política errada tranca **todo mundo** do lado de fora, inclusive quem a consertaria. O roteiro é sempre: modo de relatório, olhar os registros por alguns dias, ligar para um grupo piloto, e só então para todos. Com as contas de emergência **sempre** de fora.
