> [!definicao]
>
> **Autorizar** é decidir se **esta** pessoa pode ver ou mudar **este** dado.

> [!analogia] O cofre, não o portão
>
> Vigiar só o portão da frente não adianta: a casa tem **janela, garagem e quintal**. Quem protege a joia é o **cofre**, por onde quer que a pessoa entre.

## Por que a porta não basta

```animacao
o-cofre-e-as-portas
```

```graphql
query {
  pedido(id: "9") { total }                        # conferido
  produto(id: "3") { pedidos { total cliente { email } } } # e este?
}
```

Os dois caminhos chegam ao **mesmo pedido**. Se a regra está só em `Query.pedido`, o segundo passa.

## Os três níveis

| Nível | Pergunta | Exemplo |
| --- | --- | --- |
| **Operação** | Pode fazer isso? | Só gerente chama `aprovarReembolso` |
| **Objeto** | Pode ver **este**? | Só o dono vê o pedido |
| **Campo** | Pode ver **esta parte**? | Só o RH vê `salario` |

## No serviço

```ts pedidos.service.ts
export class PedidosService {
  constructor(private readonly banco: Banco, private readonly usuario: Usuario | null) {}

  async porId(id: string): Promise<Pedido | null> {
    if (!this.usuario) return null;
    const pedido: Pedido | null = await this.banco.pedido(id, this.usuario.tenantId);
    if (!pedido) return null;
    const podeVer = pedido.clienteId === this.usuario.id || this.usuario.papel === "GERENTE";
    return podeVer ? pedido : null;
  }
}
```

Qualquer resolver, loader ou job que use o serviço passa pela mesma regra. Devolver `null` também **não confirma** que o pedido existe.

## Papel ou atributo

| Modelo | Decide por | Exemplo |
| --- | --- | --- |
| **RBAC** | Papel | "Gerente pode aprovar" |
| **ABAC** | Atributos | "Gerente **da mesma loja**, até R$ 500" |

## Multi-tenant

> [!nao] Tenant no argumento
>
> `pedidos(tenantId: "outra-empresa")`. Basta trocar o valor.

> [!sim] Tenant do login
>
> Vem do token, fica no context e entra em **toda** consulta: `WHERE tenant_id = $1`. No PostgreSQL, o *Row-Level Security* é uma segunda tranca.

> [!atencao] Campo protegido deve aceitar nulo
>
> Se `salario` for `Float!` e a pessoa não puder ver, o erro [apaga o objeto inteiro](/conceitos/null-e-non-null-no-graphql). Declare sem `!`.
