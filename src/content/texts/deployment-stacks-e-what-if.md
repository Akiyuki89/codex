> [!definicao]
>
> O **what-if** mostra o efeito de um arquivo Bicep **antes** de aplicar. A **deployment stack** agrupa os recursos criados por ele, para atualizar, proteger e apagar **juntos**.

> [!analogia] Lista de material da obra
>
> Sem lista, o pedreiro põe o que você pede e nunca leva embora o que sobrou. A **stack** é a lista: saiu dela? Ele **recolhe**. E ninguém mexe na obra sem passar pelo mestre.

```animacao
lista-da-obra
```

## Ver antes

```bash
az deployment group what-if --resource-group rg-loja-prod \
  --template-file main.bicep --parameters ambiente=prod
```

| Sinal | Significa |
| --- | --- |
| `+` | Criar |
| `~` | Mudar |
| `-` | Apagar |
| `=` | Igual |
| `*` | Ignorado |

> [!atencao] Ruído do what-if
>
> Às vezes ele acusa mudança onde não há, porque o Azure devolve campos que você não escreveu. Leia com calma e procure o que **importa**: `-` e mudanças em rede, nome e SKU.

## Uma stack

```bash
az stack group create --name loja --resource-group rg-loja-prod \
  --template-file main.bicep --parameters ambiente=prod \
  --action-on-unmanage deleteResources \
  --deny-settings-mode denyDelete \
  --yes
```

- **`action-on-unmanage`**: o que fazer com o que saiu do arquivo. `detachAll` só solta. `deleteResources` apaga.
- **`deny-settings-mode`**: `denyDelete` impede apagar por fora. `denyWriteAndDelete` impede também mudar.

```bash
az stack group show --name loja --resource-group rg-loja-prod --query "resources[].id" --output tsv
```

É a resposta para *"o que é deste sistema?"*.

> [!nao] `deleteResources` no primeiro dia
>
> Um arquivo com um recurso esquecido apaga o recurso, com os dados. Comece com `detachAll`, confira as listas por algumas semanas e só então permita apagar. Banco e Storage merecem também uma [trava](/conceitos/tags-e-locks-no-azure).

> [!dominio]
>
> A proteção da stack é mais forte que a de um *lock*: quem é **Owner** consegue tirar um *lock*, e a negação da stack só cai para as identidades que você listar em `--deny-settings-excluded-principals`. No Terraform, não há equivalente exato: ele apaga o que saiu do código por conta do estado, e a proteção é por *lock* e papéis.
