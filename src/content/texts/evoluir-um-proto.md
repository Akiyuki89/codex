> [!definicao]
>
> **Evoluir** um contrato é mudá-lo enquanto versões antigas e novas conversam. No Protobuf, a regra gira em torno do **número do campo**.

> [!analogia] Os números das casas
>
> Construir a casa 12 no fim da rua não atrapalha ninguém. Dar o número 7 de uma casa demolida para outra família faz o carteiro entregar **as cartas de um para o outro**.

## O que pode e o que não pode

| Mudança | Seguro? |
| --- | --- |
| Adicionar um campo com número novo | **Sim** |
| Adicionar um método | **Sim** |
| Adicionar valor a um enum | Sim, se quem lê aceita desconhecidos |
| Renomear um campo | Nos bytes sim; no código e no JSON, não |
| Trocar o número | **Não** |
| Trocar o tipo | **Não** |
| Reaproveitar um número | **Nunca** |

## O desastre silencioso

```animacao
numero-reaproveitado
```

```proto
message Cliente {
  // antes: string telefone = 3;
  string cpf = 3; // ❌ o serviço antigo lê o CPF como telefone
}
```

Não há erro nenhum. Só dados trocados, e **gravados** no banco.

## Remover do jeito certo

```proto
message Cliente {
  reserved 3;
  reserved "telefone";
  string cpf = 4;
}
```

O compilador passa a **recusar** quem tentar usar o 3 de novo.

```fluxo
Marque com deprecated = true
Espere todos pararem de usar
Apague o campo e reserve o número
```

## Deixe o CI vigiar

```bash
npx @bufbuild/buf breaking --against ".git#branch=main"
```

> [!atencao] A regra não é só de formato
>
> Mudar "preço em reais" para "preço em centavos" no mesmo campo passa em qualquer verificador, e quebra todo mundo. Mudou o **significado**, crie outro campo.
