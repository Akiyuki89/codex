> [!definicao]
>
> Este resumo junta o módulo inteiro. Para cada ataque, a **causa** que o torna possível, a **defesa** que age nela e o **sinal** que o denuncia.

> [!analogia] A casa pronta para o bebê
>
> Ninguém faz uma lista com os trezentos acidentes possíveis e trata um por um. Tampa nas tomadas, trava no armário, grade na escada, panela com o cabo para dentro. Quatro coisas, um sábado, e a maior parte da lista some.

```animacao
casa-do-bebe
```

## Contra as pessoas

| Ataque | Causa | Defesa principal | Sinal |
| --- | --- | --- | --- |
| [Phishing](/conceitos/phishing-e-engenharia-social) | pressa e confiança | passkey; canal fácil de avisar | entrada de lugar inédito |
| [Falso chefe e fatura](/conceitos/golpe-do-falso-chefe-e-da-falsa-fatura) | uma pessoa decide sozinha | ligação ao número antigo; duas aprovações | dado bancário alterado |
| [Pix e falsa central](/conceitos/golpes-brasileiros-pix-whatsapp-e-falsa-central) | confiança em quem liga | desligar e ligar você | pedido de segredo |
| [Deepfake](/conceitos/golpes-com-deepfake) | ver tomado como prova | confirmar por outro canal | decisão grande em chamada |
| [Senhas vazadas](/conceitos/ataques-a-senhas-e-credential-stuffing) | reuso | MFA; recusar senha vazada | muitas contas, poucas origens |

## Contra a web

| Ataque | Causa | Defesa principal | Sinal |
| --- | --- | --- | --- |
| [SQL injection](/conceitos/sql-injection-entender-e-fechar) | dado colado no comando | parâmetro | erro de sintaxe do banco |
| [XSS](/conceitos/cross-site-scripting-xss) | dado colado na página | escape por contexto; CSP | relatório de CSP |
| [CSRF](/conceitos/cross-site-request-forgery-csrf) | cookie vai sozinho | SameSite; token | origem de fora |
| [IDOR](/conceitos/quebra-de-controle-de-acesso-e-idor) | ninguém perguntou de quem é | dono na consulta | sequência de números |
| [SSRF](/conceitos/ssrf-o-servidor-que-busca-demais) | servidor busca o que mandam | lista de destinos; saída fechada | acesso interno inédito |
| [Comandos](/conceitos/injecao-de-comandos) | frase para o shell | lista de argumentos | servidor web abre shell |
| [Path traversal](/conceitos/path-traversal) | nome vindo de fora | resolver e comparar pastas | `..` no pedido |
| [Upload](/conceitos/upload-de-arquivos-maliciosos) | confiar na extensão | conteúdo conferido; sem execução | programa na pasta de envios |
| [Desserialização](/conceitos/desserializacao-insegura) | formato com instruções | JSON com campos conferidos | erro de classe |
| [Prompt injection](/conceitos/prompt-injection-e-ataques-a-sistemas-com-ia) | ordem e dado juntos | pouca permissão; confirmação | ferramenta fora de contexto |

## Contra redes e sistemas

| Ataque | Causa | Defesa principal | Sinal |
| --- | --- | --- | --- |
| [Man-in-the-middle](/conceitos/man-in-the-middle) | não conferir quem é | TLS conferido; HSTS | aviso de certificado |
| [DNS e ARP](/conceitos/envenenamento-de-dns-e-arp) | agendas sem assinatura | inspeção no switch; DNSSEC | placa do roteador mudou |
| [DDoS](/conceitos/dos-e-ddos) | recurso finito | proteção à frente; limites | muitos na mesma página cara |
| [Wi-Fi falso](/conceitos/pontos-de-acesso-wi-fi-falsos) | nome não prova nada | certificado na rede | rádio fora do inventário |
| [Estouro de memória](/conceitos/estouro-de-memoria-buffer-overflow) | tamanho não conferido | atualizar; linguagem segura | quedas em série |
| [Cadeia de suprimentos](/conceitos/ataques-a-cadeia-de-suprimentos) | confiança no que chega | travar, esperar, listar | conteúdo mudou, versão não |
| [Zero-day](/conceitos/zero-day) | defeito desconhecido | camadas; saída fechada | comportamento novo |

## As três frases por trás de tudo

1. **Dado virou comando.** SQL, XSS, comandos, caminhos, desserialização, IA.
2. **Ninguém conferiu quem é, ou se pode.** IDOR, CSRF, SSRF, MITM, ARP, Wi-Fi, golpes.
3. **Confiança sem limite.** Fornecedor, peça, conta com poder demais, pedido sem teto.

Diante de um ataque novo, tente encaixá-lo em uma das três. Quase sempre cabe, e a defesa vem junto.

## O que cobre mais

Se cada medida ajuda contra vários ataques, por onde começar? A conta escolhe a que cobre mais, desconta e repete:

```py cobertura.py
AJUDA = {
    "passkey ou MFA forte": {"phishing", "senhas", "fatura"},
    "pouca permissão": {"sql", "comandos", "upload", "ia", "zero-day", "suprimentos", "memória"},
    "saída de rede fechada": {"ssrf", "comandos", "suprimentos", "zero-day", "upload"},
    "confirmar por outro canal": {"fatura", "pix", "deepfake", "ia"},
    "framework em dia, com seus padrões": {"sql", "xss", "csrf", "desserialização"},
    "autorização em um ponto só": {"idor", "caminhos", "ia"},
    "atualizar rápido": {"memória", "zero-day", "desserialização", "suprimentos"},
    "TLS conferido em tudo": {"meio", "dns-arp", "wi-fi"},
    "limites e proteção à frente": {"ddos", "senhas"},
}
falta = set().union(*AJUDA.values())
total, ordem = len(falta), 0
while falta:
    nome, cobre = max(AJUDA.items(), key=lambda x: len(x[1] & falta))
    falta -= cobre
    ordem += 1
    print(f"{ordem}. {nome:<36} {total - len(falta):>2} de {total}")
```

O resultado:

```text saída
1. pouca permissão                       7 de 22
2. passkey ou MFA forte                 10 de 22
3. framework em dia, com seus padrões   13 de 22
4. TLS conferido em tudo                16 de 22
5. confirmar por outro canal            18 de 22
6. autorização em um ponto só           20 de 22
7. saída de rede fechada                21 de 22
8. limites e proteção à frente          22 de 22
```

O resultado depende do que você escreveu na tabela, e a sua será diferente. A forma da curva se repete: **as primeiras medidas fazem quase tudo**. As últimas também importam, porque cobrem o que só elas cobrem.

“Ajuda contra” não quer dizer “elimina”. Nenhuma linha dispensa as outras.

## Um plano de cinco semanas

- [ ] **1.** Passkey ou MFA em e-mail, banco e administração.
- [ ] **2.** Regra da ligação para dinheiro, assinada pela direção.
- [ ] **3.** Atualização automática e lista do que está exposto.
- [ ] **4.** Permissões das contas de serviço e saída de rede.
- [ ] **5.** Tabela de testes de acesso no sistema principal.

Em paralelo, desde o primeiro dia: [cópia de segurança](/conceitos/backup-que-resiste-a-ransomware) com restauração testada. Ela não impede nenhum ataque da lista. É o que permite continuar depois de um.

## O próximo passo

O módulo seguinte trata do que muitos desses ataques deixam para trás: os **malwares**. Para praticar o que viu aqui em alvo autorizado, a [página de plataformas](/conceitos/tryhackme-hack-the-box-e-ctfs) indica por onde começar.

> [!nao] Notas de aula, e não medição
>
> As ligações entre medidas e ataques são um julgamento meu, para mostrar o método. Troque pelas suas antes de decidir orçamento.

> [!atencao] Faça a sua tabela
>
> Três colunas: ataque, o que temos, como saberíamos. As linhas com a terceira vazia são as mais urgentes.

## Fontes

- [OWASP Top 10:2025](https://owasp.org/Top10/2025/)
- [CIS Controls](https://www.cisecurity.org/controls)
- [MITRE ATT&CK](https://attack.mitre.org/)
