> [!definicao]
>
> O **OWASP Top 10** é uma lista com as dez **categorias de risco** mais importantes em aplicações web. Quem publica é a **OWASP**, uma fundação sem fins lucrativos mantida por voluntários. A edição atual é a de **2025**.

> [!analogia] O cartaz do pediatra
>
> Na sala de espera há um cartaz: os dez acidentes mais comuns com crianças em casa. Tomada, panela, janela, produto de limpeza. Ele não lista tudo o que pode dar errado. Faz a família olhar primeiro para onde mais gente se machuca.

```animacao
cartaz-do-pediatra
```

## O que a lista é

| Ela é | Ela não é |
| --- | --- |
| um ponto de partida comum | uma lista completa de falhas |
| um jeito de priorizar treino | uma norma com requisitos |
| linguagem entre técnico e gestor | um certificado para pôr no site |
| dez **categorias** com muitos erros dentro | dez erros isolados |

A palavra *categoria* importa. “Injeção” reúne dezenas de fraquezas diferentes. Resolver uma delas não encerra o item.

## Como ela nasce

1. Empresas que testam programas doam os números do que encontraram.
2. Cada achado é ligado a um código do [catálogo CWE](/conceitos/cwe-o-catalogo-dos-erros).
3. A equipe agrupa os códigos e calcula quantas aplicações sofrem de cada grupo e o tamanho do estrago.
4. A comunidade vota em riscos que os testes automáticos ainda enxergam mal.

O último passo existe porque número só conta o que alguém conseguiu medir. Um risco novo demora a aparecer nos dados.

## As dez de 2025

| Código | Categoria | Em uma frase |
| --- | --- | --- |
| A01 | Broken Access Control | ver ou fazer o que não devia |
| A02 | Security Misconfiguration | deixou ligado, aberto ou no padrão |
| A03 | Software Supply Chain Failures | a peça de fora veio com problema |
| A04 | Cryptographic Failures | segredo sem proteção, ou mal protegido |
| A05 | Injection | dado confundido com comando |
| A06 | Insecure Design | a ideia já nasceu com o buraco |
| A07 | Authentication Failures | entra quem não deveria |
| A08 | Software or Data Integrity Failures | aceitou algo sem conferir a origem |
| A09 | Security Logging and Alerting Failures | aconteceu, e ninguém soube |
| A10 | Mishandling of Exceptional Conditions | deu erro, e o erro abriu a porta |

[O próximo artigo](/conceitos/o-top-10-de-2025-item-por-item) visita cada uma.

## O que mudou desde 2021

- **SSRF** tinha item próprio e entrou no A01;
- “componentes desatualizados” cresceu e virou **cadeia de suprimentos** (A03), que inclui quem monta e entrega o programa;
- **condições excepcionais** (A10) é novidade: tratar mal o erro, o tempo esgotado, a falta de um dado;
- **configuração incorreta** subiu para o segundo lugar.

A lista muda a cada poucos anos. Ao citar um item, diga a edição: “A03” era injeção em 2021 e é outra coisa em 2025.

## Há listas irmãs

| Lista | Para |
| --- | --- |
| API Security Top 10 (2023) | [APIs](/conceitos/owasp-para-apis) |
| Top 10 para LLM | aplicações com modelos de linguagem |
| Mobile Top 10 (2024) | aplicativos de celular |
| CI/CD Top 10 | [esteiras de publicação](/conceitos/como-se-invade-um-pipeline) |

## Usar no trabalho

A escola tem um portal e um dia por mês para segurança. Lia propõe:

1. escolher **três** categorias que mais combinam com o portal (acesso, configuração, peças de fora);
2. para cada uma, escrever uma pergunta que se responde com sim ou não;
3. transformar cada “não” em tarefa, com dono e data.

```text
A01  Um responsável consegue abrir o boletim do filho de outro?    → teste automático
A02  A página de erro mostra caminho de arquivo ou versão?         → configuração
A03  Sabemos quais bibliotecas o portal usa, e as versões?         → lista de peças
```

Três perguntas respondidas valem mais do que dez categorias coladas na parede.

## Três enganos comuns

**“Passamos no OWASP Top 10.”** Ninguém passa ou reprova. A própria fundação indica o [ASVS](/conceitos/requisitos-de-seguranca-e-asvs), que tem requisitos verificáveis, para quem quer medir.

**“O escâner cobre o Top 10.”** Ferramenta nenhuma entende que Rosa não deveria ver o boletim de Caio. Projeto inseguro e controle de acesso pedem gente que conhece as regras.

**“Está em nono, é menos importante.”** Sem registro e alerta, você não descobre os outros nove.

- [ ] O time sabe qual edição está usando.
- [ ] Três categorias escolhidas, com motivo.
- [ ] Cada uma com uma pergunta verificável.
- [ ] Revisão marcada para quando sair edição nova.

> [!nao] Nomes em inglês
>
> A OWASP publica traduções feitas por voluntários, que variam. Aqui mantenho o nome oficial em inglês e explico em português.

> [!atencao] Comece pelo A01
>
> Pegue a tela mais sensível, entre com um usuário comum e pergunte: “o que impede esta pessoa de ver a do outro?” Se a resposta demorar, você já achou por onde começar.

## Fontes

- [OWASP Top 10:2025](https://owasp.org/Top10/2025/)
- [OWASP: ASVS](https://owasp.org/www-project-application-security-verification-standard/)
