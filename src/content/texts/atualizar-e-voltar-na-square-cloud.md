> [!definicao]
>
> **Commit**, aqui, não é o do Git: é o envio de arquivos novos para uma aplicação existente. **Snapshot** é uma cópia dos arquivos em um momento.

> [!analogia] A foto antes da reforma
>
> Antes de quebrar a parede, tire uma **foto**. Ela não impede o erro. Mas mostra como era, para o pedreiro refazer igual.

```animacao
foto-antes-da-reforma-square
```

## Atualizar

```bash
npm run build
squarecloud commit --restart --snapshot
squarecloud app logs -f
```

| Opção | Efeito |
| --- | --- |
| `--restart` | Liga com o código novo. Sem ela, o antigo segue rodando |
| `--snapshot` | Guarda a versão atual antes de trocar |

## Voltar

```bash
squarecloud app rollback
```

Ele usa o último snapshot que você tirou. Para escolher outro:

```bash
squarecloud app snapshot list 0123456789abcdef
squarecloud app rollback --version-id <versão>
```

## O arquivo que não morre

O commit **soma e substitui**, mas não apaga. Se a versão velha tinha `rotas/antiga.js`, ela continua no disco. Quase nunca atrapalha, com duas exceções: programas que carregam todos os arquivos de uma pasta, e arquivos com segredo.

Apague em **Files**, no painel.

## Quanto tempo fica fora?

O reinício derruba a aplicação por alguns segundos, mais o tempo de instalar pacotes novos. Para uma API pequena, combine um horário calmo.

## O que cada um guarda

| | Snapshot da aplicação | Snapshot do banco | Git |
| --- | --- | --- | --- |
| Código | Sim | Não | Sim, com história |
| Arquivos enviados por usuários | Sim | Não | Não |
| Dados do banco | Não | Sim | Não |

> [!sim] Baixe uma cópia por semana
>
> `squarecloud app snapshot create --download` guarda um zip no seu computador.

> [!nao] Confiar no snapshot como histórico
>
> A quantidade por dia tem limite, conforme o plano. O histórico do código é o Git.

> [!atencao] Mudou o `package.json`?
>
> Os pacotes são instalados ao ligar. Um reinício basta, sem apagar nada.
