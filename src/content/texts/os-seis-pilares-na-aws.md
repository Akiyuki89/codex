> [!definicao]
>
> O **Well-Architected Framework** é um documento da AWS com o que ela aprendeu olhando milhares de sistemas. Ele organiza tudo em **seis pilares**, cada um com perguntas para fazer ao seu sistema.

> [!analogia] A vistoria da cozinha
>
> O fiscal não diz à Jandira que bolo fazer. Ele traz uma **prancheta**: a saída de incêndio abre? A geladeira marca a temperatura? Quem fecha o gás? São as mesmas perguntas para pastelaria e para restaurante. Cada cozinha responde do seu jeito.

```animacao
prancheta-da-vistoria-aws
```

## Os seis

| Pilar | A pergunta | Um sinal de problema |
|---|---|---|
| **Excelência operacional** | sabemos publicar, ver e consertar? | publicar exige uma pessoa específica |
| **Segurança** | quem pode o quê, e como sabemos? | todos usam o mesmo usuário |
| **Confiabilidade** | o que acontece quando uma parte cai? | ninguém sabe responder |
| **Eficiência de desempenho** | as peças e os tamanhos são os certos? | máquina escolhida "por garantia" |
| **Otimização de custos** | pagamos só pelo que traz valor? | ninguém sabe o custo por sistema |
| **Sustentabilidade** | gastamos mais recurso do que precisamos? | tudo ligado de madrugada |

## Eles brigam

Não dá para ter o máximo em tudo. Escolher é o trabalho:

```ramos
Quem ganha nesta parte do sistema?
Pagamento do cliente -> Confiabilidade, mesmo custando mais
Ambiente de teste -> Custo, mesmo parando à noite
Página inicial -> Desempenho, aceitando dado de um minuto atrás
Relatório interno -> Custo, aceitando demora
```

Dois não entram na troca: **segurança** e **operação**. Ninguém diz "ficou mais barato porque tiramos a senha".

## Princípios que se repetem

- **Pare de adivinhar tamanho**: meça e ajuste.
- **Teste no tamanho real**: na nuvem, um ambiente igual ao de produção custa uma tarde.
- **Automatize** o que se repete.
- **Mude em passos pequenos**, que dão para desfazer.
- **Ensaie a falha** antes que ela escolha o dia.

## Lentes

Além do texto geral, existem **lentes** (*lenses*) para casos específicos: serverless, SaaS, dados, aprendizado de máquina, IA generativa, IoT. Elas fazem perguntas que só valem naquele mundo. Se o seu sistema é de funções, leia a lente serverless antes do documento geral.

## Na prática

O pilar vale quando vira **pergunta com resposta escrita**. Abra o desenho do seu sistema e responda, em uma frase, às seis perguntas da tabela. As que ninguém souber responder são a sua lista de trabalho. O passo a passo está em [fazer uma revisão da arquitetura](/conceitos/fazer-uma-revisao-da-arquitetura-na-aws).

> [!atencao] Usar como carimbo
>
> "Nosso sistema é Well-Architected" não quer dizer nada, porque não existe nota de aprovação. O documento serve para **achar risco**. Uma revisão que não encontrou problema nenhum foi mal feita.
