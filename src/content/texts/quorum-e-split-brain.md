Dois servidores de banco, um principal e um reserva. O cabo entre eles falha, mas os dois continuam ligados.

O reserva pensa: "o principal morreu, assumo". O principal continua trabalhando. Agora há **dois principais** gravando dados diferentes.

> [!definicao]
>
> **Split-brain** é quando partes isoladas de um cluster agem como se cada uma fosse a única viva. O resultado são dados divergentes, difíceis ou impossíveis de juntar.

Um nó sozinho não consegue saber se o outro morreu ou se foi só a rede. A saída é exigir maioria.

```animacao
quorum-em-cluster
```

## Quórum — só a maioria decide

O **quórum** é mais da metade dos nós: `N/2 + 1`, arredondando a divisão para baixo.

| Nós | Quórum | Aguenta perder |
| --- | --- | --- |
| 2 | 2 | 0 |
| 3 | 2 | 1 |
| 4 | 3 | 1 |
| 5 | 3 | 2 |

Só um lado de uma divisão pode ter a maioria. O outro para de gravar por conta própria.

- **Use números ímpares:** quatro nós aguentam a mesma perda que três e custam mais.
- **Dois nós não bastam:** acrescente uma **testemunha**, um terceiro voto que não guarda dados.
- **Espalhe:** três nós em três zonas. Dois na mesma zona, e ela caindo, acabou a maioria.

O **etcd**, que guarda o estado do Kubernetes, funciona assim. É por isso que o plano de controle tem três ou cinco nós.

## Fencing — garantir que o antigo parou

Antes de promover outro nó, o cluster precisa ter certeza de que o antigo não grava mais. O **fencing** corta o acesso dele: desliga a máquina ou bloqueia o disco.

O nome popular é **STONITH**: *Shoot The Other Node In The Head*. É literal, e é o mais seguro.

## Quem faz isso por você

- **Patroni:** PostgreSQL com troca automática, apoiado no etcd ou no Consul.
- **Pacemaker e Corosync:** o conjunto clássico de cluster no Linux.
- **Banco gerenciado:** o provedor cuida da troca. É a melhor opção para a maioria dos times.

> [!nao] Escrever o seu próprio failover de banco
>
> "Se o ping falhar, promova a réplica" parece simples, e é exatamente a receita do split-brain.
