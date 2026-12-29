> [!definicao]
>
> Uma **revisão de acessos** é o momento de perguntar, de tempos em tempos, se cada pessoa e programa ainda **precisa** do que tem. Também se chama **recertificação**, e várias normas a pedem.

> [!analogia] Arrumar o guarda-roupa
>
> Se alguém pergunta “você quer guardar **estas quinhentas** peças?”, você diz “quero” e volta ao sofá. Mas, se separa **dez** e pergunta: “esta não sai do cabide **há um ano**, e esta **não serve mais**?”, fica fácil. E ninguém precisa decidir sobre o casaco que você usou ontem. Doar é bom, e dá para pedir de volta **por uma semana**.

```animacao
guarda-roupa-cy
```

## Por que a revisão comum não funciona

O gestor recebe uma planilha com três mil linhas, `GRP_APP_FIN_RW_02`, e um prazo de sexta. Marca “manter tudo” em quatro minutos. O auditor fica satisfeito. O risco continua igual.

| Problema | Troque por |
| --- | --- |
| Tudo de uma vez | Só o que tem motivo para ser visto |
| Nomes técnicos | “Pode **exportar** todos os cadastros” |
| Sem contexto | Último uso, e desde quando |
| “Manter” sem esforço | Manter exige escrever o porquê |

## Montar a fila certa

```py revisa.py (trecho)
def monta(acessos):
    fila = []
    por_pessoa = {}
    for quem, permissao, dias, peso in acessos:
        por_pessoa.setdefault(quem, set()).add(permissao)
        if dias > 90:
            fila.append((1 if peso == "alto" else 2, quem, permissao, f"sem uso há {dias} dias: remover"))
    for quem, tem in por_pessoa.items():
        for par in NAO_COMBINAM:
            if par <= tem:
                fila.append((0, quem, " + ".join(sorted(par)), "não combinam: separar"))
    return sorted(fila)
```

De seis acessos fictícios, três precisam de alguém pensando:

```text
0 rui.lima | pagamento.aprovar + pagamento.criar | não combinam: separar
1 leo.dias | notas.reabrir | sem uso há 95 dias: remover
1 rui.lima | cadastro.exportar | sem uso há 210 dias: remover
para decidir: 3 de 6 acessos
```

A primeira linha não é sobre uso. O Rui usa as duas permissões, e é esse o problema: quem **cria** um pagamento não deveria **aprovar** o próprio. O nome disso é **segregação de funções**.

## Pares que não combinam

| Criar | E também |
| --- | --- |
| Pagamento | Aprovar pagamento |
| Conta de usuário | Aprovar o próprio acesso |
| Código | Publicar sem outra pessoa |
| Backup | Apagar backup |
| Ação de administrador | Apagar o registro dela |

Em equipe pequena, às vezes não há com quem dividir. Então registre a exceção e ponha **outra pessoa para ler** o relatório uma vez por mês.

## Com que frequência

| Acesso | Rever a cada |
| --- | --- |
| Administração | 3 meses |
| Dados sensíveis | 6 meses |
| Conta de serviço | 6 meses, com o dono |
| O resto | 1 ano, ou na troca de cargo |

São exemplos. Se uma norma ou contrato diz outro prazo, vale o dele.

## Remover sem medo

**Uma remoção que dá para desfazer**

```fluxo
Avise a pessoa, com sete dias
Desative, sem apagar
Deixe o pedido de volta em um clique, por duas semanas
Ninguém pediu? Apague
Anote quantos voltaram
```

Se quase nada volta, a fila está boa. Se muito volta, os 90 dias estão curtos para algum trabalho que só acontece no fim do ano, como a matrícula.

## Medir

- [ ] Quantos acessos foram removidos, e não quantos foram “revisados”
- [ ] Tempo entre a decisão e a remoção **de verdade** no sistema
- [ ] Exceções abertas, e há quanto tempo
- [ ] Uma amostra foi conferida direto no sistema

O último item evita o clássico: a planilha diz “removido”, e o acesso continua lá.

> [!nao] Pedir à TI que decida
>
> A TI sabe que o acesso existe. Quem sabe se ele faz sentido é quem conhece o **trabalho**. A TI prepara a lista e executa. O dono do dado decide.

> [!atencao] Sem uso pode ser emergência
>
> A conta que só entra quando tudo para vai aparecer como “sem uso há 300 dias”. Marque as [contas de emergência](/conceitos/contas-privilegiadas-e-pam) antes de rodar a fila, ou você vai removê-las na véspera do incêndio.
