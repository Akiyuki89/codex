> [!definicao]
>
> O Terraform aceita atalhos de três lugares: do **seu terminal**, de **variáveis de ambiente** e do arquivo **`~/.terraformrc`**.

> [!analogia] Arrumar a mesa de trabalho
>
> O telefone à direita, a caneta sempre no mesmo lugar. Cada ajuste poupa dois segundos. Só **não ponha o botão vermelho** onde você apoia o cotovelo.

```animacao
botao-vermelho-na-mesa-terraform
```

## Tecla Tab

```bash
terraform -install-autocomplete
```

Reabra o terminal. `terraform st` + Tab vira `terraform state`.

## Um apelido curto

```bash ~/.bashrc
alias tf='terraform'
alias tfp='terraform plan -out=plano.tfplan'
alias tfa='terraform apply plano.tfplan'
```

Repare no par: `tfp` guarda o plano, e `tfa` só aplica **aquele** plano. Você não consegue aplicar sem ter planejado.

## Outra pasta, sem cd

```hcl rede/main.tf
output "pasta" {
  value = "rede"
}
```

```bash
terraform -chdir=rede apply
```

```text saída
pasta = "rede"
```

A opção vem **antes** do comando.

## Variáveis de ambiente

| Variável | Efeito |
| --- | --- |
| `TF_CLI_ARGS_plan="-lock-timeout=5m"` | Acrescenta a opção a todo `plan` |
| `TF_IN_AUTOMATION=1` | Mensagens mais curtas, para robôs |
| `TF_INPUT=0` | Nunca pergunta |
| `TF_PLUGIN_CACHE_DIR` | Uma pasta de providers para todos os projetos |
| `TF_LOG=DEBUG` | [Logs](/conceitos/logs-do-terraform) detalhados |
| `NO_COLOR=1` | Sem cores |

## O arquivo de preferências

```hcl ~/.terraformrc
plugin_cache_dir   = "$HOME/.terraform.d/plugin-cache"
disable_checkpoint = true
```

A primeira linha poupa centenas de MB por projeto. Crie a pasta antes. A segunda desliga a busca por versão nova a cada comando.

## Limpar a saída

```bash
terraform plan -no-color > plano.txt
terraform plan -compact-warnings
```

O primeiro gera um texto sem os códigos de cor, bom para colar em um pull request. O segundo resume os avisos em uma linha cada.

> [!nao] `alias tfa='terraform apply -auto-approve'`
>
> É o botão vermelho embaixo do cotovelo. Um dia você estará na pasta de produção.

> [!atencao] `TF_CLI_ARGS` esquecida
>
> Uma opção escondida em variável muda o comportamento sem aparecer no comando. Se algo está estranho só na sua máquina, rode `env | grep TF_`.
