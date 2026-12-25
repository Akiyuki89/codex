> [!definicao]
>
> Um **backup** é uma cópia recuperável, íntegra, com versões e protegida. Se nunca foi restaurada, você não sabe se funciona.

Antes de escolher a ferramenta, responda a duas perguntas.

### RPO — quanto dado podemos perder?

*Recovery Point Objective*. Com RPO de 15 minutos, o backup precisa acontecer pelo menos a cada 15 minutos.

### RTO — quanto tempo podemos ficar fora?

*Recovery Time Objective*. Com RTO de 1 hora, uma restauração que leva 6 horas já falhou, mesmo que dê certo.

---

Quem responde é o **negócio**, porque cada minuto a menos custa mais caro.

## A regra 3-2-1

```animacao
backup-3-2-1
```

- **3 cópias:** a original e mais duas.
- **2 armazenamentos:** por exemplo, o disco do servidor e um serviço de objetos.
- **1 fora:** longe do lugar em que o sistema roda.

Na nuvem, "fora do local" significa outra **conta** e outra região. Uma cópia na mesma conta some junto se alguém invadir a conta.

## Tipos de backup

- **Completo:** copia tudo. É simples de restaurar, mas demora e ocupa espaço.
- **Incremental:** só o que mudou desde o último backup. É rápido, mas a restauração depende da sequência.
- **Diferencial:** só o que mudou desde o último **completo**. Fica no meio do caminho.

## O que não é backup

- **RAID:** protege contra a morte de um disco, e não contra um `DELETE`.
- **Réplica:** repete o erro em segundos.
- **Snapshot no mesmo lugar:** some junto com o volume ou a conta.
- **`rsync` simples:** espelha também a exclusão e não guarda versões.

> [!atencao] Banco de dados precisa de ferramenta própria
>
> Copiar os arquivos com o banco ligado pode gerar uma cópia que não abre. No PostgreSQL, use `pg_dump` ou `pg_basebackup` com os WALs, que permitem voltar a um instante exato.

## Proteja a cópia

- **Criptografia:** o backup tem todos os seus dados. Guarde a chave em outro lugar.
- **Imutabilidade:** cópias que ninguém apaga por um período, nem o administrador. É a defesa contra ransomware.
- **Retenção:** quantas guardar e por quanto tempo. Guardar para sempre custa caro e expõe dados.

## Teste a volta

1. Escolha um backup, como se fosse um incidente.
2. Restaure em um ambiente isolado.
3. Confira os dados e a aplicação.
4. Marque o tempo e compare com o RTO.
5. Anote o que faltou.

> [!nao] "O backup roda toda noite"
>
> Rodar não é funcionar. Muita gente descobre no dia do desastre que o arquivo tinha 0 bytes havia meses. Alerte pelo **último backup que deu certo**, e não só pelos erros.
