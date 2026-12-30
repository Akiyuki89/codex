> [!definicao]
>
> A **ANPD** é a agência que fiscaliza a [LGPD](/conceitos/lgpd). Quando um incidente de segurança pode causar **risco ou dano relevante** às pessoas, quem decide sobre os dados, o **controlador**, deve comunicar a ela e aos **titulares**, os donos dos dados. As regras estão na **Resolução CD/ANPD nº 15**, de 24 de abril de 2024.

> [!analogia] A notificação da escola quando há catapora
>
> Uma criança apareceu com pintas. A escola não espera ter certeza de quem passou para quem. Avisa a **saúde** e as **famílias** logo, com o que sabe, para cada uma vigiar a sua. E anota no caderno. Coceira por roupa nova também vai para o caderno, só que sem alarme.

```animacao
aviso-de-catapora
```

:::nota
Este texto explica a regra em linguagem simples, conferida em dezembro de 2026. Ele não substitui um advogado. Antes de decidir, leia a [página da ANPD](https://www.gov.br/anpd/pt-br/assuntos/incidente-de-seguranca).
:::

## Precisa comunicar?

Duas condições, **as duas juntas** (artigo 5º):

1. O incidente pode **afetar de forma significativa** interesses e direitos das pessoas: impedir um serviço, causar fraude, discriminação, dano à imagem.
2. E envolve pelo menos **um** destes:

- dados **sensíveis**, como saúde, religião ou biometria
- dados de **crianças, adolescentes ou idosos**
- dados **financeiros**
- dados de **autenticação**, como senhas
- dados sob **sigilo** legal, judicial ou profissional
- dados em **larga escala**

A lista de matrículas da escola tem dados de crianças, e o telefone dos pais serve a golpes. **Comunica.** Um pen drive cifrado e perdido, com a chave guardada em outro lugar, provavelmente não. Escreva o motivo da decisão, nos dois casos.

## O prazo

**Três dias úteis**, contados de quando o controlador **soube que o incidente afetou dados pessoais**. O mesmo prazo vale para avisar os titulares. Para agentes de pequeno porte, **conta-se em dobro**. Leis de setores específicos podem trazer outro prazo.

```py prazo.py
from datetime import date, timedelta

FERIADOS = {date(2027, 1, 1): "Confraternização Universal"}

def somar_uteis(inicio, quantos):
    dia = inicio
    while quantos:
        dia += timedelta(days=1)
        if dia.weekday() < 5 and dia not in FERIADOS:
            quantos -= 1
    return dia

soube = date(2026, 12, 29)
print("soubemos que há dados pessoais:", soube.strftime("%d/%m/%Y"))
for nome, dias in [("comunicar", 3), ("comunicar, pequeno porte", 6)]:
    print(f"{nome:<26} até {somar_uteis(soube, dias):%d/%m/%Y}")
print(f"{'completar as informações':<26} até {somar_uteis(somar_uteis(soube, 3), 20):%d/%m/%Y}")
```

O resultado:

```text saída
soubemos que há dados pessoais: 29/12/2026
comunicar                  até 04/01/2027
comunicar, pequeno porte   até 07/01/2027
completar as informações   até 01/02/2027
```

O programa não conta o dia em que se soube, pula fim de semana e o feriado que está na lista. Confira os feriados da sua cidade e a contagem com o jurídico. **Não planeje para o último dia.**

## O que escrever

A comunicação vai por **formulário eletrônico** da ANPD, enviada pelo encarregado ou por um representante, com o documento que prova esse vínculo. Ela pede (artigo 6º):

- [ ] Que tipos de dados foram afetados
- [ ] Quantas pessoas, e quantas são crianças, adolescentes ou idosos
- [ ] As medidas de segurança, **antes e depois**
- [ ] Os riscos e possíveis impactos para as pessoas
- [ ] O que foi feito para reduzir o dano
- [ ] A data do incidente e a data em que se soube
- [ ] A causa principal, se já se conhece
- [ ] Contato do encarregado, dados do controlador e do operador
- [ ] O motivo da demora, se passou do prazo

Quase tudo sai da [linha do tempo](/conceitos/linha-do-tempo-do-ataque). Falta algo? **Comunique assim mesmo**, e complete em até **vinte dias úteis**, justificando.

## Avisar as pessoas

O aviso aos titulares deve ser em **linguagem simples**, direto e individual: e-mail, carta, telefone, mensagem. Se não dá para saber quem são, vale divulgar no site e nas redes, com destaque, por pelo menos **três meses**.

Depois, em até três dias úteis do fim daquele prazo, junte ao processo uma **declaração** de que avisou, dizendo por quais meios.

## Não precisou comunicar?

O registro é obrigatório **mesmo assim**, e se guarda por no mínimo **cinco anos**:

```text registro.md
INCIDENTE 2026-11                              soubemos em 03/11/2026
O QUE HOUVE      Pen drive do Leo perdido no ônibus
DADOS            Notas do 8º ano, 62 alunos
AVALIAÇÃO        Arquivo cifrado com chave forte, guardada em outro lugar
RISCO            Baixo: ninguém consegue abrir sem a chave
MEDIDAS          Pen drives proibidos; pasta compartilhada no lugar
COMUNICADO?      Não. Motivo: sem possibilidade razoável de acesso aos dados
```

A última linha é exigida: **por que** não se comunicou.

## Controlador e operador

A escola é **controladora**. A empresa que hospeda o portal é **operadora**. Quem comunica é a controladora. Mas ela só sabe se a operadora **contar**. Ponha no contrato um prazo em horas para isso.

> [!nao] Esperar a investigação acabar
>
> O relógio não espera a causa. Ele começa quando se sabe que há dados pessoais no meio. Quem espera o laudo perde o prazo.

> [!atencao] Preencha uma vez, de mentira
>
> Abra o formulário da ANPD em um dia calmo e responda com o seu [exercício de mesa](/conceitos/exercicios-de-mesa). Você descobre o que não saberia responder, como quantas pessoas existem em cada sistema.
