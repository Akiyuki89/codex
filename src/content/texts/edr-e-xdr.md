> [!definicao]
>
> **EDR** é um agente instalado em cada computador que **registra** o que os programas fazem, **detecta** comportamento suspeito e permite **responder** a distância. **XDR** estende a mesma ideia a e-mail, identidade, rede e nuvem.

> [!analogia] A professora no recreio
>
> O porteiro tem uma lista com **fotos** de quem não entra. Ajuda, mas não vê quem está **fora da lista**. No pátio, a **professora** não decora rostos: ela observa **atitudes**. Um menino abrindo a mochila dos outros, um atrás do outro? Ela percebe, mesmo sem nunca tê-lo visto. Aí segura a mão dele, chama a turma de lado e conta **o que viu**, na ordem.

```animacao
professora-no-recreio-cy
```

## Antivírus e EDR

| | Antivírus clássico | EDR |
| --- | --- | --- |
| Pergunta | Conheço este arquivo? | Este **comportamento** faz sentido? |
| Guarda | O que bloqueou | O que **aconteceu**, por semanas |
| Pega bem | Ameaça conhecida | Ameaça nova, programa legítimo mal usado |
| Resposta | Apagar o arquivo | Isolar, encerrar, coletar |

Hoje muitos produtos trazem os dois juntos. A diferença que importa é ter a **história** e poder **agir**.

## A história em árvore

Tudo que roda foi chamado por alguém. Compare as duas árvores, desenhadas para o artigo:

```text normal
explorador de arquivos
└── editor de texto  relatorio.docx
    └── auxiliar de impressão
```

E a que merece um alerta:

```text estranha
leitor de e-mail
└── editor de texto  fatura.docx
    └── interpretador de comandos      <- por que um documento abriria isto?
        └── programa sem assinatura, na pasta temporária
            └── conexão com endereço nunca visto
```

Nenhum dos programas do meio é malicioso por si. O **parentesco** é que é. É isso que o agente vê e um arquivo isolado não mostra.

## Os poderes de resposta

| Ação | Quando |
| --- | --- |
| **Isolar da rede** | Suspeita séria. A máquina fala só com o console |
| Encerrar um processo | Algo rodando agora |
| Coletar arquivos e memória | Investigação |
| Varrer todas as máquinas | “Mais alguém tem isto?” |

Isolar costuma ser melhor do que **desligar**: desligar apaga o que estava na memória.

Combine antes **quem** pode apertar o botão, e em quais máquinas pensar duas vezes. O computador da sala de cirurgia não é o da recepção.

## O X do XDR

**Um caso, em vez de quatro alertas**

```fluxo
E-mail: anexo entregue a três pessoas
Computador: Rui abriu, árvore estranha
Identidade: a conta do Rui entrou de outro país
Rede: a máquina dele falou com endereço novo
Um caso só, na ordem em que aconteceu
```

Vale perguntar ao fornecedor o que se liga de verdade: alguns só juntam os produtos da própria marca.

## Antes de confiar

- [ ] Sei quantas máquinas **deveriam** ter o agente e quantas têm
- [ ] Há proteção contra remoção do agente, com alerta se ele parar
- [ ] Testei o isolamento em um notebook de teste e voltei atrás
- [ ] Exceções têm dono e data para acabar
- [ ] Contei às pessoas o que é coletado, e por quê

> [!nao] Liberar uma pasta inteira porque “deu falso”
>
> Uma exceção larga, como toda a pasta temporária, vira o esconderijo perfeito. Libere o **programa assinado** específico, e revise depois.

> [!atencao] O agente tem muito poder
>
> Ele roda com o privilégio máximo em todas as máquinas. Em julho de 2024, uma atualização defeituosa da CrowdStrike derrubou milhões de computadores Windows pelo mundo. Atualize em **ondas**, e proteja o console com [passkey](/conceitos/mfa-e-passkeys).
