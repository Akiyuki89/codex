> [!definicao]
>
> **Alta disponibilidade** é continuar atendendo quando uma parte falha. O ponto de partida é encontrar cada **ponto único de falha**: a peça que, sozinha, derruba tudo.

Os discos morrem, os servidores reiniciam e as zonas da nuvem caem. A pergunta não é "se", e sim "o que acontece quando".

## O que os noves significam

| Disponibilidade | Fora do ar por ano | Por mês |
| --- | --- | --- |
| 99% | 3 dias e 15 horas | 7 horas |
| 99,9% | 8 horas e 46 minutos | 43 minutos |
| 99,99% | 53 minutos | 4 minutos |
| 99,999% | 5 minutos | 26 segundos |

Cada nove custa bem mais que o anterior. Em 99,99%, não dá tempo de uma pessoa acordar e resolver: a troca precisa ser **automática**.

## As partes em sequência pioram a conta

Se a requisição passa por três serviços com 99,9%, o resultado é 0,999 × 0,999 × 0,999 ≈ **99,7%**. Em paralelo é o contrário: duas cópias independentes de 99% dão 99,99%, se uma sozinha aguenta a carga.

A palavra importante é **independentes**. Duas cópias no mesmo servidor falham juntas.

## Dois modelos

### Ativo-passivo

Um atende e o outro espera. É mais simples, e serve bem a bancos de dados. O reserva fica parado, e a troca leva alguns segundos.

### Ativo-ativo

Todos atendem. Aproveita melhor as máquinas, mas exige que a aplicação não guarde estado local.

---

## Para a aplicação aguentar

- **Sem estado local:** sessão e arquivos ficam fora da máquina, no Redis ou em um armazenamento de objetos.
- **Healthcheck:** quem distribui o tráfego precisa saber quem está bem.
- **Folga:** com três servidores, cada um deve ficar abaixo de 66%. Se um cair, os outros dois absorvem.
- **Encerramento limpo:** trate o SIGTERM, para um deploy não virar erro.

> [!nao] Redundância que nunca foi testada
>
> O reserva parado há um ano pode ter disco cheio ou versão antiga. Provoque a troca de propósito, em horário combinado.

> [!atencao] Mais peças, mais falhas possíveis
>
> Um cluster mal cuidado cai mais que um servidor simples com bom backup. Veja se o negócio precisa mesmo daquele nove.
