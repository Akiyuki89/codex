> [!definicao]
>
> **Priorizar** é decidir a **ordem** de tratar o que foi encontrado, dado que não há gente para tudo. O resultado é uma fila curta, com motivo, e não uma lista colorida.

> [!analogia] Os consertos da casa antes da chuva
>
> A parede precisa de pintura, a porta range, falta uma telha e há um fio solto perto do chuveiro. Em casa, ninguém faz planilha. O fio é hoje. A telha é antes da chuva. A porta range desde 2019 e vai continuar rangendo.

```animacao
antes-da-chuva
```

## Quatro perguntas

1. **Dá para alcançar?** De fora, de dentro, ou só com a chave na mão?
2. **Alguém já usa?** Está na [KEV](/conceitos/bibliotecas-de-consulta-cve-nvd-e-exploit-db), há prova pública, vemos tentativas?
3. **O que há atrás?** Dado de criança ou cardápio?
4. **Quanto custa consertar?** Uma linha, uma tarde ou um projeto?

As três primeiras dizem **quanto importa**. A quarta diz **quando cabe**.

## A fila da escola

O que o levantamento deste módulo trouxe:

```text achados.csv
item,alcance,usada,valor,horas
área de trabalho remota aberta,3,3,3,1
gravador de câmera exposto,3,3,2,2
registro DNS de serviço cancelado,3,2,2,0.5
planilha com CPF no site,3,1,3,1
SMB 1 no servidor de arquivos,2,3,3,6
API v1 sem as correções,3,2,3,16
SNMP public na impressora,2,1,1,0.5
versão do Nginx aparece,3,1,1,0.5
certificado com nome revelador,3,1,1,2
```

```py fila.py
import csv

CABE = 12        # horas de uma pessoa nesta semana, já descontado o resto do trabalho
linhas = [dict(l, imp=int(l["alcance"]) * int(l["usada"]) * int(l["valor"]), h=float(l["horas"]))
          for l in csv.DictReader(open("achados.csv"))]
linhas.sort(key=lambda l: (-l["imp"], l["h"]))
usado, depois = 0, []
print("ESTA SEMANA")
for l in linhas:
    if usado + l["h"] <= CABE:
        usado += l["h"]
        print(f"  {l['imp']:>2}  {l['h']:>4} h  {l['item']}")
    else:
        depois.append(l)
print(f"  total {usado} de {CABE} h\nPRECISA DE DECISÃO")
for l in depois:
    print(f"  {l['imp']:>2}  {l['h']:>4} h  {l['item']}")
```

O resultado:

```text saída
ESTA SEMANA
  27   1.0 h  área de trabalho remota aberta
  18   2.0 h  gravador de câmera exposto
  18   6.0 h  SMB 1 no servidor de arquivos
  12   0.5 h  registro DNS de serviço cancelado
   9   1.0 h  planilha com CPF no site
   3   0.5 h  versão do Nginx aparece
   2   0.5 h  SNMP public na impressora
  total 11.5 de 12 h
PRECISA DE DECISÃO
  18  16.0 h  API v1 sem as correções
   3   2.0 h  certificado com nome revelador
```

Quase tudo cabe. Das duas que sobraram, uma é pequena. A outra é a **API v1**, com importância alta e dezesseis horas, e não pode sumir no rodapé. Precisa de uma decisão de quem manda: tirar outro trabalho da frente, desligar a v1, ou aceitar o risco até uma data.

Multiplicar notas de 1 a 3 é uma **régua grosseira**. Serve para começar a conversa e não prova nada. Se o resultado parecer errado para quem conhece a casa, discutam. Muitas vezes a régua está certa, e outras vezes falta uma informação.

## Sinais de fila doente

| Sinal | O que significa |
| --- | --- |
| quarenta itens “críticos” | ninguém escolheu |
| ordem igual à nota da ferramenta | ninguém olhou o contexto |
| o mesmo item há seis meses no topo | falta decisão, e não esforço |
| só entram itens fáceis | a fila virou exercício de número |
| ninguém sabe o que ficou de fora | risco escondido da direção |

## Enquanto o conserto não vem

Um item importante que não cabe agora quase sempre aceita um **remendo** honesto:

- fechar no firewall, ou só para a rede interna;
- desligar a função;
- um alerta específico;
- diminuir a permissão da conta.

Anote como remendo, com data. Remendo sem data vira arquitetura.

## Fechar o ciclo

- [ ] Cada item com **uma** pessoa e uma data.
- [ ] Reunião curta, semanal, só da fila.
- [ ] [Reteste](/conceitos/testar-de-novo-depois-da-correcao) antes de riscar.
- [ ] Causa anotada: por que isso apareceu? Três itens com a mesma causa pedem mudança no **processo**.
- [ ] Um número por mês para a direção: dias até corrigir o que é grave.

A quarta linha rende mais que todas. “Fornecedor instala e abre porta sozinho” explica o gravador, a área de trabalho remota e o próximo.

> [!nao] Notas inventadas
>
> Os valores são da escola fictícia. A régua cabe em um papel, e é essa a intenção.

> [!atencao] Comece pelas meias horas
>
> Em quase toda lista há três itens graves que se resolvem em menos de uma hora. Faça os três hoje. A equipe muda de ânimo.

## Fontes

- [CISA: decisão por SSVC](https://www.cisa.gov/stakeholder-specific-vulnerability-categorization-ssvc)
- [FIRST: EPSS](https://www.first.org/epss/)
