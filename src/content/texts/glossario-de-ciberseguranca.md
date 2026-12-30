> [!definicao]
>
> Este **glossário** traduz as palavras que mais aparecem na trilha e nas conversas da área. As definições são simplificadas de propósito. O artigo ligado traz os detalhes.

> [!analogia] O caderninho da viagem
>
> Na primeira semana em outro país, você anota: “isto é pão, isto é troco, isto é com licença”. Na terceira já não abre o caderno. Ele não ensinou o idioma. Deixou você entrar na padaria.

```animacao
caderninho-da-viagem
```

## O básico

| Termo | Em uma frase |
| --- | --- |
| **Ameaça** | quem ou o que pode causar dano |
| **Vulnerabilidade** | a fraqueza que permite o dano |
| **Risco** | a chance de acontecer, pesada pelo tamanho do estrago |
| **Ativo** | qualquer coisa que valha a pena proteger |
| **Controle** | medida que diminui um risco |
| **Superfície de ataque** | a soma de todos os pontos por onde dá para tentar entrar |
| **CID** | confidencialidade, integridade e disponibilidade: só quem pode vê, ninguém altera, está lá quando precisa |
| **Defesa em profundidade** | várias camadas, para que a falha de uma não seja o fim |
| **Menor privilégio** | cada um só com o acesso de que precisa |
| **Zero Trust** | não confiar em ninguém só por estar “dentro” da rede |

Mais em [ameaça, vulnerabilidade e risco](/conceitos/ameaca-vulnerabilidade-e-risco).

## Entrar e poder

| Termo | Em uma frase |
| --- | --- |
| **Autenticação** | provar quem você é |
| **Autorização** | decidir o que você pode fazer |
| **MFA** | mais de um tipo de prova para entrar |
| **Passkey** | chave guardada no aparelho, que não funciona em site falso |
| **SSO** | entrar uma vez e usar vários sistemas |
| **OAuth 2.0** | dar a um aplicativo acesso limitado sem entregar a senha |
| **OIDC** | camada sobre o OAuth que diz quem é a pessoa |
| **SAML** | jeito mais antigo, comum em empresas, de fazer SSO |
| **RBAC** | permissões por função |
| **PAM** | cofre e regras para as contas mais poderosas |
| **IAM** | tudo o que cuida de identidades e acessos |

Mais em [autenticação e autorização](/conceitos/autenticacao-e-autorizacao).

## Criptografia

| Termo | Em uma frase |
| --- | --- |
| **Cifrar** | embaralhar de um jeito que só a chave desfaz |
| **Codificar** | mudar a forma do texto, sem segredo nenhum (Base64) |
| **Hash** | impressão digital de um conteúdo, sem caminho de volta |
| **Sal** | pedaço aleatório somado à senha antes do hash |
| **Chave pública e privada** | par em que uma tranca e só a outra abre, ou uma assina e a outra confere |
| **TLS** | a proteção por trás do cadeado do navegador |
| **Certificado** | documento que liga um nome de site a uma chave |
| **CA** | autoridade que assina certificados |
| **HMAC** | selo que prova quem escreveu, com uma chave combinada |
| **KMS, HSM** | serviço e equipamento que guardam chaves |

Mais em [criptografia simétrica e assimétrica](/conceitos/criptografia-simetrica-e-assimetrica).

## Ataques, em alto nível

| Termo | Em uma frase |
| --- | --- |
| **Phishing** | mensagem falsa para levar a pessoa a agir |
| **Malware** | programa feito para prejudicar |
| **Ransomware** | malware que tranca ou rouba dados e pede resgate |
| **Botnet** | muitos aparelhos invadidos sob o mesmo comando |
| **DDoS** | derrubar um serviço com pedidos vindos de muitos lugares |
| **Força bruta** | tentar muitas senhas em uma conta |
| **Password spraying** | tentar poucas senhas comuns em muitas contas |
| **Injeção** | dado de fora que o sistema confunde com comando |
| **XSS** | código de outra pessoa rodando na página que você abriu |
| **CSRF** | outro site faz o seu navegador agir por você |
| **SSRF** | o servidor é levado a buscar um endereço que não devia |
| **IDOR** | trocar um número no endereço e ver o que é de outro |
| **Escalar privilégio** | sair de uma conta fraca para uma forte |
| **Movimentação lateral** | passar de uma máquina a outra |
| **Persistência** | jeito de continuar dentro depois de reiniciar |
| **C2** | servidor que dá ordens às máquinas invadidas |
| **Exfiltração** | levar os dados para fora |
| **Dia zero** | falha usada antes de existir correção |
| **Cadeia de suprimentos** | atacar o fornecedor para chegar ao cliente |

Mais em [como um ataque acontece](/conceitos/como-um-ataque-acontece).

## Defesa

| Termo | Em uma frase |
| --- | --- |
| **SOC** | a equipe, ou a sala, que vigia |
| **SIEM** | o lugar que junta registros e avisa |
| **EDR, XDR** | vigia dentro de cada computador; o mesmo, juntando outras fontes |
| **SOAR** | automatiza as primeiras respostas |
| **IDS, IPS** | percebe ataque na rede; percebe e bloqueia |
| **WAF** | filtro na frente de um site |
| **Firewall** | porteiro que decide que conversas passam |
| **DLP** | tenta impedir que dados saiam |
| **IOC** | pista de invasão: endereço, arquivo, nome |
| **TTP** | o modo de agir de um grupo |
| **Falso positivo** | alarme sem problema |
| **Falso negativo** | problema sem alarme |
| **Sigma, YARA** | formatos de regra para registros e para arquivos |
| **MITRE ATT&CK** | catálogo do que invasores fazem, com códigos |
| **Hardening** | tirar o que sobra e apertar o que fica |
| **Honeypot** | isca que só um intruso tocaria |

Mais em [o que faz o Blue Team](/conceitos/o-que-faz-o-blue-team).

## Falhas e correções

| Termo | Em uma frase |
| --- | --- |
| **CVE** | número de registro de uma falha conhecida |
| **CWE** | o tipo de erro por trás dela |
| **CVSS** | nota de gravidade, de 0 a 10 |
| **EPSS** | chance estimada de ser explorada nos próximos 30 dias |
| **KEV** | lista da CISA com falhas já exploradas de verdade |
| **SBOM** | lista de ingredientes de um programa |
| **SAST, DAST, SCA** | olhar o código parado; o programa rodando; as peças de terceiros |

Mais em [gestão de vulnerabilidades](/conceitos/gestao-de-vulnerabilidades-cve-cvss-e-epss).

## Equipes, incidentes e regras

| Termo | Em uma frase |
| --- | --- |
| **Red, Blue, Purple Team** | quem simula o ataque; quem defende; os dois juntos |
| **Pentest** | teste de invasão autorizado, com escopo e relatório |
| **CTF** | jogo de desafios de segurança |
| **Incidente** | evento que prejudicou, ou ameaça prejudicar, a segurança |
| **Contenção** | impedir que piore |
| **Cadeia de custódia** | registro de quem tocou em cada prova |
| **MTTD, MTTR** | tempo médio para perceber; para resolver |
| **RTO, RPO** | em quanto tempo voltar; quanto dado aceitar perder |
| **LGPD, ANPD** | a lei brasileira de dados pessoais; quem fiscaliza |
| **ISO 27001** | norma para gerir segurança, com certificação |
| **NIST CSF** | roteiro em seis funções para organizar a segurança |

## Procurar um termo

O glossário também cabe em um arquivo no seu computador. Com linhas no formato `termo: frase`, a busca é um comando:

```text termos.txt
SIEM: o lugar que junta registros e avisa
EDR: vigia dentro de cada computador
IOC: pista de invasão (endereço, arquivo, nome)
RPO: quanto dado se aceita perder
```

```bash
grep -i '^rpo' termos.txt
```

```text saída
RPO: quanto dado se aceita perder
```

Complete com as palavras que **você** encontrar e reescreva cada frase do seu jeito. Se não couber em uma linha, ainda não está claro.

## Palavras que confundem

- **Codificar, cifrar e resumir (hash)** são três coisas diferentes. Só a segunda guarda segredo.
- **Evento, alerta e incidente**: algo aconteceu; algo merece olhar; algo deu errado.
- **Vulnerabilidade e exploração**: a janela aberta; alguém passando por ela.
- **Hacker** não quer dizer criminoso. [Este artigo](/conceitos/hacker-cracker-e-pesquisador) explica.
- **Anonimizado e pseudonimizado**: não dá para voltar; dá, com a chave certa.

> [!nao] Frases curtas perdem nuance
>
> Em prova, contrato ou laudo, use a definição da norma. Aqui o objetivo é entrar na conversa.

> [!atencao] Pergunte a sigla
>
> “O que é isso mesmo?” dito em reunião costuma aliviar mais três pessoas que também não sabiam.

## Fontes

- [NIST: glossário de segurança](https://csrc.nist.gov/glossary)
- [CERT.br: cartilha e glossário](https://cartilha.cert.br/)
