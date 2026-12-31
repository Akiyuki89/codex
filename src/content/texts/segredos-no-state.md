> [!definicao]
>
> O estado guarda **todos** os campos de cada recurso. Se um deles é uma senha, ela está lá, em texto puro.

> [!analogia] O recibo com o número do cartão
>
> A loja promete segurança, mas imprime o **número inteiro do cartão** no recibo. O problema não é a loja. É a gaveta onde você joga os recibos.

```animacao
recibo-com-cartao-terraform
```

## Veja com os próprios olhos

```hcl main.tf
resource "random_password" "banco" {
  length  = 16
  special = false
}

resource "tls_private_key" "servidor" {
  algorithm = "ED25519"
}
```

A tela protege:

```text terraform state show random_password.banco
    length      = 16
    result      = (sensitive value)
```

O arquivo, não. Este comando conta quantos campos sensíveis têm valor dentro do arquivo:

```bash
jq -r '.resources[] | .type as $t | .instances[].sensitive_attributes[][0].value | "\($t): \(.)"' terraform.tfstate
```

```text saída
random_password: bcrypt_hash
random_password: result
tls_private_key: private_key_openssh
tls_private_key: private_key_pem
tls_private_key: private_key_pem_pkcs8
```

Uma senha e uma chave privada, legíveis por qualquer um que abra o arquivo.

## Do melhor para o pior

| Caminho | A senha fica no estado? |
| --- | --- |
| A nuvem cria e guarda (`manage_master_user_password` no RDS) | Não |
| Login sem senha (papel IAM) | Não há senha |
| `ephemeral` com argumento `_wo` | Não |
| `data` lendo do cofre | **Sim** |
| `random_password` | **Sim** |
| Escrita no `.tf` | Sim, e no Git também |

Surpresa comum: ler do cofre com um bloco `data` **copia** o segredo para o estado. Use o bloco [ephemeral](/conceitos/recursos-efemeros-e-write-only).

## Quando não há como evitar

Trate o estado como um cofre: [criptografia, poucas pessoas e registro de acesso](/conceitos/proteger-o-state).

## Vazou. E agora?

**O arquivo foi parar onde não devia**

```fluxo
Suponha que alguém copiou
Troque todas as senhas e chaves que estavam nele
Só depois limpe o lugar onde vazou
Confira nos registros se alguém usou as antigas
Descubra como saiu e feche o caminho
```

Se foi no Git, apagar o arquivo em um commit novo não resolve: ele continua no histórico. Trocar as senhas é o que protege.

> [!nao] Mandar o `tfstate` no chat para um colega ajudar
>
> Ele vai com tudo dentro. Mande a mensagem de erro ou a saída do `plan`.

> [!atencao] O plano salvo também tem segredos
>
> O arquivo de `plan -out` traz os mesmos valores. No CI, guarde-o por pouco tempo e com acesso restrito.
