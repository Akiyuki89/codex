> [!definicao]
>
> **Reconhecimento** é reunir informação sobre o alvo antes de qualquer contato. **OSINT** é inteligência a partir de **fontes abertas**: sites, registros públicos, vagas, redes sociais, documentos publicados.

> [!analogia] As caixas na calçada
>
> Na segunda, a caixa de uma TV enorme. Na quarta, a de um videogame. Na sexta, um bilhete no portão: “viajamos, deixe com a vizinha”. Ninguém pulou muro nenhum. Quem só passa pela rua já sabe o que há dentro e que a casa está vazia.

```animacao
caixas-na-calcada
```

## O que se junta, e o que revela

| Fonte pública | Revela | Como reduzir |
| --- | --- | --- |
| vaga de emprego | sistemas e versões | peça a competência, sem a versão |
| registros de certificados | nomes de servidores, até de teste | nome genérico, ou certificado interno |
| documentos em PDF | nome de quem criou, programa, pastas | limpar os metadados |
| redes sociais da equipe | quem faz o quê, quem está de férias | conversa e orientação |
| repositórios públicos | código, endereços, às vezes chaves | [varrer](/conceitos/gitleaks) e revisar |
| páginas antigas arquivadas | telas e contatos esquecidos | saber que existem |

Nenhuma é secreta. O valor está na **soma**.

## Leia a própria vaga

Um texto que a escola quase publicou:

```text vaga.txt
Buscamos pessoa para cuidar do nosso portal em PHP 7.4 com Laravel 8,
banco MySQL 5.7 em servidor Windows Server 2016, acesso remoto pela
VPN FortiGate. Falar com Eva, que sai de férias no dia 10.
```

```py revisar.py
import re

texto = open("vaga.txt").read()
REGRAS = [
    ("versão exata", r"\b(?:PHP|Laravel|MySQL|Windows Server|Java|Oracle)\s+\d[\d.]*"),
    ("equipamento de borda", r"\b(?:FortiGate|Cisco ASA|SonicWall|Palo Alto|MikroTik)\b"),
    ("ausência de alguém", r"\b\w+, que sai de férias[^.]*"),
]
for motivo, padrao in REGRAS:
    for m in re.finditer(padrao, texto):
        print(f"{motivo:<21} {' '.join(m[0].split())}")
```

O resultado:

```text saída
versão exata          PHP 7.4
versão exata          Laravel 8
versão exata          MySQL 5.7
versão exata          Windows Server 2016
equipamento de borda  FortiGate
ausência de alguém    Eva, que sai de férias no dia 10
```

Quem lê isso sabe quais avisos de segurança procurar, por onde se entra de fora e em que semana Eva não atende. A versão reescrita pede a mesma pessoa sem contar nada disso: “experiência com PHP e bancos relacionais, manutenção de sistemas legados”.

## Por que você não vê acontecer

O reconhecimento passivo consulta **outros** lugares: o buscador, o registro de domínios, a rede social. Nada bate na sua porta, então não há alarme a criar. No ATT&CK, é a tática [*Reconnaissance*](https://attack.mitre.org/tactics/TA0043/), e a própria base reconhece que quase toda a detecção fica para depois.

Restam duas defesas: **publicar menos** e **saber o que já saiu**.

## Num teste de verdade

Quem testa entrega à escola um retrato do que achou, mesmo sem falha nenhuma. Costuma ser a parte que mais muda hábitos.

Limites que um profissional respeita:

- [ ] só fontes públicas, sem fingir ser outra pessoa para obter resposta;
- [ ] nada sobre a **família** de funcionários;
- [ ] dado pessoal só o necessário, apagado no prazo;
- [ ] senha encontrada em vazamento é **avisada**, e nunca testada sem autorização expressa.

Dado público continua sendo dado pessoal para a LGPD. “Estava na internet” não é licença para montar um dossiê.

## O retrato semestral

- [ ] Buscar o nome da escola com “filetype:pdf” e abrir as propriedades de dois.
- [ ] Listar certificados emitidos para o domínio. Há servidor que ninguém conhece?
- [ ] Ler as três últimas vagas.
- [ ] Conferir os repositórios públicos, inclusive os pessoais usados no trabalho.
- [ ] Olhar a página “equipe”: ela precisa dizer quem aprova pagamentos?

A última alimenta o [golpe do falso chefe](/conceitos/golpe-do-falso-chefe-e-da-falsa-fatura).

O próximo módulo, “Reconhecimento na prática”, aprofunda cada fonte pelo lado de quem cuida da casa.

> [!nao] A vaga é inventada
>
> Os produtos citados são exemplos comuns, sem crítica a nenhum. A lista de padrões do programa é curta de propósito.

> [!atencao] Peça a alguém de fora
>
> Dê uma hora a uma pessoa de confiança que não trabalha na escola e pergunte: “o que você descobriu?”. Você está perto demais para enxergar.

## Fontes

- [ATT&CK: Reconnaissance](https://attack.mitre.org/tactics/TA0043/)
- [Cartilha de segurança](https://cartilha.cert.br/)
