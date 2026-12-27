> [!definicao]
>
> **Separar leitura e escrita** é mandar as gravações para o servidor **principal** e parte das consultas para as [réplicas](/conceitos/replicacao-fisica), que são cópias.

> [!analogia] O professor e os monitores
>
> Só o **professor** muda a matéria na lousa. Os **monitores** respondem dúvidas com a cópia que fizeram. A turma cresceu? Mais monitores. Mas, se o professor corrigiu uma conta há um segundo, o monitor ainda mostra a antiga.

```animacao
professor-e-monitores
```

## O defeito clássico

**Salvei e sumiu**

```fluxo
A pessoa troca o nome e salva no principal
A página recarrega e lê da réplica
A réplica ainda não recebeu a mudança
Aparece o nome antigo, e a pessoa salva de novo
```

## As saídas

| Saída | Como | Quando |
| --- | --- | --- |
| Ler do principal o que é da própria pessoa | A tela de edição nunca usa réplica | Quase sempre a melhor |
| Grudar no principal por alguns segundos | Depois de gravar, um aviso na sessão | Fácil de encaixar |
| Esperar a réplica alcançar | Com o endereço do diário | Quando precisa ser exato |

A terceira ficou direta no PostgreSQL 19. Depois de gravar, guarde o ponto do [diário](/conceitos/wal):

```sql
SELECT pg_current_wal_insert_lsn();   -- no principal: 0/3A0F2B8
```

Na réplica, antes de ler, espere chegar até lá:

```sql
WAIT FOR LSN '0/3A0F2B8' WITH (timeout '500ms');
```

Se não chegar a tempo, leia do principal.

## No código

```ts bancos.ts
import { Pool } from "pg";

export const principal = new Pool({ connectionString: process.env.DATABASE_URL });
export const replica = new Pool({ connectionString: process.env.DATABASE_REPLICA_URL });

// escolha explícita: quem escreve o código decide se aceita dado atrasado
export const relatorioDeVendas = () => replica.query("SELECT * FROM vendas_do_mes");
export const meuPerfil = (id: number) =>
  principal.query("SELECT nome, email FROM clientes WHERE id = $1", [id]);
```

> [!nao] Desviar todo SELECT automaticamente
>
> Um `SELECT` pode chamar uma função que grava, pode estar no meio de uma transação, ou pode ser a conferência antes de cobrar o cartão. A decisão é de quem conhece a regra.

## Precisa mesmo?

Réplica multiplica a **leitura**, não a gravação: todas repetem todas as gravações. Antes dela, tente:

- [ ] O [placar](/conceitos/pg-stat-statements) mostra consultas que um índice resolve?
- [ ] Um cache serviria?
- [ ] O servidor é pequeno, e dobrar de tamanho custa menos que o trabalho?

> [!atencao] Plano para a réplica fora do ar
>
> Se ela cair, as leituras vão para o principal? Ele aguenta? Descubra num teste, e não na Black Friday.
