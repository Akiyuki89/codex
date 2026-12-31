> [!definicao]
>
> **Ensaiar** é restaurar a cópia de verdade, em um servidor à parte, e **conferir** se o que voltou serve.

> [!analogia] Treino de incêndio
>
> A escola tem extintor e saída. Mesmo assim, uma vez por semestre, **toca o sino**. É aí que se descobre que a porta está trancada, e a chave, com alguém de férias. Melhor descobrir **sem fogo**.

```animacao
treino-de-incendio-mongodb
```

## O ensaio que roda sozinho

```bash ensaio.sh
#!/bin/bash
set -euo pipefail
ARQUIVO=$1; MINIMO=$2
trap 'docker rm -f restauro > /dev/null 2>&1' EXIT

docker run -d --name restauro mongo:8 > /dev/null
until docker exec restauro mongosh --quiet --eval 1 > /dev/null 2>&1; do sleep 0.5; done
docker exec -i restauro mongorestore --quiet --gzip --archive < "$ARQUIVO"

docker exec -e MINIMO="$MINIMO" restauro mongosh loja --quiet --eval '
  const total = db.pedidos.countDocuments();
  const ultimo = db.pedidos.find().sort({ em: -1 }).limit(1).toArray()[0];
  const horas = ultimo ? (Date.now() - ultimo.em) / 36e5 : Infinity;
  const falhas = [];
  if (total < Number(process.env.MINIMO)) falhas.push(`só ${total} pedidos`);
  if (horas > 26) falhas.push(`o mais novo tem ${Math.round(horas)} horas`);
  if (!db.pedidos.getIndexes().some((i) => i.name === "cliente_1")) falhas.push("falta o índice de cliente");
  if (falhas.length) { print("FALHOU:", falhas.join("; ")); quit(1); }
  print("ok:", total, "pedidos");
'
```

Com o backup de hoje, e com um que parou de ser feito há nove dias:

```bash
bash ensaio.sh hoje.gz 2500
bash ensaio.sh esquecido.gz 2500 || echo "avise o time"
```

```text saída
ok: 3000 pedidos
FALHOU: o mais novo tem 216 horas; falta o índice de cliente
avise o time
```

O segundo arquivo existia, tinha tamanho normal e abria. Só o **ensaio** viu que não prestava.

## Dois números para combinar

| Sigla | Pergunta | Exemplo |
| --- | --- | --- |
| **RPO** | Quanto podemos **perder**? | Backup diário: até 24 horas de pedidos |
| **RTO** | Em quanto tempo **voltamos**? | O ensaio levou 40 min. Some achar gente e decidir: 2 horas |

Quem decide se isso é aceitável é o **negócio**, e não o programador. Leve os números. "Perder um dia de vendas" costuma liberar o orçamento.

```ramos
Voltar está demorando demais
A cópia é enorme e o mongorestore, lento -> Snapshot de disco
Índices levam horas para refazer -> Snapshot traz prontos
Ninguém acha a senha do backup -> Escreva onde está, e ensaie com outra pessoa
```

> [!nao] Conferir só o tamanho
>
> 0 byte assusta qualquer um. Mas um backup do banco **errado**, ou de um servidor de testes, tem um tamanho ótimo. Confira a **data do dado mais novo**.

> [!atencao] Uma folha, em papel
>
> Onde está a cópia, qual o comando, quem pode aprovar. Impressa. No dia do desastre, o wiki com o passo a passo pode estar no servidor que caiu.
