> [!definicao]
>
> **Splunk** e **Elastic Security** são plataformas que guardam grandes volumes de registros e respondem perguntas sobre eles. Cada uma tem a sua linguagem: **SPL** no Splunk; **ES|QL** e **KQL** no Elastic.

> [!analogia] A biblioteca com fichário
>
> São quarenta mil livros. Ninguém anda pelas estantes. Vai-se ao fichário e pede-se: “de culinária, depois de 2010, agrupados por autor, só quem tem mais de três”. Mude de biblioteca, e muda o formulário. O pedido é o mesmo.

```animacao
fichario-da-biblioteca
```

## Uma pergunta em três línguas

*Que endereços erraram a senha em cinco contas diferentes ou mais?* É o retrato do [*password spraying*](/conceitos/detectar-forca-bruta-e-password-spraying).

**Splunk (SPL):**

```text
index=windows EventCode=4625
| stats dc(user) AS contas count AS tentativas BY src_ip
| where contas >= 5
| sort - contas
```

**Elastic (ES|QL):**

```text
FROM logs-windows-*
| WHERE event.code == "4625"
| STATS contas = COUNT_DISTINCT(user.name), tentativas = COUNT(*) BY source.ip
| WHERE contas >= 5
| SORT contas DESC
```

**SQL**, que qualquer computador roda:

```sql pergunta.sql
SELECT origem, COUNT(DISTINCT usuario) AS contas, COUNT(*) AS tentativas
FROM eventos
WHERE codigo = 4625
GROUP BY origem
HAVING contas >= 5
ORDER BY contas DESC;
```

Leia as três em paralelo. **Filtrar, agrupar, contar, limitar, ordenar.** A barra `|` passa o resultado de uma etapa à próxima, como no terminal.

## Rodar de verdade

```bash
sqlite3 -header -column ev.db < pergunta.sql
```

```text saída
origem        contas  tentativas
------------  ------  ----------
203.0.113.77  10      10        
```

Uma origem errou uma vez em cada uma de dez contas. Lia e Beto, que erraram a própria senha, não aparecem. A pergunta seguinte é a que decide: **ela acertou alguma?**

```sql acertou.sql
SELECT hora, usuario, origem FROM eventos
WHERE codigo = 4624 AND origem IN
  (SELECT origem FROM eventos WHERE codigo = 4625 GROUP BY origem HAVING COUNT(DISTINCT usuario) >= 5);
```

O resultado:

```text saída
hora   usuario  origem      
-----  -------  ------------
02:41  jorge    203.0.113.77
```

Do alarme passamos ao incidente: a conta de Jorge foi aberta às 2h41. Nenhuma ferramenta pensou nisso. Alguém fez a segunda pergunta.

## Diferenças que pesam

| | Splunk | Elastic |
| --- | --- | --- |
| Cobrança | por volume ou por capacidade; caro | edição gratuita ampla; planos pagos |
| Campos | descobre na hora da leitura | organiza na chegada (ECS) |
| Regras prontas | muitas, em pacotes | muitas, abertas no GitHub |
| Onde aparece | bancos, grandes empresas | empresas médias, times que já usam Elastic |

“Na hora da leitura” quer dizer: guarda o texto cru e recorta depois. É flexível e gasta mais na consulta. “Na chegada” exige arrumar antes, e responde mais rápido.

O **Microsoft Sentinel** é o terceiro nome frequente, com a linguagem KQL. O OpenSearch, livre, nasceu do Elastic e é a base do [Wazuh](/conceitos/wazuh).

## Qual estudar?

O que as vagas da **sua cidade** pedem. Se não souber, comece pela que tiver o treino gratuito de que você gostar mais. A segunda leva duas semanas, porque só troca o formulário.

- [ ] Splunk: cursos introdutórios gratuitos e a licença de estudo, com limite diário.
- [ ] Elastic: a edição gratuita roda em um computador com bastante memória.
- [ ] Os dois: conjuntos de dados públicos, como o **Boss of the SOC**.

## Erros caros

- **Mandar tudo.** A conta chega, e ninguém lê. Escolha [o que vale a pena](/conceitos/quais-logs-valem-a-pena).
- **Consulta sem intervalo de tempo.** Varre meses e trava os outros.
- **Alerta sem dono.** Todo alerta precisa de alguém e de um próximo passo.
- **Painel bonito que ninguém usa.** Se não muda uma decisão, apague.

> [!nao] SQL no lugar
>
> As consultas em SPL e ES|QL seguem a documentação e não rodaram. As em SQL rodaram no SQLite, com eventos inventados.

> [!atencao] Escreva a pergunta em português primeiro
>
> “Quantas contas diferentes, por origem, na última hora?” Se a frase estiver boa, a consulta sai sozinha. Se a frase estiver confusa, a consulta também estará.

## Fontes

- [Splunk: treinamento gratuito](https://www.splunk.com/en_us/training/free-courses/overview.html)
- [Elastic: ES|QL](https://www.elastic.co/docs/reference/query-languages/esql)
