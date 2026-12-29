> [!definicao]
>
> **Mudar sem parar** é alterar o banco enquanto as pessoas usam o sistema. O segredo é nunca fazer uma mudança que **quebre o código que está rodando agora**. Uma mudança grande vira três ou quatro pequenas.

> [!analogia] Trocar a ponte
>
> A ponte velha precisa sair, e a cidade não pode parar. Ninguém derruba primeiro e constrói depois. Constroem a **nova ao lado**. Por uns dias, as duas funcionam. Os carros vão mudando de caminho. Quando faz uma semana que **ninguém** passa pela velha, aí sim ela é desmontada. Demorou mais? Demorou. Só que nenhum carro ficou parado.

```animacao
trocar-a-ponte-java
```

## Por que não dá para trocar de uma vez

Queremos renomear a coluna `nome` para `titulo`. Parece uma linha:

```sql
alter table produto rename column nome to titulo;
```

Só que você tem quatro cópias do programa. Elas são trocadas **uma por vez**. Por alguns minutos, há cópias velhas procurando `nome`, que não existe mais. Cada pedido que cair nelas dá erro.

## Em passos: expandir, migrar, contrair

**A mesma mudança, sem quebrar ninguém**

```fluxo
1 criar a coluna nova -> 2 gravar nas duas -> 3 copiar os antigos -> 4 ler da nova -> 5 parar de gravar na velha -> 6 apagar a velha
```

| Entrega | No banco | No código |
| --- | --- | --- |
| 1 | Cria `titulo`, podendo ficar vazia | Grava nas **duas**, lê da velha |
| 2 | Copia os dados antigos | Lê da **nova**, e continua gravando nas duas |
| 3 | Tira o `not null` da velha | Só usa a nova |
| 4 | Apaga `nome` | Nada muda |

Em qualquer ponto, a versão anterior do programa ainda funciona. Dá para **voltar atrás** sem susto.

## Copiar aos poucos

A tabela tem vinte mil linhas. Poderia ter vinte milhões. Um `update` só seguraria tudo por muito tempo. Em fatias, cada uma com a sua transação:

```java Copiar.java
import java.sql.*;

void main() throws Exception {
    try (var conexao = DriverManager.getConnection(
             "jdbc:postgresql://localhost:5432/cantina", "lia", System.getenv("BANCO_SENHA"));
         var fatia = conexao.prepareStatement("""
             update produto set titulo = nome
             where id in (select id from produto where titulo is null order by id limit 5000)""")) {

        int copiadas;
        while ((copiadas = fatia.executeUpdate()) > 0) {
            IO.println("copiei " + copiadas);
            Thread.sleep(50);   // deixa os outros trabalharem
        }
    }
}
```

Rodando com `java Copiar.java`:

```text saída
copiei 5000
copiei 5000
copiei 5000
copiei 5000
```

Se parar no meio, é só rodar de novo: ele procura as que ainda estão vazias.

## Comandos que travam

Muitas alterações são instantâneas. Outras precisam ler ou reescrever a tabela **inteira**, e ninguém entra enquanto isso. No PostgreSQL:

| Rápido | Demorado, com a tabela presa |
| --- | --- |
| Criar coluna, mesmo com valor padrão fixo | Mudar o tipo da coluna, em muitos casos |
| Apagar coluna | `set not null` direto |
| `create index concurrently` | `create index` comum: trava as gravações |
| Criar regra com `not valid` | Criar a mesma regra validando na hora |

Para o `not null` sem susto, crie a regra sem conferir as linhas antigas e confira depois, sem travar:

```sql
alter table produto add constraint titulo_ok check (titulo is not null) not valid;
alter table produto validate constraint titulo_ok;
```

## O perigo da fila

Até um comando rápido precisa de um instante **sozinho** com a tabela. Se há uma consulta longa em andamento, ele espera. E, enquanto espera, **todos os que chegam depois também esperam**, atrás dele. Em segundos, o sistema para.

Ponha um limite: se não conseguir logo, desista e tente mais tarde.

```sql
set lock_timeout = '3s';
```

Veja acontecer. Uma transação segura a tabela, e a migração desiste em vez de fazer fila:

```text saída
ERROR:  canceling statement due to lock timeout
```

- [ ] A mudança funciona com o código de **antes** e com o de **depois**
- [ ] Apagar é sempre a última entrega
- [ ] Há `lock_timeout` nas migrações
- [ ] Testei com uma cópia do tamanho real

> [!nao] Quem ainda usa a velha?
>
> Antes de apagar, procure no código, nos relatórios, nas planilhas ligadas ao banco e em outros sistemas. O último costuma ser uma rotina que roda uma vez por mês.

> [!atencao] Migração pesada ao abrir o programa
>
> Copiar milhões de linhas no Flyway, durante a partida, faz a plataforma achar que o programa travou e reiniciá-lo no meio. Mudanças de estrutura na migração, cópia de dados em uma tarefa separada.
