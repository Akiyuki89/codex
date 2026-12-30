> [!definicao]
>
> **Ameaça interna** é o risco que vem de quem **tem acesso legítimo**: funcionários, ex-funcionários, terceirizados. Pode ser **descuido**, uma conta **roubada** ou **intenção**. Os três deixam rastros parecidos, e merecem tratamentos muito diferentes.

> [!analogia] O pote de moedas da cantina
>
> Faltou dinheiro no pote. Seis pessoas têm a chave. Alguém já olhou torto para o novato. A dona não acusa. Confere o **caderno** e descobre que, às quintas, o pote é contado por duas pessoas que somam diferente. Não havia ladrão. E, se houvesse, o caderno também mostraria, sem estragar o ano de ninguém.

```animacao
pote-de-moedas
```

## Três histórias, o mesmo alerta

“Alguém baixou 4 mil fichas em uma tarde.”

| Hipótese | Pista |
| --- | --- |
| **Descuido** | foi pedido por e-mail; está fazendo o relatório anual |
| **Conta roubada** | endereço estranho, horário impossível, a pessoa estava de férias |
| **Intenção** | pediu demissão, baixou o que não usa, mandou para conta pessoal |

Comece supondo as duas primeiras. São mais comuns, e o erro ao contrário **destrói** alguém.

## Antes de olhar qualquer coisa

:::perigo
Não investigue uma pessoa por conta própria, por mais certeza que tenha. Chame **jurídico** e **recursos humanos** primeiro. Uma investigação mal feita pode gerar processo contra a empresa e invalidar as provas.
:::

No Brasil, a empresa pode, em geral, monitorar os **sistemas dela**, desde que as pessoas tenham sido **avisadas**, por uma política clara, e que haja motivo e proporção. Mensagens em conta **pessoal** e aparelhos pessoais são outra conversa. A [LGPD](/conceitos/lgpd) vale para os dados dos funcionários também. Quem decide o limite é o advogado, caso a caso.

- [ ] Existe política de uso, assinada?
- [ ] Quem autorizou esta investigação, por escrito?
- [ ] O que **exatamente** se vai olhar, e de que período?
- [ ] Quem pode saber? O menor grupo possível
- [ ] Alguém do grupo é amigo ou chefe direto? Troque

## Comparar com a função

O número sozinho engana. Quatro mil fichas é muito? Depende de quem trabalha com quê. Compare cada pessoa com **os colegas de mesma função** e com **ela mesma** antes:

```py fora_do_padrao.py
import csv
from collections import defaultdict
from statistics import median

semanas = defaultdict(dict)
funcao = {}
for linha in csv.DictReader(open("consultas.csv")):
    semanas[linha["usuario"]][int(linha["semana"])] = int(linha["fichas"])
    funcao[linha["usuario"]] = linha["funcao"]

ATUAL = 8
print("usuário  função      agora  costume dela  colegas agora")
for pessoa, dados in semanas.items():
    costume = median(v for s, v in dados.items() if s < ATUAL)
    colegas = median(d[ATUAL] for p, d in semanas.items() if funcao[p] == funcao[pessoa] and p != pessoa)
    marca = "  <- olhar" if dados[ATUAL] > 5 * costume and dados[ATUAL] > 5 * colegas else ""
    print(f"{pessoa}      {funcao[pessoa]:<11}{dados[ATUAL]:>5}  {costume:>12.0f}  {colegas:>13.0f}{marca}")
```

Os nomes ficam trocados por números. Quem analisa não precisa saber quem é, até haver motivo:

```text saída
usuário  função      agora  costume dela  colegas agora
u01      secretaria   104           120            123
u02      secretaria  1410           144            105  <- olhar
u03      secretaria   105           120            123
u04      secretaria   123           134            105
u05      professor     13            14             13
u06      professor    388            19             13  <- olhar
u07      professor      8            10             13
u08      professor     13            18             13
```

Dois casos pedem uma **pergunta**, e não uma acusação. No nosso exemplo:

- `u02` recebeu a tarefa de conferir **todas** as rematrículas. Havia um chamado. Fim.
- `u06` é professor, consultou turmas que **não são dele** e não há pedido nenhum. Segue para o jurídico, com os registros.

## Se for verdade

1. **Preserve** os registros, com hash, antes de qualquer conversa.
2. Combine a **hora**: a conta é bloqueada **durante** a reunião, e não antes nem depois.
3. Quem conversa é RH, com testemunha. A tecnologia não participa.
4. Revise tudo a que a pessoa tinha acesso, inclusive senhas **compartilhadas**.
5. Dados pessoais saíram? Entra o prazo da [ANPD](/conceitos/comunicar-a-anpd).

## O que evita

- **[Menor privilégio](/conceitos/menor-privilegio).** Por que um professor conseguia abrir a ficha de outra turma? Essa é a falha de verdade.
- **Duas pessoas** para o que é grave: apagar backup, pagar, exportar tudo.
- **Desligamento no mesmo dia**, com lista:

```text saida.md
SAÍDA DE FUNCIONÁRIO                        prazo: até o fim da última reunião
[ ] Conta principal bloqueada, sessões encerradas
[ ] Contas fora do login único: rede social, banco, domínio do site
[ ] Senhas compartilhadas que a pessoa sabia: trocadas
[ ] Chaves e tokens criados por ela: revistos
[ ] Notebook, celular, crachá e chaves: devolvidos
[ ] E-mail redirecionado para o gestor, por 60 dias
[ ] Agradecemos pelo tempo de trabalho
```

A última linha não é enfeite. Gente que sai **bem** raramente volta como problema.

## Sinais, com cuidado

Acesso fora do costume, tentativa de abrir o que não é seu, cópia grande para fora. São sinais de **comportamento dos sistemas**. Fuja de listas que mandam desconfiar de quem está triste, endividado ou “diferente”. Elas erram muito e envenenam o ambiente.

> [!nao] Vigiar todo mundo, sempre
>
> Gravar telas e teclados afasta gente boa, cria um monte de dado sensível para proteger e quase nunca acha o culpado. Proteja o **dado**, e não persiga a pessoa.

> [!atencao] Um canal seguro para contar
>
> Muitos casos são descobertos por um colega. Um jeito confidencial de avisar, que leve a sério e proteja quem fala, vale mais que qualquer programa.
