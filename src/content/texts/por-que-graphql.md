> [!definicao]
>
> O GraphQL nasceu no Facebook, em 2012, para o aplicativo de celular. Telas diferentes precisavam de **recortes diferentes** dos mesmos dados, em redes lentas. A especificação foi aberta em 2015.

> [!analogia] A lista do mercado
>
> Sem lista, você traz coisa demais ou esquece o sal e **volta ao mercado**. Com uma lista precisa, é uma viagem só, com exatamente o que falta em casa.

## Os dois problemas

```animacao
tres-viagens-ou-uma
```

| Nome | O que acontece | Exemplo |
| --- | --- | --- |
| **Overfetching** | Vem dado demais | A tela mostra só o nome, e chegam 40 campos |
| **Underfetching** | Vem dado de menos | Busca o usuário, depois os pedidos, depois cada produto |

```http
GET /usuarios/7
GET /usuarios/7/pedidos
GET /produtos?ids=3,8,9
```

O mesmo resultado, em uma consulta:

```graphql
query TelaInicial {
  usuario(id: "7") {
    nome
    pedidos(primeiros: 3) {
      total
      produtos { nome }
    }
  }
}
```

## O que mais vem junto

- **Evoluir sem versão nova.** Campo novo não atrapalha ninguém, porque só recebe quem pede.
- **Contrato com tipos.** Consulta errada é recusada **antes** de rodar.
- **Introspecção.** O schema se descreve sozinho. É assim que o editor autocompleta e que ferramentas [geram tipos](/conceitos/tipos-gerados-do-schema).

> [!atencao] O trabalho não some, muda de lugar
>
> A viagem pela internet diminuiu, mas o **servidor** ainda precisa buscar usuário, pedidos e produtos. Se fizer isso sem cuidado, cai no [problema N+1](/conceitos/problema-n-mais-1).
