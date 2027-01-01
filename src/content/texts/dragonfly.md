> [!definicao]
>
> **Dragonfly** é um servidor **escrito do zero** que entende os comandos do Redis e do Memcached. Ele **divide os dados entre os núcleos** do processador, e cada núcleo cuida da sua fatia. Não o executamos aqui: tudo vem da **documentação oficial**, lida em janeiro de 2027, na versão 2.2.

> [!analogia] Um quadro para cada atendente
>
> Em vez de quatro pessoas disputando **um giz**, Beto corta o quadro em **quatro partes**. Cada atendente é dona de **uma parte**: só ela escreve ali, e não precisa esperar ninguém. Um pedido que mexe em **duas partes** exige que as duas donas **combinem**, e aí demora um pouco mais.

```animacao
quadro-cortado-redis
```

## Ligar

A imagem oficial e um exemplo, como estão na documentação:

```bash
docker run -d -p 127.0.0.1:6392:6379 --ulimit memlock=-1 \
  docker.dragonflydb.io/dragonflydb/dragonfly --cache_mode=true --maxmemory=2gb
redis-cli -p 6392 SET mesa:4 calabresa
```

Repare: você usa o **mesmo** `redis-cli` e as mesmas bibliotecas. As opções é que mudam de nome, com dois traços e sublinhado.

## O que é diferente por dentro

| Assunto | Redis | Dragonfly |
| --- | --- | --- |
| Comandos | Uma thread executa | Uma por núcleo, cada uma com a sua fatia |
| Crescer | Mais servidores, em cluster | Máquina maior primeiro |
| Foto em disco | Cópia do processo (`fork`), que pode gastar mais memória | Sem `fork`, com pouca memória extra |
| Cache cheio | Você escolhe a política de expulsão | `--cache_mode=true`, com regra própria |
| Números para gráficos | Programa à parte (exportador) | Endereço `/metrics` na mesma porta |
| Outras línguas | Só a do Redis | Também a do Memcached |

O projeto anuncia até **25 vezes** mais pedidos por segundo que o Redis. É número do fabricante, em máquina grande e com **um** processo do Redis na comparação. Um cluster do Redis na mesma máquina usaria os outros núcleos também. Meça com a sua carga.

## O que falta

Da tabela de compatibilidade da documentação:

| Parte | Situação |
| --- | --- |
| Textos, listas, conjuntos, hashes, streams | Quase tudo |
| `MULTI`, `WATCH`, `EVAL` | Sim; scripts precisam declarar as chaves |
| ACL e JSON | Quase completos |
| Busca e Bloom | Em parte |
| `FUNCTION` e `FCALL` | Não |
| Séries temporais e t-digest | Não |
| Comandos de cluster | Poucos, quase só de leitura |
| `SCRIPT KILL` e `SCRIPT DEBUG` | Não |

Um script que monta nomes de chave no meio do texto é pior aqui do que no Redis: o Dragonfly precisa saber **antes** quais fatias vai tocar.

## A licença

Desde a versão 2.1, de novembro de 2026, ela se chama **DSAL**, a Licença de Código Disponível do Dragonfly. Você pode ler e alterar o código. Há dois limites:

- **Até 100 vCPUs em produção**, somando tudo. Acima disso, é preciso um acordo. Fora de produção não há limite.
- **Não pode ser vendido** como banco ou cache avulso para outros.

vCPU é um núcleo virtual, o que as nuvens cobram. Cem é bastante para a maioria. Mesmo assim, leia o [texto oficial](https://github.com/dragonflydb/dragonfly) e, se a empresa tiver jurídico, mostre a ele. As versões antigas seguiam outra licença, a BSL.

## Quando faz sentido

```ramos
Por que trocar?
Um Redis só, com um núcleo no limite, e a máquina tem dezesseis -> teste o Dragonfly
A memória dobra durante a gravação em disco -> teste o Dragonfly
Preciso de licença livre -> Valkey
Uso funções, séries temporais ou cluster -> fique no Redis ou no Valkey
Meu Redis usa 5% do processador -> não troque
```

## Ensaiar a troca

**Um teste honesto**

```fluxo
Listar os comandos | INFO commandstats no servidor atual
Comparar com a tabela | Procure cada um na documentação
Rodar os seus testes | Com o endereço trocado, e nada mais
Medir | Os mesmos dados e a mesma quantidade de clientes
Testar a queda | Réplica, volta do disco e tempo até atender
```

Ele aceita ser **réplica** de um Redis, com `REPLICAOF`, e assim recebe os dados com o sistema no ar. O caminho de volta não é garantido: planeje-o antes.

> [!atencao] Trocar o servidor para consertar o código
>
> Um `KEYS *` a cada página, ou mil pedidos sem pipeline, continuam ruins em qualquer servidor. Conserte o uso primeiro. Muitas vezes, a vontade de trocar passa.
