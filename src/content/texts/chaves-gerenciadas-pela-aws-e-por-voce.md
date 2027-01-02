> [!definicao]
>
> O **AWS KMS** (*Key Management Service*) guarda **chaves de criptografia** em equipamentos próprios, de onde elas não saem. Você não recebe a chave: manda o dado e pede "cifre" ou "decifre". O que muda entre os tipos de chave é **quem manda** nela.

> [!analogia] O cofre do hotel
>
> No hotel há três jeitos. O **depósito do hotel**, que você nem vê, mas protege a sua mala. O **cofre do quarto**, que é seu enquanto está hospedado, com regras do hotel. E o **cofre alugado no banco**: você diz quem abre, recebe o registro de cada abertura, pode mandar **destruir**, e paga por mês.

```animacao
cofre-do-hotel-aws
```

## Os três donos

| | Da AWS (*owned*) | Gerenciada pela AWS | **Sua** (*customer managed*) |
| --- | --- | --- | --- |
| Aparece na sua conta | Não | Sim, como `aws/s3` | Sim |
| Você muda a política | Não | Não | **Sim** |
| Uso registrado no CloudTrail | Não | Sim | Sim |
| Outra conta pode usar o dado | O serviço cuida | **Não** | Sim, se você deixar |
| Você pode destruir | Não | Não | **Sim** |
| Preço mensal | Nada | Nada | US$ 1 por chave |
| Cobra por uso | Não | Sim, em alguns serviços | Sim |

A do meio é uma espécie **em extinção**: serviços novos, desde 2021, não a criam mais. Hoje a escolha real é entre a primeira e a terceira.

## Criar e usar a sua

```bash
CHAVE=$(aws kms create-key --description "Notas fiscais" --tags TagKey=dono,TagValue=financeiro \
  --query KeyMetadata.KeyId --output text)
aws kms create-alias --alias-name alias/quitanda-notas --target-key-id $CHAVE

echo "CNPJ do fornecedor" > dado.txt
aws kms encrypt --key-id alias/quitanda-notas --plaintext fileb://dado.txt \
  --encryption-context nota=7 --query CiphertextBlob --output text | base64 -d > dado.cifrado

aws kms decrypt --ciphertext-blob fileb://dado.cifrado --encryption-context nota=7 \
  --query Plaintext --output text | base64 -d
aws kms decrypt --ciphertext-blob fileb://dado.cifrado --encryption-context nota=8
```

```text saída
CNPJ do fornecedor
aws: [ERROR]: An error occurred (InvalidCiphertextException) when calling the Decrypt operation:
```

Use sempre o **apelido** (`alias/…`) no código. O código da chave é um número sem sentido, e um dia pode mudar.

O **contexto** é uma etiqueta que entra na conta, sem ser segredo. Cifrado com `nota=7`, só abre com `nota=7`. Impede que alguém troque o dado cifrado de uma nota pelo de outra, e ainda aparece no CloudTrail, dizendo **para quê** a chave foi usada.

## Só até 4 KB

```bash
head -c 5000 /dev/zero > grande.bin
aws kms encrypt --key-id alias/quitanda-notas --plaintext fileb://grande.bin
```

```text saída
aws: [ERROR]: An error occurred (ValidationException) when calling the Encrypt operation: 1 validation error detected: Value at 'plaintext' failed to satisfy constraint: Member must have length less than or equal to 4096
```

O KMS não é lugar de mandar arquivos. Para eles, usa-se a [criptografia de envelope](/conceitos/criptografia-de-envelope-no-kms), que é o que os serviços fazem por você.

## Quando vale ter a sua

```ramos
Você precisa de quê?
Só não deixar o dado aberto no disco -> Chave da AWS. Já está feito, e é de graça
Compartilhar o dado cifrado com outra conta -> Sua
Saber quem leu e quando, pela chave -> Sua
Separar quem administra o dado de quem o lê -> Sua
Poder destruir tudo de uma vez, por contrato ou lei -> Sua
```

O quarto motivo é o menos conhecido e o melhor. Com a chave sua, alguém pode ter acesso total ao bucket e, sem `kms:Decrypt`, baixar só ruído.

## Quantas chaves

Nem uma para tudo, nem uma por arquivo. Uma boa medida é **uma por tipo de dado e ambiente**: `quitanda-notas` em produção, `quitanda-clientes` em produção. Assim, um papel com acesso às notas não abre o cadastro de clientes.

## Quanto custa

Preços de São Paulo em janeiro de 2027, que mudam:

- US$ 1,00 por chave ao mês. Cada uma das duas primeiras [rotações](/conceitos/politicas-e-rotacao-de-chaves-no-kms) acrescenta US$ 1,00.
- US$ 0,03 por 10.000 pedidos, com 20.000 grátis por mês.

```py conta.py
def mes(chaves, pedidos):
    return chaves * 1.00 + max(0, pedidos - 20_000) / 10_000 * 0.03

print(f"5 chaves, 1 milhão de pedidos       US$ {mes(5, 1_000_000):.2f}")
print(f"5 chaves, 500 milhões de pedidos    US$ {mes(5, 500_000_000):.2f}")
```

```bash
python3 conta.py
```

```text saída
5 chaves, 1 milhão de pedidos       US$ 7.94
5 chaves, 500 milhões de pedidos    US$ 1504.94
```

O segundo caso acontece com S3 de muitos objetos pequenos. A **chave de bucket** (*bucket key*), ligada com um clique, reduz os pedidos em até 99%.

## Outros tipos de chave

Além da comum, há chaves **assimétricas** para assinar e para cifrar fora da AWS, chaves **HMAC** para conferir integridade e, desde outubro de 2026, **ML-KEM**, resistente a [computadores quânticos](/conceitos/criptografia-pos-quantica). E as **multirregião**, que são a mesma chave em duas regiões, para dados copiados entre elas.

Crie o tipo certo de primeira: ele não muda depois.

> [!nao] A chave mora na região
>
> Uma chave de São Paulo não decifra nada na Virgínia. Ao copiar um snapshot cifrado para outra região, informe uma chave **de lá**.

> [!atencao] Chave apagada é dado apagado
>
> Não há recuperação. Por isso o KMS obriga uma espera de 7 a 30 dias. Use os 30 e, antes, **desative** a chave por um mês: se algo quebrar, reative. O KMS mostra a data do último uso de cada uma.
