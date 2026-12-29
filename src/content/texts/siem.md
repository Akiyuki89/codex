> [!definicao]
>
> Um **SIEM** é o sistema que reúne registros de muitas origens, deixa todos no **mesmo formato**, procura **combinações** suspeitas e guarda tudo para investigação.

> [!analogia] O mural do detetive
>
> No filme, o **detetive** tem um mural. Uma foto do carro. Um recibo de posto. Um bilhete. Cada papel, sozinho, é **sem graça**. Aí ele estica um **barbante** entre os três: mesma placa, mesma hora, mesma rua. O caso aparece. O segredo não está nos papéis, e sim no **barbante**. E um mural com dez mil recibos aleatórios só esconde o que importa.

```animacao
mural-do-detetive-cy
```

## Cinco trabalhos

| Trabalho | Exemplo |
| --- | --- |
| **Receber** | Portal, VPN, e-mail, firewall |
| **Organizar** | `user=ana`, `conta: ana` e `Ana Souza` viram `conta = ana` |
| **Relacionar** | Mesma conta, em três sistemas, em uma hora |
| **Avisar** | Alerta com contexto, para a fila |
| **Guardar** | Busca meses depois |

## O barbante, em SQL

Para ver a ideia sem produto nenhum, criamos uma tabela com 16 eventos fictícios, de três origens e três contas. A regra procura contas com **dois ou mais** sinais em menos de uma hora:

```sql regra.sql
-- Três sinais fracos, da mesma conta, em menos de uma hora
WITH sinais AS (
  SELECT conta, hora, 'muitas recusas'  AS sinal FROM eventos
   WHERE tipo = 'login_recusado' GROUP BY conta HAVING count(*) >= 5
  UNION ALL
  SELECT conta, hora, 'país novo'       FROM eventos
   WHERE tipo = 'login_ok' AND pais NOT IN (SELECT pais FROM costume c WHERE c.conta = eventos.conta)
  UNION ALL
  SELECT conta, hora, 'regra de e-mail' FROM eventos WHERE tipo = 'encaminhamento_criado'
)
SELECT conta, count(DISTINCT sinal) AS sinais, group_concat(sinal, ' + ') AS historia,
       min(hora) AS de, max(hora) AS ate
  FROM sinais GROUP BY conta
HAVING count(DISTINCT sinal) >= 2 AND (julianday(max(hora)) - julianday(min(hora))) * 24 < 1;
```

O resultado teve uma linha só:

```text saída
conta  sinais  historia                                      de                   ate
ana    3       muitas recusas + país novo + regra de e-mail  2026-12-28 22:00:10  2026-12-28 22:31:40
```

O **Rui** errou a senha cinco vezes: um sinal. A **Lia** entrou de Portugal, onde costuma estar, e criou um encaminhamento: um sinal. Sozinhos, eles não acordam ninguém. A **Ana** teve os três.

## Como começar

**Pergunta antes da ferramenta**

```fluxo
Que cinco coisas eu quero saber na hora?
Que registro mostra cada uma?
Ligue só essas fontes
Escreva a regra e teste com um caso inventado
Acompanhe duas semanas e ajuste
Só então a próxima fonte
```

## Opções

| Tipo | Exemplos | Repare em |
| --- | --- | --- |
| Código aberto | [Wazuh](https://wazuh.com/), pilhas com OpenSearch | Alguém precisa cuidar |
| Na nuvem | [Microsoft Sentinel](/conceitos/microsoft-sentinel), Google SecOps | Preço por volume |
| Comercial | Splunk, Elastic Security | Licença e aprendizado |

Não instalamos um SIEM completo para este artigo: a regra acima mostra o princípio, e o [laboratório de defesa](/conceitos/laboratorio-de-defesa) traz uma montagem pequena.

- [ ] Cada fonte ligada responde a uma pergunta escrita
- [ ] Cada regra tem dono e última revisão
- [ ] Sei quanto custa por mês e o que cresce
- [ ] Horários todos com fuso

> [!nao] Ligar tudo no primeiro mês
>
> A conta explode, as buscas ficam lentas e os alertas de fábrica disparam sem parar. Em três meses, ninguém olha mais. Cresça uma fonte de cada vez.

> [!atencao] O nome do campo é metade do trabalho
>
> Se um sistema grava `src_ip`, outro `client` e outro `origem`, a regra não junta nada. Combine um vocabulário no começo. Mudar depois é penoso.
