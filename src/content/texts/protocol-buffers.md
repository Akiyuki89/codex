> [!definicao]
>
> **Protocol Buffers** (Protobuf) é uma linguagem para **descrever dados** e um formato **binário** para enviá-los.

> [!analogia] O formulário numerado
>
> Em vez de escrever "Nome: Ana, Idade: 30", os dois lados têm o mesmo formulário. Você manda só "**1**: Ana, **2**: 30". Quem tem o formulário sabe o que é cada número. Quem não tem vê rabiscos.

## Do arquivo aos bytes

```animacao
numero-em-vez-do-nome
```

```proto
message Item {
  string sku = 1;
  int32 quantidade = 2;
}
```

```text
JSON:      {"sku":"CAMISETA","quantidade":2}     33 bytes
Protobuf:  0a 08 CAMISETA 10 02                  12 bytes
           └ campo 1, 8 letras   └ campo 2, valor 2
```

O `= 1` **não é um valor**: é o número que identifica o campo.

## Por que isso importa

| Consequência | O que fazer |
| --- | --- |
| O número é a identidade | [Nunca reaproveite](/conceitos/evoluir-um-proto) |
| O nome não viaja | Trocar o nome não quebra os bytes |
| Números de 1 a 15 ocupam 1 byte | Use neles o que aparece mais |
| Campo no valor padrão não é enviado | [Ausente e zero se confundem](/conceitos/presenca-de-campos) |

> [!atencao] Binário não é secreto
>
> Protobuf não criptografa nada. Quem protege é o [TLS](/conceitos/autenticacao-no-grpc).
