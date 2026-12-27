> [!definicao]
>
> O **tamanho do pool** é quantas conexões ficam disponíveis. O tamanho certo depende de quantos **processadores** o **banco** tem, e não de quantos usuários o site tem.

> [!analogia] A cozinha com quatro bocas
>
> O fogão tem **quatro bocas**. Contratar quarenta cozinheiros não faz sair mais comida: eles se esbarram, esperam a boca, trocam de panela. Com seis, enquanto quatro cozinham, dois cortam os legumes. Sai mais prato com **menos** gente.

```animacao
fogao-de-quatro-bocas
```

## O ponto de partida

```text
conexões ativas ≈ núcleos do banco × 2 + 1
```

Um banco com 8 núcleos: umas **17**, no total, para **todos** os programas juntos. O “vezes 2” é porque, enquanto uma espera o disco, outra usa o processador.

É só um começo. Ajuste medindo.

## De onde vem a conta

Uma consulta de 5 ms ocupa a conexão por 5 ms. Uma conexão atende então 200 por segundo. **Dez** atendem **2.000** por segundo. A maioria dos sistemas não chega perto disso.

## Fila é bom

Parece errado, mas esperar 3 ms por uma conexão livre é melhor do que todos entrarem e **todos** ficarem lentos.

| Sintoma | Diagnóstico |
| --- | --- |
| Espera no pool alta, banco folgado | Pool pequeno: aumente |
| Espera no pool alta, banco no limite | Consultas pesadas: aumentar **piora** |
| Espera baixa | Está bom. Não mexa |

## Dividir entre os programas

Reserve por importância. Exemplo com 20 conexões:

- site: 12;
- tarefas ao fundo: 5;
- relatórios: 2;
- folga para você entrar e socorrer: o PostgreSQL já guarda 3 para superusuários.

Um pool **separado** para relatórios impede que um relatório pesado deixe o site sem conexão.

## E aumentar o max_connections?

> [!nao] Resolver com max_connections = 2000
>
> Cada conexão ocupa memória, mesmo parada. E 2.000 consultas ao mesmo tempo, com 8 núcleos, é a cozinha com quarenta cozinheiros. Use o [PgBouncer](/conceitos/pgbouncer).

> [!atencao] O impasse do pool pequeno
>
> Um pedido pega uma conexão, abre a transação e, **dentro dela**, pede **outra** ao pool. Se todos fizerem isso ao mesmo tempo, ninguém consegue a segunda, e tudo trava. Use a **mesma** conexão até o fim da transação.
