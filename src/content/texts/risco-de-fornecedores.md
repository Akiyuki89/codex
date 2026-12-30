> [!definicao]
>
> **Risco de fornecedor** é o que pode dar errado para você por causa de **outra empresa** da qual depende: ela vaza, para, fecha ou perde os seus dados. O serviço se contrata. A responsabilidade perante as famílias continua sendo sua.

> [!analogia] O bufê da festa
>
> Você contratou o bufê. Se alguém passar mal, ninguém vai dizer “a festa do bufê”: foi a **sua** festa. Você não precisa cozinhar, e precisa perguntar onde compram a maionese, quem tem a chave da geladeira e o que fazem se faltar luz.

```animacao
bufe-da-festa
```

## Primeiro, separar

Avaliar todos com o mesmo rigor é o jeito de não avaliar nenhum. Três perguntas separam: ele tem os nossos **dados**? Se ele **parar**, paramos? Ele **entra** nos nossos sistemas?

```text fornecedores.csv
nome,dados,parada,acesso,comprovante,vence
Portal Fácil,3,3,2,SOC 2 tipo 2,2027-09-30
Envia Mensagens,2,2,1,ISO 27001,2027-04-10
Folha em Dia,3,1,1,,
Câmeras do Bairro,2,1,3,,
Gráfica Boa Letra,1,0,0,,
Suporte Remoto Já,1,1,3,questionário,2025-11-30
```

(Notas de 0 a 3. Os nomes são inventados.)

```py separa.py
import csv
from datetime import date

HOJE = date(2026, 12, 30)
ORDEM = {"alto": 0, "médio": 1, "baixo": 2}

def nivel(f):
    notas = [int(f[c]) for c in ("dados", "parada", "acesso")]
    return "alto" if max(notas) == 3 else "médio" if max(notas) == 2 else "baixo"

lista = sorted(csv.DictReader(open("fornecedores.csv")), key=lambda f: ORDEM[nivel(f)])
for f in lista:
    n = nivel(f)
    if n == "baixo":
        faz = "nada além do contrato padrão"
    elif not f["comprovante"]:
        faz = "PEDIR comprovante"
    elif date.fromisoformat(f["vence"]) < HOJE:
        faz = f"VENCIDO desde {f['vence']}"
    else:
        faz = f"em dia até {f['vence']}"
    print(f"{n:<6} {f['nome']:<18} {faz}")
```

O resultado:

```text saída
alto   Portal Fácil       em dia até 2027-09-30
alto   Folha em Dia       PEDIR comprovante
alto   Câmeras do Bairro  PEDIR comprovante
alto   Suporte Remoto Já  VENCIDO desde 2025-11-30
médio  Envia Mensagens    em dia até 2027-04-10
baixo  Gráfica Boa Letra  nada além do contrato padrão
```

A folha de pagamento e as câmeras surpreendem. Ninguém as chama de “fornecedor de TI”, e uma tem os salários, e a outra, imagens de crianças e acesso à rede.

## O que pedir

| Nível | Pedir |
| --- | --- |
| alto | [SOC 2 tipo 2](/conceitos/soc-2-explicado) ou [ISO 27001](/conceitos/iso-27001-o-caminho-da-certificacao) com o serviço **no escopo**, resumo do último teste de invasão, conversa de uma hora |
| médio | as dez perguntas abaixo, com prova em três delas |
| baixo | contrato padrão |

Dez perguntas que revelam muito:

1. Segundo fator é obrigatório para quem acessa os nossos dados?
2. Onde ficam, e quem são os **seus** fornecedores que os tocam?
3. Quando restauraram uma cópia pela última vez? Quanto demorou?
4. Em quantas horas nos avisam de um incidente?
5. Como separam os nossos dados dos de outros clientes?
6. Em quantos dias corrigem uma falha grave?
7. Quem de vocês pode ver os nossos dados? Fica registrado?
8. Guardam registros por quanto tempo? Podemos pedi-los?
9. Como devolvem e **apagam** tudo no fim?
10. Qual foi o último incidente, e o que mudou depois?

A resposta “nunca tivemos incidente” preocupa mais que uma história bem contada.

## No contrato

Antes de assinar, você tem força. Depois, só esperança.

- [ ] Aviso de incidente em **até 24 ou 48 horas**, para um contato nosso
- [ ] Os dados são nossos; uso só para o combinado
- [ ] Lista de subcontratados, e aviso de mudança
- [ ] Direito de pedir comprovação todo ano
- [ ] Devolução em formato aberto e eliminação, com declaração
- [ ] Papéis da [LGPD](/conceitos/lgpd-para-quem-desenvolve): quem é controlador, quem é operador

O prazo de aviso importa: o seu próprio relógio com a ANPD, de três dias úteis, começa quando **você** fica sabendo.

## O fornecedor do fornecedor

Em 2024, uma atualização defeituosa de **um** programa de segurança derrubou milhões de computadores no mundo todo. Companhias aéreas que nunca tinham ouvido falar dele pararam, porque os **parceiros** usavam.

Desenhe a corrente para os de nível alto, um elo a mais. Se três dos seus fornecedores críticos rodam na mesma nuvem e região, isso é **um** risco, e não três.

## A saída

Escreva em meia página, no dia da entrada: como tiramos os dados, quanto demora, quem faria no lugar e o que perderíamos. Teste a exportação uma vez por ano. Fornecedor do qual não se consegue sair não negocia: impõe.

## Ao longo do tempo

| Quando | O quê |
| --- | --- |
| todo ano | renovar comprovante dos altos |
| mudou o serviço ou o dono | avaliar de novo |
| saiu notícia de incidente | [perguntas do dia](/conceitos/fornecedor-invadido) |
| fim do contrato | acessos cortados, dados eliminados, por escrito |

> [!nao] O questionário de 300 perguntas
>
> Quem responde é o setor de vendas, copiando do anterior. Dez perguntas, com prova, para quem opera, dizem mais.

> [!atencao] Procure pela fatura
>
> O financeiro sabe todos os fornecedores. Ordene os pagamentos do último ano, e aparecerão serviços que a TI nem conhecia.
