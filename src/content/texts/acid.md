> [!definicao]
>
> **ACID** são as iniciais das **quatro promessas** que um banco relacional faz sobre cada transação: **atomicidade, consistência, isolamento e durabilidade**.

> [!analogia] O cartório
>
> Uma escritura ou é assinada por **todos** ou não existe (A). Só é aceita se cumprir a **lei** (C). Enquanto a sala está fechada, quem está fora **não vê** o rascunho (I). Assinada e guardada no cofre, ela vale **mesmo se o prédio pegar fogo** (D).

```animacao
cartorio
```

## As quatro, uma por uma

### Atomicidade

“Átomo” quer dizer que não se divide. As duas gravações da transferência são **uma coisa só**. Se cair a energia no meio, ao ligar de novo o banco desfaz a metade.

### Consistência

Uma transação leva o banco de um estado **que obedece às regras** a outro que também obedece. As regras são as suas: `CHECK`, `UNIQUE`, chave estrangeira. O banco cobra o que você escreveu, não o que você pensou.

### Isolamento

Dez pessoas gravando ao mesmo tempo, e cada uma trabalha como se estivesse **sozinha**. Quanto isolar é ajustável: veja [isolamento](/conceitos/isolamento-de-transacoes).

### Durabilidade

O `COMMIT` só responde “feito” depois que a mudança está **gravada no disco**. Primeiro o banco escreve num diário, o [WAL](/conceitos/wal), e depois arruma as tabelas com calma.

## Quem cuida de qual

| Letra | Quem garante |
| --- | --- |
| **A** | O banco, se você abriu a transação |
| **C** | Você escreve as regras, o banco cobra |
| **I** | O banco, no nível que você escolher |
| **D** | O banco e o disco, e o [backup](/conceitos/pitr) para o disco que queima |

## Banco NoSQL não tem ACID?

Muitos têm, com alcance diferente. O [MongoDB](/tecnologias/mongodb) garante num documento e também aceita transações com vários. A pergunta certa não é “tem ACID?”, e sim “**até onde** a garantia vai?”.

> [!atencao] ACID não protege da lógica errada
>
> Se o seu programa manda somar em vez de subtrair, o banco executa com atomicidade, consistência, isolamento e durabilidade **perfeitos**. O erro fica muito bem guardado.
