> [!definicao]
>
> Um **SaaS multi-tenant** atende vários clientes (*tenants*) com o mesmo sistema, e nenhum vê nada do outro.

> [!analogia] Prédio de apartamentos
>
> Todos dividem o **elevador** e a **caixa-d'água**. Ninguém divide a **chave**. Quem paga mais leva a **cobertura**, com entrada própria. E um vizinho que enche a piscina não pode deixar os outros sem água.

> [!atencao] Dois sentidos de tenant
>
> Aqui, *tenant* é o **seu cliente**. No [Entra ID](/conceitos/microsoft-entra-id), *tenant* é um **diretório**. São coisas diferentes.

```animacao
predio-de-apartamentos
```

## Quanto separar?

| | Tudo junto | Banco por cliente | Tudo separado |
| --- | --- | --- | --- |
| Custo por cliente | Mínimo | Médio | Alto |
| Vazamento por um erro | Mais fácil | Difícil | Quase impossível |
| Restaurar **um** cliente | Trabalhoso | Simples | Simples |
| Mil clientes | Tranquilo | Precisa de automação | Muito difícil |

```ramos
Que cliente é este?
Plano gratuito ou básico -> Tudo junto
Plano empresa -> Banco próprio
Banco, governo ou contrato especial -> Ambiente próprio
```

Os três podem conviver, com um **catálogo** que diz onde mora cada um.

## Ninguém vê o vizinho

```sql isolamento.sql
ALTER TABLE pedidos ENABLE ROW LEVEL SECURITY;
ALTER TABLE pedidos FORCE ROW LEVEL SECURITY;

CREATE POLICY do_cliente ON pedidos
  USING (cliente_id = current_setting('app.cliente_id')::uuid)
  WITH CHECK (cliente_id = current_setting('app.cliente_id')::uuid);
```

A aplicação define `app.cliente_id` no começo de cada transação, a partir do **token**. Se alguém esquecer o `WHERE`, o banco não devolve a linha do vizinho.

> [!nao] O cliente que se apresenta
>
> `GET /pedidos?clienteId=42`. Basta trocar por 43. O *tenant* vem do **token assinado**, e nunca da URL, do corpo ou de um cabeçalho que o usuário controla.

## Carimbos

Um **stamp** é uma cópia completa do sistema, para um grupo de clientes.

```fluxo
Front Door recebe acme.app.example
O catálogo responde: acme está no carimbo 2
O carimbo 2 tem aplicação, banco e cache próprios
```

Cresceu? Mais um carimbo, com o **mesmo Terraform**. Deu errado? Só um grupo sente. A versão nova vai a **um** carimbo primeiro.

## O vizinho barulhento

- **Limite por cliente** no [API Management](/conceitos/azure-api-management).
- No SQL Database, o **elastic pool** divide capacidade com teto por banco.
- Filas justas: uma sessão por cliente, para um não travar os demais.
- **Registre o `cliente_id`** em todo log e métrica. Sem isso, você não sabe quem é o barulhento nem quanto ele custa.
