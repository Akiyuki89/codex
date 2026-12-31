> [!definicao]
>
> **Drift**, ou desvio de configuração, é a distância entre o que o código diz e o que existe na nuvem. Aparece quando alguém muda a infraestrutura **por fora** do Terraform.

> [!analogia] O mapa e a rua
>
> O mapa mostra mão dupla. Numa madrugada, a prefeitura pôs mão única e **ninguém redesenhou o mapa**. Ele continua bonito e errado. O próximo motorista que confiar nele entra na contramão.

```animacao
mapa-e-rua-terraform
```

## Como nasce

- São três da manhã, o site caiu, e alguém aumenta o servidor **pelo painel**. Funcionou, e ninguém contou para o código.
- Um script antigo ainda ajusta uma regra de rede toda noite.
- A própria nuvem muda sozinha, como quando ela aplica uma atualização do banco.

## Vendo o drift

Um arquivo faz o papel do servidor:

```hcl main.tf
resource "local_file" "servidor" {
  filename = "servidor.conf"
  content  = "memoria = 2 GB\n"
}
```

Agora alguém muda **por fora**:

```bash
echo "memoria = 8 GB" > servidor.conf
terraform plan
```

```text saída
  # local_file.servidor will be created
      + content              = <<-EOT
Plan: 1 to add, 0 to change, 0 to destroy.
```

O Terraform foi conferir o arquivo, viu que não é mais o que ele criou e quer pôr de volta o de 2 GB. Em um servidor de verdade, isso apareceria como uma alteração (`~`) de 8 para 2.

Repare no perigo. Quem rodar `apply` por outro motivo, sem ler o plano, **desfaz o conserto da madrugada** e derruba o site de novo.

## Os dois caminhos

```ramos
Achei um drift. E agora?
A mudança foi um erro -> Rode apply. O código vence
A mudança foi boa -> Copie para o código e rode plan até dar "No changes"
Outro sistema cuida desse campo -> Diga ao Terraform para ignorá-lo
```

O segundo caminho, no nosso caso:

```hcl main.tf
resource "local_file" "servidor" {
  filename = "servidor.conf"
  content  = "memoria = 8 GB\n"
}
```

```text terraform plan
No changes. Your infrastructure matches the configuration.
```

O mapa voltou a mostrar a rua.

O terceiro caminho usa `ignore_changes`, explicado em [lifecycle](/conceitos/lifecycle-no-terraform).

## Como evitar

- **Painel só para olhar.** Em produção, dê às pessoas acesso de leitura.
- **Emergência com volta marcada.** Mudou na mão às 3h? Abra o pull request às 9h.
- **Um robô que confere.** Rodar `plan` toda manhã [avisa](/conceitos/drift-com-agendamento) antes que alguém tropece.

> [!nao] Rodar apply “para ver se arruma”
>
> Leia primeiro. O plano pode estar prestes a apagar a única cópia da mudança boa.

> [!atencao] Drift que o Terraform não vê
>
> Ele só confere o que está no estado. Um servidor criado à mão, do zero, não aparece no plano: para ele, aquilo não existe.
