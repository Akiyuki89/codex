> [!definicao]
>
> Esta é a **cola** do módulo: que ferramenta responde a cada pergunta, como dar o primeiro passo com segurança e o que ela **não** diz.

> [!analogia] O ímã da geladeira com os telefones
>
> Bombeiro, pediatra, encanador, a vizinha que tem a chave. Não explica como apagar um incêndio. Serve para, no susto, a mão ir ao número certo. Quem deixa trinta telefones ali não acha nenhum.

```animacao
ima-da-geladeira
```

## Pela pergunta

| Pergunta | Ferramenta | O que ela não diz |
| --- | --- | --- |
| O que está aberto? | [Nmap](/conceitos/nmap) | se deveria estar |
| O que passou no fio? | [Wireshark](/conceitos/wireshark-ver-a-conversa) | o conteúdo cifrado |
| Quem falou com quem, há meses? | [Zeek](/conceitos/zeek-o-diario-da-rede) | se era ruim |
| Passou algo conhecido? | [Suricata](/conceitos/suricata-e-snort) | o que não está nas regras |
| O servidor confia na tela? | [ZAP, Burp](/conceitos/burp-suite-e-owasp-zap) | a regra do negócio |
| A configuração está certa em todos? | [Nuclei](/conceitos/nuclei) | o que não respondeu |
| O que precisa de correção? | [OpenVAS, Nessus](/conceitos/openvas-e-nessus) | a máquina desligada |
| O que está instalado agora? | [osquery](/conceitos/osquery-perguntar-ao-computador-em-sql) | o que um *rootkit* esconde |
| Quantas outras têm isto? | [Velociraptor](/conceitos/velociraptor) | as que não responderam |
| O que houve no disco, e na memória? | [Autopsy, Volatility](/conceitos/autopsy-e-volatility) | a intenção |
| As bibliotecas têm aviso? | [Trivy, Grype](/conceitos/trivy-e-grype) | se a função é usada |
| O código tem um erro conhecido? | [Semgrep, CodeQL](/conceitos/semgrep-e-codeql) | quem pode ver o quê |
| Há senha no histórico? | [Gitleaks](/conceitos/gitleaks) | a que parece palavra comum |
| O plano cumpre as regras? | [Checkov, OPA](/conceitos/checkov-e-opa) | a mudança feita à mão |
| O que é este texto? | [CyberChef](/conceitos/cyberchef-o-canivete-dos-dados) | o que foi cifrado |

A última coluna é a que evita vexame. Leia antes de escrever “está tudo certo” em um relatório.

## Primeiro passo de cada uma

Todos em cima do que é seu:

```bash
nmap -sT -oX hoje.xml 127.0.0.1                 # portas da própria máquina
tshark -r captura.pcap -q -z conv,ip            # quem falou com quem
suricata -r captura.pcap -S minhas.rules -l out # regras sobre uma gravação
osqueryi "SELECT * FROM users WHERE uid = 0;"   # contas com poder total
trivy fs --format cyclonedx -o lista.json .     # lista de componentes
gitleaks git --redact .                         # segredos no histórico
semgrep scan --config regras.yaml .             # padrões da casa
opa test politicas/ -v                          # as regras funcionam?
```

## Antes de apertar Enter

- [ ] Tenho **autorização** para este alvo?
- [ ] O endereço digitado é mesmo o que penso?
- [ ] Quem cuida dos alarmes foi avisado?
- [ ] Começo pelo ambiente de teste?
- [ ] Onde a saída vai ficar, e quem pode ler?

## Depois

- [ ] Data, versão e comando completo anotados.
- [ ] O que **não** foi coberto, escrito com todas as letras.
- [ ] Achado com dono e prazo.
- [ ] Relatório guardado como segredo. É o mapa das suas fraquezas.

## Se o tempo é pouco

Uma escola pequena, com uma pessoa e duas horas por semana, ganha mais com estas quatro do que com todas as outras:

| Semana | Duas horas |
| --- | --- |
| 1 | gerenciador de senhas e MFA para a equipe |
| 2 | inventário: o que existe e o que está aberto |
| 3 | atualizações e o que é exposto |
| 4 | cópia de segurança, **com restauração testada** |

Três delas nem precisam de ferramenta de segurança.

> [!nao] As ferramentas mudam
>
> Versões e licenças foram conferidas em dezembro de 2026. As perguntas da primeira coluna duram muito mais.

> [!atencao] Faça a sua
>
> Copie a tabela, apague as linhas que não usa e acrescente uma coluna: “quem na equipe sabe usar”. Os espaços vazios são o plano de treino do próximo ano.

## Fontes

- [OWASP: Cheat Sheet Series](https://cheatsheetseries.owasp.org/)
- [CISA: ferramentas e serviços gratuitos](https://www.cisa.gov/resources-tools/resources/free-cybersecurity-services-and-tools)
