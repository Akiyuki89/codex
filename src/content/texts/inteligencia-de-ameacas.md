> [!definicao]
>
> **Inteligência de ameaças** é informação sobre atacantes e ataques, **analisada** para apoiar uma decisão. O que a separa da notícia é a pergunta: “e o que **nós** fazemos com isso?”

> [!analogia] A previsão do tempo
>
> “Uma frente fria vem do sul.” É um **dado**. “Deve chover aqui na sexta à tarde.” Já ajuda. “A quermesse é na sexta à tarde: vamos **alugar a tenda**.” Isso é inteligência. A mesma previsão não muda **nada** para quem vai ficar em casa. E ninguém aluga tenda por causa da chuva do **ano passado**.

```animacao
previsao-do-tempo-cy
```

## Para quem é

| Nível | Quem usa | Exemplo |
| --- | --- | --- |
| **Estratégico** | Direção | “Escolas viraram alvo de sequestro de dados. Vamos investir em backup” |
| **Tático** | Equipe de defesa | “Entram por VPN sem MFA e apagam cópias” |
| **Operacional** | Plantão | “Há uma campanha em curso nesta semana, neste setor” |
| **Técnico** | Ferramentas | Endereços, domínios, códigos de arquivos |

Mandar uma lista de 500 endereços à diretora não ajuda. Mandar “invistam em backup” ao firewall também não.

## De dado a decisão

**O ciclo**

```fluxo
Pergunta: o que precisamos saber?
Coleta: de quais fontes?
Análise: é verdade? Vale para nós?
Entrega: no formato de quem decide
Retorno: mudou alguma coisa?
```

Quase todo mundo pula o primeiro passo e se afoga no segundo.

Três boas perguntas para uma escola:

1. Como outras escolas foram invadidas neste ano?
2. Algum produto **que usamos** está sendo explorado agora?
3. Contas nossas apareceram em vazamentos?

## Uma nota que serve para alguma coisa

```text nota-2026-31.md
PARA    Eva (servidores) e Marta (direção)
O QUE   Falha na VPN da marca X está em uso contra escolas
FONTE   Aviso do fabricante e catálogo KEV. Confiança ALTA
NÓS     Temos 1 aparelho, versão afetada, aberto para a internet
FAZER   Atualizar HOJE. Procurar logins de VPN desde o dia 3
SE NÃO  Entrada direta na rede dos servidores
VALE    Até a atualização ser confirmada
```

A linha **NÓS** é a que transforma notícia em inteligência.

## Quanto dura cada pista

| Pista | Dura |
| --- | --- |
| Código do arquivo | Horas: muda a cada cópia |
| Endereço IP | Dias |
| Domínio | Semanas |
| **Comportamento**: “apaga cópias antes de cifrar” | **Anos** |

Por isso, relatórios que explicam **como** agem valem mais do que listas.

## Fontes de graça, para começar

- Avisos dos **fabricantes** do que você usa
- [CERT.br](https://www.cert.br/) e [CTIR Gov](https://www.gov.br/ctir/pt-br)
- [Catálogo KEV](https://www.cisa.gov/known-exploited-vulnerabilities-catalog)
- Um grupo de confiança com outras escolas da região

Ao compartilhar, use as cores do [TLP](https://www.first.org/tlp/): **vermelho**, só quem está na sala; **âmbar**, a organização e quem precisa; **verde**, a comunidade; **branco**, hoje chamado de *clear*, todos.

- [ ] Tenho três perguntas escritas, revistas a cada semestre
- [ ] Cada nota diz a fonte e o quanto confio nela
- [ ] Indicadores entram com data para **sair**
- [ ] Consigo citar uma decisão que mudou neste mês

> [!nao] Bloquear listas prontas sem olhar
>
> Um endereço de um serviço de hospedagem abriga milhares de sites. Bloqueou por causa de um, tirou do ar o fornecedor da merenda. Use para **alertar** primeiro.

> [!atencao] O nome do grupo distrai
>
> Descobrir se foi o grupo A ou B é fascinante, incerto e quase nunca muda o que fazer amanhã. Gaste a energia no **como**. O módulo de Caça e inteligência explica a armadilha.
