> [!definicao]
>
> A **ISO/IEC 27001** é uma norma internacional que diz o que um **sistema de gestão de segurança da informação** (SGSI) precisa ter: regras, riscos avaliados, responsáveis, medição e melhoria. Uma empresa independente confere e dá o **certificado**.

> [!analogia] A carteira de motorista
>
> Ninguém recebe a carteira por ter um carro bom. Avaliam se **você dirige** direito. Há a prova escrita, depois a de rua. A carteira vale por um tempo, e você pode ser parado no meio do caminho. E ela não promete que nunca haverá uma batida.

```animacao
carteira-de-motorista
```

## Vale a pena?

| Motivo | Veredito |
| --- | --- |
| clientes grandes ou estrangeiros exigem | sim |
| queremos organizar a casa | use a norma como guia; certificar pode esperar |
| “para ficar seguro” | comece pelo [CIS](/conceitos/cis-controls-por-onde-comecar) |

Para quem vende só nos Estados Unidos, às vezes pedem [SOC 2](/conceitos/soc-2-explicado) no lugar.

## O caminho

**Do pedido ao certificado**

```fluxo
escopo | o que está dentro, em uma frase
riscos | o que pode dar errado, e a decisão para cada um
controles | os 93 do Anexo A: uso, não uso, por quê
operar | alguns meses fazendo e guardando provas
auditoria interna | alguém que não fez confere
auditoria externa | fase 1: papéis; fase 2: prática
```

Em uma organização pequena e dedicada, costuma levar de seis meses a um ano. O tempo maior é o de **operar**: não se prova um hábito de três dias.

## O escopo

A frase que vai impressa no certificado:

- *Pequeno demais*: “a sala dos servidores”. Barato e quase inútil para o cliente.
- *Grande demais*: “tudo o que a escola faz”. Dois anos, e desistência.
- *Bom*: “desenvolvimento e operação do Portal do Aluno, incluindo a equipe e a nuvem que o sustentam”.

Ao **receber** o certificado de um fornecedor, leia essa frase antes de tudo. O serviço que você contratou está ali?

## A Declaração de Aplicabilidade

O Anexo A lista **93 controles**, em quatro temas: 37 organizacionais, 8 de pessoas, 14 físicos e 34 tecnológicos. Você passa por todos e decide. O resultado é a **Declaração de Aplicabilidade** (*SoA*). Um pedaço da nossa:

```text soa.csv
controle,nome,aplica,motivo,prova
A.5.19,Segurança com fornecedores,sim,riscos R4 e R7,norma-fornecedores.md
A.6.3,Conscientização e treinamento,sim,risco R1,lista-presenca-2026-11.csv
A.7.4,Monitoramento de segurança física,não,,
A.8.5,Autenticação segura,sim,risco R1,tela-segundo-fator.png
A.8.13,Cópias de segurança,sim,risco R2,
A.8.28,Codificação segura,sim,risco R3,revisao-de-codigo.md
```

Um conferidor simples acha o que o auditor acharia:

```py soa.py
import csv

for l in csv.DictReader(open("soa.csv")):
    if not l["motivo"]:
        print(f"{l['controle']:<7} falta o motivo de {'usar' if l['aplica'] == 'sim' else 'NÃO usar'}")
    if l["aplica"] == "sim" and not l["prova"]:
        print(f"{l['controle']:<7} diz que usa e não aponta prova ({l['nome']})")
```

O resultado:

```text saída
A.7.4   falta o motivo de NÃO usar
A.8.13  diz que usa e não aponta prova (Cópias de segurança)
```

Não usar um controle é permitido. Não **explicar** não é. “Não há prédio próprio; o data center é do provedor, coberto por A.5.19” seria uma boa explicação.

## A auditoria

| | Fase 1 | Fase 2 |
| --- | --- | --- |
| Pergunta | está pronto para ser auditado? | funciona de verdade? |
| Olha | escopo, riscos, política, SoA, auditoria interna | pessoas, telas, registros, amostras |
| Exemplo | “mostre como avaliam riscos” | “me mostre os três últimos desligamentos” |

O que ele encontra vira:

- **não conformidade maior**: falta algo exigido, ou não funciona. Sem corrigir, não há certificado;
- **não conformidade menor**: uma falha isolada. Entregue um plano;
- **observação**: conselho.

Uma ou duas menores são normais. Responda com a **causa**: “a pessoa esqueceu” não é causa; “o aviso de saída não chegava à secretaria” é.

## Depois

O certificado vale **três anos**. Todo ano há uma visita de acompanhamento, menor. No terceiro, a recertificação. Quem guarda tudo na véspera sofre todo ano. Quem deixa as provas nascerem do trabalho, não.

## Quem pode certificar

No Brasil, procure organismos **acreditados** pela Cgcre, do Inmetro, ou por entidade equivalente de outro país. Desconfie de quem dá consultoria **e** certifica a mesma empresa: não é permitido, e o papel vale pouco.

## O que mudou

A versão vigente é a de **2022**, com um ajuste de 2024 que manda considerar se a mudança do clima é relevante. O prazo para migrar da versão de 2013 acabou em 31 de outubro de 2025. Para privacidade, existe a **ISO/IEC 27701**, que na edição de 2025 pode ser certificada sozinha.

- [ ] Motivo de negócio claro
- [ ] Escopo em uma frase
- [ ] Riscos e SoA ligados um ao outro
- [ ] Três meses de provas, ao menos
- [ ] Auditoria interna feita e tratada

> [!nao] “Somos ISO, então estamos seguros”
>
> O certificado diz que há um sistema para cuidar da segurança, naquele escopo. Empresas certificadas também sofrem incidentes. A diferença deveria aparecer em como **respondem**.

> [!atencao] Monte a prova junto do trabalho
>
> O chamado de saída já é a prova de A3. A planilha extra, “para o auditor”, é trabalho dobrado e fica desatualizada.

## Fontes

- [ISO/IEC 27001:2022](https://www.iso.org/standard/27001)
