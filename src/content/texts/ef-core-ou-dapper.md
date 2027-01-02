> [!definicao]
>
> A pergunta aparece em toda equipe de .NET. A resposta curta: **EF Core para o dia a dia**, e **Dapper onde o SQL importa mais do que o objeto**. Não é um casamento: os dois usam a mesma conexão.

> [!analogia] O carro automático e o manual
>
> O **automático** deixa a cabeça livre para o trânsito, e serve à grande maioria das viagens. O **manual** dá controle na serra, e pede mais de quem dirige. Há garagem com os dois. Ninguém vende o automático porque uma vez por mês sobe a serra.

```animacao
automatico-e-manual-cs
```

## Lado a lado

| | EF Core | Dapper |
| --- | --- | --- |
| Quem escreve o SQL | Ele | Você |
| Gravar vários objetos ligados | Um `SaveChanges` | Um comando para cada |
| Criar e mudar tabelas | [Migrations](/conceitos/migrations-no-ef-core) | Outra ferramenta, como o DbUp |
| Renomear uma propriedade | O compilador acusa | Só ao rodar |
| Relatório com funções do banco | Às vezes luta com você | Escreve e pronto |
| Trocar de banco | Quase sem mexer | Revisar o SQL |
| Aprender | Mais conceitos | Quem sabe SQL usa em uma hora |

## Medindo

A mesma busca por um pedido, mil vezes, no laboratório, com o banco na mesma máquina:

```text saída
EF Core                0,38 ms por busca
EF Core, sem rastrear  0,38 ms por busca
Dapper                 0,27 ms por busca
```

O Dapper foi mais rápido. Agora olhe a **unidade**: frações de milissegundo. Em uma chamada de verdade, a rede e a própria consulta custam muito mais do que isso. Um índice que falta pesa milhares de vezes mais do que a escolha da biblioteca.

## Como decidir

```ramos
O que esta parte do sistema faz?
Grava pedidos, com peças e regras -> EF Core
Tela de listagem comum -> EF Core, com Select
Relatório com somas, janelas e várias tabelas -> Dapper, ou SqlQuery do próprio EF
Milhares de chamadas por segundo no mesmo endereço -> Meça. Talvez Dapper, talvez cache
Banco antigo, cheio de procedures -> Dapper
```

## Os dois juntos

O EF Core empresta a conexão dele, e até a transação:

```csharp trecho
public async Task<IReadOnlyList<LinhaDoRelatorio>> RelatorioAsync(int ano)
{
    var conexao = banco.Database.GetDbConnection();
    var linhas = await conexao.QueryAsync<LinhaDoRelatorio>(SqlDoRelatorio, new { ano });
    return linhas.AsList();
}
```

Um arranjo comum: **gravação** com EF Core, protegida pelas regras do domínio, e **leitura** com Dapper, direto para o formato da tela. Essa separação tem nome, [CQRS](/conceitos/cqrs-em-csharp), e não exige dois bancos.

> [!nao] Escolher pelo gráfico
>
> Comparações na internet mostram um "três vezes mais rápido que o outro" medindo só a biblioteca, sem rede e sem tabela grande. Meça a **sua** tela, com os **seus** dados.

> [!atencao] Comece com um
>
> Dois jeitos de acessar dados são duas coisas para a equipe aprender e testar. Comece com o EF Core, que cobre mais casos, e traga o Dapper quando uma consulta pedir.
