> [!definicao]
>
> Uma **chave SSH** é um par de arquivos que substitui a senha. A **privada** fica no seu computador. A **pública** vai para o servidor. Uma só reconhece a outra.

> [!analogia] O cadeado e a chavinha
>
> Você compra um **cadeado** e uma **chavinha**. O cadeado pode ser copiado e dado a qualquer um: ele só fecha. Quem tem a **chavinha** abre. Você põe o cadeado na porta de cada servidor e guarda a chavinha no bolso.

```animacao
cadeado-e-chavinha-digitalocean
```

## Criar o par

```bash
ssh-keygen -t ed25519 -C "notebook-da-ana"
```

Aceite o lugar sugerido e defina uma **frase-senha** (*passphrase*). Ela protege o arquivo se o notebook for roubado. Surgem dois arquivos:

| Arquivo | Qual é | Mostrar a alguém? |
| --- | --- | --- |
| `~/.ssh/id_ed25519` | Privada, a chavinha | **Nunca** |
| `~/.ssh/id_ed25519.pub` | Pública, o cadeado | À vontade |

O funcionamento por dentro está no artigo de [SSH](/conceitos/ssh).

## Cadastrar

No painel: **Settings**, aba **Security**, **Add SSH Key**, e cole o conteúdo do arquivo `.pub`. Pelo terminal:

```bash
doctl compute ssh-key import notebook-da-ana --public-key-file ~/.ssh/id_ed25519.pub
doctl compute ssh-key list
```

Ou no Terraform:

```hcl chave.tf
resource "digitalocean_ssh_key" "ana" {
  name       = "notebook-da-ana"
  public_key = file(pathexpand("~/.ssh/id_ed25519.pub"))
}
```

Cadastrar **não** coloca a chave em nenhum servidor. Ela só fica disponível para ser marcada **na criação** do próximo.

## E num Droplet que já existe?

O painel não faz isso. Se você ainda entra nele, leve a chave pelo terminal:

```bash
ssh-copy-id -i ~/.ssh/id_ed25519.pub root@203.0.113.10
```

O comando acrescenta uma linha ao arquivo `~/.ssh/authorized_keys` do servidor. **Cada linha é um cadeado.** Para tirar o acesso de alguém, apague a linha dele.

## “Permission denied (publickey)”

É o erro mais comum do primeiro dia. Confira nesta ordem:

1. O **usuário** está certo? Nas imagens da DigitalOcean, o primeiro é `root`.
2. A chave foi **marcada** ao criar o Droplet?
3. Está usando o arquivo certo? Force com `ssh -i ~/.ssh/id_ed25519 root@203.0.113.10`.
4. Nada feito? O comando `ssh -v` conta cada tentativa.

> [!sim] Uma chave por aparelho
>
> Notebook de casa e do trabalho têm chaves diferentes. Perdeu um, apaga a linha de um.

> [!nao] Senha no lugar de chave
>
> Um servidor novo recebe tentativas de senha em poucos minutos, feitas por robôs. Com chave, elas não têm o que adivinhar.

> [!atencao] Terraform recria por causa da chave
>
> Mudar `ssh_keys` num `digitalocean_droplet` existente faz o provider **destruir e criar de novo**. Chave de gente que entra e sai fica melhor no [Ansible](/conceitos/ansible-na-digitalocean) do que ali.
