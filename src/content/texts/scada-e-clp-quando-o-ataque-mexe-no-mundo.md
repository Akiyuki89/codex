> [!definicao]
>
> **CLP** (controlador lógico programável, *PLC* em inglês) é o computador resistente que lê sensores e liga bombas, válvulas e motores. **SCADA** é o sistema que junta tudo em telas para quem opera. O conjunto se chama **tecnologia operacional**, ou OT, para separar da TI dos escritórios.

> [!analogia] A panela de pressão
>
> O fogão pode ter painel digital, receita na tela e aplicativo. Se tudo isso enlouquecer e a chama subir ao máximo, a válvula da tampa abre e solta o vapor. Ela não tem rede, não recebe ordem e não acredita em ninguém. Só sente pressão.

```animacao
panela-de-pressao
```

## As peças, na caixa d’água

A escola tem uma caixa d’água com bomba. É pequena, mas tem tudo o que uma estação grande tem:

| Peça | Na escola | Papel |
| --- | --- | --- |
| **Sensor** | medidor de nível | conta o que está acontecendo |
| **Atuador** | bomba | muda o mundo |
| **CLP** | caixinha no quadro de força | decide, várias vezes por segundo |
| **IHM** | telinha na parede | mostra e aceita ordens ali perto |
| **SCADA** | tela na zeladoria | mostra tudo, guarda histórico, avisa |

O programa do CLP é uma regra curta: *abaixo de 40%, liga a bomba; acima de 90%, desliga*.

## Por que é tão diferente do escritório

| | Escritório (TI) | Fábrica (OT) |
| --- | --- | --- |
| Pior caso | dado vazado, sistema fora | gente ferida, cidade sem água |
| Prioridade | sigilo | segurança das pessoas e continuidade |
| Vida útil | 4 anos | 20 anos |
| Atualizar | terça à noite | na parada anual, com o fabricante presente |
| Reiniciar para resolver | sempre | quase nunca |

E há a herança. Protocolos como o **Modbus**, de 1979, nasceram para um cabo dentro de uma sala. Eles não perguntam quem está falando: um pedido de escrita bem formado é obedecido. Na sala fechada fazia sentido. Ligado à internet, não.

## Já aconteceu

- **Stuxnet (2010).** Alterou a velocidade de centrífugas no Irã enquanto as telas mostravam valores normais. A lição: a tela pode mentir.
- **Ucrânia (2015 e 2016).** Distribuidoras de energia foram desligadas à distância. As equipes religaram **indo até as subestações**, à mão. A lição: saiba operar sem computador.
- **Colonial Pipeline (2021).** O ransomware atingiu o escritório, e a empresa parou o oleoduto por precaução. A lição: a separação entre os dois mundos precisa ser confiável a ponto de você acreditar nela no pior dia.
- **Água nos Estados Unidos (2026).** Em 30 de julho, o FBI e a agência ambiental avisaram que companhias de água em pelo menos sete estados relataram ataques desde o dia 27. Os CLPs estavam **ligados direto na internet**. Os invasores trocaram endereços e senhas, e as empresas perderam a visão e o controle. Houve queda de pressão e alagamento.

Repare no último: nenhuma genialidade. Aparelho exposto e senha fraca, como a [câmera do portão](/conceitos/por-que-cameras-e-roteadores-sao-alvos).

Para catalogar o que esses grupos fazem, a MITRE mantém uma matriz só da indústria, a **ATT&CK for ICS**. Ela tem táticas que não existem na de escritório, como *impedir o controle do processo* e *prejudicar a função de segurança*.

## A válvula da panela, em números

Simulei a caixa d’água para mostrar a ideia mais importante deste artigo. O programa roda três dias parecidos: um normal, um em que alguém trocou o limite de 90% por 900%, e o mesmo dia ruim com uma **boia mecânica** que corta a força da bomba em 95%:

```py caixa.py
def dia(desliga_em, boia):
    nivel, bomba, maior, entornou = 60.0, False, 0.0, 0
    for minuto in range(24 * 60):
        consumo = 0.35 if 7 * 60 <= minuto <= 18 * 60 else 0.05
        if nivel < 40:                 # o programa do CLP
            bomba = True
        if nivel > desliga_em:
            bomba = False
        ligada = bomba and not (boia and nivel >= 95)   # a boia não pergunta ao CLP
        nivel += (0.9 if ligada else 0) - consumo
        if nivel > 100:
            entornou += 1
            nivel = 100
        maior = max(maior, nivel)
    return maior, entornou

for nome, limite, boia in [("dia normal", 90, False),
                           ("limite trocado", 900, False),
                           ("limite trocado, com boia", 900, True)]:
    maior, minutos = dia(limite, boia)
    print(f"{nome:<26} nível máximo {maior:5.1f}%   transbordou por {minutos} min")
```

O resultado:

```text saída
dia normal                 nível máximo  90.4%   transbordou por 0 min
limite trocado             nível máximo 100.0%   transbordou por 941 min
limite trocado, com boia   nível máximo  95.8%   transbordou por 0 min
```

O programa foi enganado nos dois últimos dias. No terceiro, a água ficou na caixa. A boia custa pouco, não tem rede e não pode ser reprogramada de longe.

Em plantas de verdade, esse papel é do **sistema instrumentado de segurança**, separado do controle. Por isso ele não deve dividir rede, senha nem estação de trabalho com o resto. Em 2017, um programa chamado *Triton* mirou justamente esse sistema em uma petroquímica.

## Por onde começar

- [ ] **Nenhum CLP na internet.** Confira também os modems de celular instalados por fornecedores.
- [ ] **Acesso remoto por um ponto só**, com segundo fator, hora marcada e gravação.
- [ ] **Chave na posição RUN.** Muitos CLPs têm uma chave física que impede trocar o programa. Deixe-a em *PROGRAM* só durante a manutenção.
- [ ] **Senha única** em cada CLP e em cada tela, onde o modelo aceitar.
- [ ] **Cópia do programa do CLP** guardada fora, e comparada com o que está rodando.
- [ ] **Treinar a operação manual** uma vez por semestre. É a cópia de segurança do mundo físico.
- [ ] **Limites físicos independentes**: boia, válvula de alívio, disjuntor.

Os cinco primeiros e o treino manual também estão na lista de recomendações do aviso do FBI.

> [!nao] Não teste em planta viva
>
> Uma varredura de rede comum, inofensiva no escritório, já travou equipamento industrial antigo. Aprenda em simulador. O TryHackMe tem salas introdutórias de ICS, e a CISA oferece cursos gratuitos.

> [!atencao] Pergunte ao operador mais antigo
>
> “Se todas as telas apagarem, o que você faz?” Se ele responder sem pensar, a escola está melhor do que muita estação.

## Fontes

- [FBI e EPA: aviso sobre CLPs do setor de água, 30/07/2026](https://www.ic3.gov/PSA/2026/PSA260730.pdf)
- [NIST SP 800-82 Rev. 3: guia de segurança de OT](https://csrc.nist.gov/pubs/sp/800/82/r3/final)
- [MITRE ATT&CK for ICS](https://attack.mitre.org/matrices/ics/)
