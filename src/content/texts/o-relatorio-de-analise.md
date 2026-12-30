> [!definicao]
>
> O **relatório de análise** conta, a quem não estava lá, o que uma amostra faz, como se sabe disso e o que mudar por causa dela. Ele fecha o trabalho. Sem ele, daqui a seis meses alguém analisa o mesmo arquivo de novo.

> [!analogia] O bilhete para quem fica com o gato
>
> “Come às 8h e às 18h. **Não** deixe a janela aberta. O veterinário é o 3322.” A vizinha lê isso na porta. A história de como o gato foi achado na chuva é linda, e vai na **segunda** página. Se vier primeiro, a janela fica aberta.

```animacao
bilhete-do-gato
```

## Três leitores

| Quem | Pergunta | Onde lê |
| --- | --- | --- |
| direção | é grave? preciso decidir algo? | primeiro parágrafo |
| quem opera | o que bloqueio e o que procuro? | indicadores e ações |
| outro analista | como você sabe? | detalhes e anexos |

Cada um deve poder **parar** depois da sua parte.

## O modelo preenchido

```text relatorio.md
ANÁLISE 2026-12-30/01        CONFIANÇA GERAL: alta       CIRCULAÇÃO: interna

RESUMO
  O arquivo "fatura.pdf" é um programa para Linux, disfarçado de documento.
  Ao rodar, deixa um arquivo oculto e avisa um servidor pela rede. Não vimos
  roubo de dados nem instalação permanente.
  FAZER HOJE: procurar o domínio abaixo no DNS dos últimos 90 dias.

O QUE FAZ                                                COMO SABEMOS
  1. Cria saida/.leitor.conf ("instalado=1")             observado (strace)
  2. Desfaz um nome cifrado, XOR com 0x5a                observado (depurador)
  3. Faz GET /oi?v=3 em HTTP simples                     observado (servidor falso)
  4. Sem rede, desiste e termina                         observado
  5. "v=3" é a versão do programa                        SUPOSIÇÃO

INDICADORES
  sha256      f8a7ceeb2d7c5b03…  (completo no anexo)     alta
  domínio     pulso[.]exemplo[.]invalid                  alta
  arquivo     .leitor.conf                               alta
  user-agent  LeitorRapido/3.0                           alta

ATT&CK
  T1027      Arquivos ou informações ofuscados           item 2
  T1071.001  Protocolos web                              item 3
  T1564.001  Arquivos e pastas ocultos                   item 1

O QUE NÃO SABEMOS
  Não foi testada resposta do servidor diferente de "ok".
  Não rodamos por mais de um minuto, nem com a data adiantada.
  Não sabemos como o arquivo chegou à máquina.

ANEXOS
  regra YARA com teste, registro do strace, captura da conversa
```

Uma página. Dá para ler no celular, em pé, no corredor.

## Observado ou suposto?

A coluna da direita é o que dá valor ao texto. Use três palavras, sempre as mesmas:

- **observado**: eu vi acontecer, e digo com qual ferramenta;
- **deduzido**: não vi, e o código mostra que aconteceria;
- **suposição**: combina, e pode não ser.

“É do grupo tal” quase nunca passa de suposição. Veja a [armadilha da atribuição](/conceitos/grupos-conhecidos-e-a-armadilha-da-atribuicao).

## ATT&CK, com parcimônia

O [MITRE ATT&CK](/conceitos/mitre-attack) dá um **código** a cada técnica e permite comparar casos. Ponha só as que você viu, com o item que mostra. Uma lista de vinte códigos sem prova não ajuda ninguém.

## As ações

Troque o conselho genérico por algo que alguém possa **marcar como feito**:

| Vago | Útil |
| --- | --- |
| “reforçar a segurança” | “bloquear programas em pastas temporárias, Leo, sexta” |
| “monitorar a rede” | “alerta para agente `LeitorRapido/`, Leo, hoje” |
| “conscientizar usuários” | “mostrar o caso na reunião de quinta, sem nomes” |

## Conferir antes de enviar

- [ ] A primeira frase diz o que é
- [ ] Existe uma ação para **hoje**
- [ ] Endereços escritos sem virar link
- [ ] Nenhum nome de vítima, nenhum dado pessoal
- [ ] O que não foi testado está escrito
- [ ] Hash completo em algum lugar
- [ ] A amostra **não** está anexada

A última já causou incidente. Diga onde ela está guardada, e quem pode pedir.

## Quem pode ler?

Marque a circulação. O padrão mundial é o **TLP**, o protocolo do semáforo:

| Marca | Pode ir para |
| --- | --- |
| TLP:RED | só quem está na conversa |
| TLP:AMBER | a organização e quem precisa saber |
| TLP:GREEN | a comunidade, sem publicar |
| TLP:CLEAR | todo mundo |

Compartilhar ajuda outras escolas a se defender. Combine com o jurídico, tire o que identifica pessoas e envie ao [CERT.br](https://www.cert.br/) ou ao grupo do seu setor.

> [!nao] Contar a aventura
>
> “Primeiro tentei isto, não funcionou, então…” é uma boa história para o café. No relatório, só o que funcionou e o que falta.

> [!atencao] Escreva o resumo por último
>
> E leia em voz alta para alguém de fora. Se a pessoa perguntar “tá, e daí?”, a ação de hoje está escondida.
