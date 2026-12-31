> [!definicao]
>
> O **Time Travel** devolve um banco D1 a **qualquer minuto** do passado recente. Você não precisa ligar nada nem agendar cópia: o banco anota cada mudança. Em dezembro de 2026, ele alcança **7 dias** no plano grátis e **30 dias** no pago.

> [!analogia] A gravação do jogo
>
> O juiz tem dúvida e pede para voltar a fita até **antes da falta**. A fita inteira volta: os dois times, a bola e o placar. Não dá para voltar só o atacante. Se o jogo continuou depois da falta, o que aconteceu ali **também some** da tela.

```animacao
gravacao-do-jogo-cloudflare
```

## O acidente

Alguém quis apagar **um** cliente e esqueceu o `WHERE`. No D1 do computador:

```text DELETE FROM clientes, sem o WHERE
{"clientes":3}
{"clientes":0}
```

Nenhuma pergunta, nenhum aviso. No banco da Cloudflare, é aqui que entra o Time Travel. Os comandos a seguir são os da documentação, e não rodam no banco local.

## Voltar

**O roteiro, com calma**

```fluxo
Pare o que grava: ponha o site em manutenção
Descubra a hora do acidente, pelos registros
Veja o marcador daquele minuto, com time-travel info
Restaure para um minuto antes
Confira os dados
Guarde o marcador de antes da volta, que o comando mostra
```

```bash
npx wrangler d1 time-travel info loja --timestamp="2026-12-30T17:31:00-03:00"
npx wrangler d1 time-travel restore loja --timestamp="2026-12-30T17:31:00-03:00"
```

Repare no `-03:00`: é a hora de Brasília. **Sem o fuso**, o horário pode ser lido como UTC, e você volta para três horas longe do certo.

## O marcador

Cada estado do banco tem um **marcador** (*bookmark*), uma sequência de letras e números. A documentação mostra um assim:

```text exemplo da documentação
00000085-0000024c-00004c6d-8e61117bf38d7adb71b934ebbf891683
```

| Posso | Como |
| --- | --- |
| Saber o de agora | `time-travel info loja` |
| Saber o de uma hora | `time-travel info loja --timestamp=...` |
| Voltar para um | `time-travel restore loja --bookmark=...` |
| Desfazer a volta | `restore` com o marcador que o comando anterior mostrou |

Antes de uma [migração](/conceitos/migracoes-no-d1) arriscada, anote o de agora. É mais certo do que lembrar a hora.

## O que ele não faz

| Situação | O Time Travel resolve? | Alternativa |
| --- | --- | --- |
| Voltar **uma tabela** só | Não: volta o banco inteiro | Exporte a tabela antes de voltar e junte depois |
| Manter o que foi gravado depois do acidente | Não | Exporte essas linhas primeiro |
| Recuperar um banco **apagado** | Não conte com isso | Cópia fora do D1 |
| Guardar por um ano | Não | Exportação para o R2 |

## A cópia de fora

O `export` escreve o banco num arquivo SQL. Ele funciona no computador também:

```text npx wrangler d1 export loja --output=copia.sql
CREATE TABLE clientes (id INTEGER PRIMARY KEY, nome TEXT NOT NULL);
INSERT INTO "clientes" ("id","nome") VALUES(1,'Ana');
INSERT INTO "clientes" ("id","nome") VALUES(2,'Bia');
INSERT INTO "clientes" ("id","nome") VALUES(3,'Caio');
```

Para fazer isso toda noite, a documentação ensina a usar um [Workflow](/conceitos/cloudflare-workflows) que manda o arquivo ao [R2](/conceitos/r2-da-cloudflare).

```ramos
Qual proteção para qual medo?
Tenha as duas
Apaguei dados há uma hora -> Time Travel
A migração estragou a tabela -> Time Travel
Preciso dos dados de seis meses atrás -> exportação guardada
Perdi o acesso à conta -> exportação guardada fora dela
```

> [!nao] Restaurar derruba quem está usando
>
> Durante a volta, as consultas em andamento são canceladas, e o que foi gravado depois do ponto escolhido some do banco. Avise as pessoas e coloque o site em manutenção antes, e não durante.

> [!atencao] Treine antes do susto
>
> Crie um banco de testes, apague uma tabela de propósito e volte. São cinco minutos, e você descobre a hora certa, o fuso e as permissões **sem ninguém ligando para perguntar** quando o site volta.
