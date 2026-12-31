> [!definicao]
>
> Instalar o Terraform é pôr **um arquivo executável** em uma pasta que o terminal conhece. Não há serviço rodando, nem banco, nem painel.

> [!analogia] A chave de fenda
>
> Ferramenta elétrica pede tomada, manual e garantia. O Terraform é uma **chave de fenda**: você guarda na gaveta certa e usa quando precisa. A “gaveta certa” é uma pasta do `PATH`.

```animacao
chave-na-gaveta-terraform
```

## No Windows

```text no PowerShell
winget install Hashicorp.Terraform
```

Feche e abra o terminal depois. Se você já usa o [WSL](/conceitos/wsl), instale **dentro** dele, com os comandos do Linux: os exemplos desta trilha usam o terminal do Linux.

## No macOS

```bash
brew tap hashicorp/tap
brew install hashicorp/tap/terraform
```

## No Ubuntu e no Debian

O repositório oficial, para receber as atualizações junto com o sistema:

```bash
wget -O - https://apt.releases.hashicorp.com/gpg | sudo gpg --dearmor -o /usr/share/keyrings/hashicorp.gpg
echo "deb [signed-by=/usr/share/keyrings/hashicorp.gpg] https://apt.releases.hashicorp.com $(lsb_release -cs) main" \
  | sudo tee /etc/apt/sources.list.d/hashicorp.list
sudo apt update && sudo apt install terraform
```

## Conferir

```bash
terraform version
```

```text saída
Terraform v1.17.3
on linux_amd64
```

Apareceu `command not found`? O arquivo está fora do `PATH`. Abra outro terminal antes de investigar mais.

## Editor

No VS Code, instale a extensão **HashiCorp Terraform**. Ela colore o código, completa os nomes e avisa de erro antes de você rodar.

## Fixar a versão no projeto

Colegas com versões diferentes geram surpresas. Diga no código qual serve:

```hcl versoes.tf
terraform {
  required_version = "~> 1.17.0"
}
```

`~> 1.17.0` aceita qualquer 1.17, e nada além. Quem estiver com outra versão recebe um aviso claro em vez de um erro estranho:

```text com uma versão que não serve
Initializing the backend...
╷
│ Error: Unsupported Terraform Core version
│ 
│   on versoes.tf line 2, in terraform:
│    2:   required_version = "~> 1.9.0"
│ 
│ This configuration does not support Terraform version 1.17.3. To proceed,
│ either choose another supported Terraform version or update this version
```

## Várias versões na mesma máquina

O `tfenv` lê a versão do projeto e troca sozinho:

```bash
echo "1.17.3" > .terraform-version
tfenv install
tfenv use
```

> [!sim] Atualize de propósito
>
> Mude a versão em um pull request só para isso e olhe o plano. Ele deve dizer que nada muda.

> [!nao] Baixar de um site qualquer
>
> O programa vai receber as chaves da sua nuvem. Use só o site da HashiCorp ou os repositórios oficiais.

> [!atencao] Precisa de conta na nuvem?
>
> Para aprender, não. Os providers `local` e `random` bastam para treinar o ciclo inteiro, como no [próximo tópico](/conceitos/primeiro-recurso-no-terraform).
